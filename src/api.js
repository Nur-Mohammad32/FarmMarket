import { createSeed, DEMO_RECEIPT_RESULT, DEMO_RECEIPT_TEXT } from './data/seed.js';
import { createId } from './utils.js';

const STORAGE_KEY = 'farmmarket-workspace-v1';
const PIN_ITERATIONS = 120000;
let database;

const number = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const clean = (value, max = 300) => String(value ?? '').trim().slice(0, max);
const makeId = (prefix) => `${prefix}-${createId().slice(0, 8)}`;
const today = () => new Date().toISOString().slice(0, 10);
const clone = (value) => JSON.parse(JSON.stringify(value));
const perKg = (price) => number(price.price) / (price.unit === 'maund' ? 40 : 1);
const NO_DEMO_MATCH = { score: 0, reasons: ['No illustrative match score is available for this offer.'] };

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(value) {
  if (typeof value !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(value)) throw new Error('Saved PIN data is invalid.');
  return new Uint8Array(value.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));
}

async function derivePinHash(pin, salt = null) {
  if (!globalThis.crypto?.subtle || !globalThis.crypto.getRandomValues) {
    throw new Error('Secure PIN storage is unavailable in this browser.');
  }
  const saltBytes = salt || globalThis.crypto.getRandomValues(new Uint8Array(16));
  const key = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: PIN_ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return { salt: bytesToHex(saltBytes), hash: bytesToHex(new Uint8Array(bits)) };
}

function pinsMatch(first, second) {
  if (first.length !== second.length) return false;
  let difference = 0;
  for (let index = 0; index < first.length; index += 1) difference |= first.charCodeAt(index) ^ second.charCodeAt(index);
  return difference === 0;
}

function validatePin(pin, confirmation) {
  if (!/^\d{4}$/.test(String(pin || ''))) throw new Error('Enter a 4-digit PIN.');
  if (pin !== confirmation) throw new Error('PINs do not match.');
}

function normalizePhone(phone) {
  return clean(phone, 40).replace(/[\s()-]/g, '').replace(/^\+?880(?=1)/, '0');
}

function normalizeStoredCopy(db) {
  if (!['farmer', 'buyer', 'sahayak', 'admin'].includes(db.role)) db.role = 'farmer';
  const replace = (value, replacements) => replacements[value] || value;
  const sourceNames = {
    'Jashore market committee (demo)': 'Jashore market committee',
    'Market volunteer (demo)': 'Market volunteer',
    'Demo market bulletin': 'Market bulletin',
    'Shop submission (demo)': 'Shop submission'
  };
  const providerNames = {
    'Saiful Transport (demo)': 'Saiful Transport',
    'Delta Krishi Logistics (demo)': 'Delta Krishi Logistics',
    'United Van Service (demo)': 'United Van Service'
  };
  const facilityNames = {
    'Jashore Cold Storage (demo)': 'Jashore Cold Storage',
    'Narendrapur Collection Centre (demo)': 'Narendrapur Collection Centre',
    'Sadar Cooperative Warehouse (demo)': 'Sadar Cooperative Warehouse',
    'Sharsha Packhouse (demo)': 'Sharsha Packhouse'
  };

  if (db.meta?.dataNote === 'Illustrative prototype data. Confirm prices and terms with the original source before trading.') {
    db.meta.dataNote = 'Indicative reference records. Confirm prices and terms with the original source before trading.';
    db.meta.dataNoteBn = 'নির্দেশক তথ্য। লেনদেনের আগে মূল উৎস থেকে দাম ও শর্ত যাচাই করুন।';
  }
  for (const price of db.prices || []) {
    price.source = replace(price.source, sourceNames);
    if (price.anomaly?.message?.includes('demo anomaly status')) price.anomaly.message = 'No anomaly analysis was run.';
    if (['price-jashore-tomato', 'price-jashore-potato', 'price-bogura-potato'].includes(price.id) && price.status === 'verified') {
      price.status = 'unconfirmed';
    }
  }
  for (const provider of db.transportProviders || []) provider.name = replace(provider.name, providerNames);
  for (const facility of db.facilities || []) {
    facility.name = replace(facility.name, facilityNames);
    facility.charge = String(facility.charge || '').replace(' (demo)', '');
  }
  for (const input of db.inputs || []) {
    input.shop = String(input.shop || '').replace(' (demo)', '');
    input.brand = replace(input.brand, {
      'Example brand': 'Standard',
      'Example hybrid': 'Hybrid',
      'Diamant example': 'Diamant'
    });
  }
  for (const offer of db.offers || []) {
    offer.conditions = replace(offer.conditions, {
      'Maximum 5% surface damage. Crates supplied; packaging charged at cost.': 'Maximum 5% surface damage. Packaging charged at cost.'
    });
  }
  for (const sale of db.sales || []) {
    sale.notes = replace(sale.notes, {
      'Demo completed sale': 'Completed sale',
      'Demo sale with outstanding balance': 'Sale with outstanding balance'
    });
  }
  return db;
}

function getDatabase() {
  if (database) return database;
  try {
    const stored = globalThis.localStorage?.getItem(STORAGE_KEY);
    database = stored ? normalizeStoredCopy(JSON.parse(stored)) : createSeed();
  } catch (error) {
    throw new Error(`Could not load your saved local data: ${error.message}`);
  }
  return database;
}

function saveDatabase() {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(getDatabase()));
  } catch (error) {
    throw new Error(`Could not save your local data: ${error.message}`);
  }
}

function compareForListing(listing) {
  if (!listing) return [];
  const db = getDatabase();
  const quantity = number(listing.quantityKg);
  const markets = db.prices
    .filter((price) => price.crop.toLowerCase() === listing.crop.toLowerCase())
    .map((price) => {
      const distant = !price.location.toLowerCase().includes(listing.location.toLowerCase());
      const transport = distant ? 2800 : 250;
      const loading = distant ? 450 : 100;
      const commission = Math.round(perKg(price) * quantity * (price.priceType === 'wholesale' ? 0.05 : 0.02));
      const saleValue = Math.round(perKg(price) * quantity);
      const packaging = price.priceType === 'retail' ? 500 : 250;
      const costs = transport + loading + commission + packaging;
      return {
        id: `market-${price.id}`,
        kind: 'market',
        name: price.market,
        subtitle: `${price.priceType.replace('-', ' ')} • ${price.location}`,
        pricePerKg: perKg(price),
        saleValue,
        costs,
        costBreakdown: { transport, loading, commission, packaging, storage: 0, other: 0 },
        net: saleValue - costs,
        source: price.source,
        updatedAt: price.updatedAt,
        status: price.status,
        priceType: price.priceType,
        paymentTimeline: 'Not stated — confirm before selling',
        paymentMethod: 'Confirm with the market',
        note: distant ? 'Includes an illustrative long-distance transport estimate.' : 'Includes an illustrative local transport estimate.'
      };
    });

  const offers = db.offers
    .filter((offer) => offer.crop.toLowerCase() === listing.crop.toLowerCase() && offer.status === 'active')
    .map((offer) => {
      const match = offer.match || NO_DEMO_MATCH;
      const saleValue = Math.round(number(offer.pricePerKg) * quantity);
      const transport = offer.transportBy === 'farmer' ? Math.round(350 + offer.distanceKm * 28) : 0;
      const loading = offer.transportBy === 'farmer' ? 150 : 100;
      const packaging = offer.conditions.toLowerCase().includes('packaging') ? 350 : 200;
      const costs = transport + loading + packaging;
      return {
        id: offer.id,
        kind: 'offer',
        name: offer.buyerName,
        subtitle: `${offer.buyerType} • ${offer.collectionLocation}`,
        pricePerKg: offer.pricePerKg,
        saleValue,
        costs,
        costBreakdown: { transport, loading, commission: 0, packaging, storage: 0, other: 0 },
        net: saleValue - costs,
        source: 'Buyer-submitted; identity not independently verified',
        updatedAt: offer.createdAt,
        status: 'unconfirmed',
        paymentTimeline: offer.paymentTimeline,
        paymentMethod: offer.paymentMethod,
        transportBy: offer.transportBy,
        match,
        eligible: quantity >= offer.minQuantityKg && quantity <= offer.maxQuantityKg,
        note: quantity < offer.minQuantityKg
          ? `Your current lot is below the ${offer.minQuantityKg.toLocaleString()} kg minimum.`
          : 'Estimate assumes your full listed quantity meets the buyer’s final quality check.'
      };
    });
  return [...markets, ...offers].sort((a, b) => b.net - a.net);
}

function bootstrap() {
  const db = getDatabase();
  const primaryListing = db.listings[0];
  const { auth, ...publicData } = db;
  return clone({
    ...publicData,
    hasPin: Boolean(auth?.pinHash),
    authenticated: Boolean(auth?.authenticated),
    matches: Object.fromEntries(db.offers.map((offer) => [offer.id, offer.match || NO_DEMO_MATCH])),
    comparison: compareForListing(primaryListing)
  });
}

function personalizeDemoData(db) {
  db.listings = db.listings.map((listing) => ({ ...listing, location: db.farmer.location }));
  for (const group of db.groups) {
    for (const member of group.members) {
      if (member.isYou) member.farmerName = db.farmer.name;
    }
  }
}

function submitPrice(body) {
  const db = getDatabase();
  const price = number(body.price);
  if (!clean(body.crop) || !clean(body.market) || price <= 0) throw new Error('Crop, market and a positive price are required.');
  const candidate = {
    id: makeId('price'), crop: clean(body.crop, 60), variety: clean(body.variety, 60) || 'Not specified',
    grade: clean(body.grade, 20) || 'Not specified', market: clean(body.market, 120),
    location: clean(body.location, 100) || db.farmer.location, price,
    unit: body.unit === 'maund' ? 'maund' : 'kg',
    priceType: ['farm-gate', 'wholesale', 'retail'].includes(body.priceType) ? body.priceType : 'wholesale',
    source: clean(body.source, 160) || 'Farmer submission', sourceType: 'user-submitted',
    updatedAt: new Date().toISOString(), status: 'submitted-for-review',
    history: [{ date: today(), price: body.unit === 'maund' ? price / 40 : price }]
  };
  candidate.anomaly = { flagged: false, message: 'Submitted for review. No anomaly analysis is run.' };
  db.prices.unshift(candidate);
  saveDatabase();
  return clone(candidate);
}

function createOffer(body) {
  const db = getDatabase();
  if (!clean(body.buyerName) || !clean(body.crop) || number(body.pricePerKg) <= 0 || number(body.minQuantityKg) <= 0) {
    throw new Error('Buyer, crop, price and minimum quantity are required.');
  }
  const minQuantityKg = number(body.minQuantityKg);
  const maxQuantityKg = number(body.maxQuantityKg, minQuantityKg * 3);
  if (maxQuantityKg < minQuantityKg) throw new Error('Maximum quantity must be at least the minimum quantity.');
  const targetListing = body.sellerListingId
    ? db.listings.find((listing) => listing.id === body.sellerListingId)
    : null;
  if (body.sellerListingId && !targetListing) throw new Error('Listing not found.');
  if (targetListing && targetListing.crop.toLowerCase() !== clean(body.crop).toLowerCase()) {
    throw new Error('The offer crop must match the selected listing.');
  }
  if (targetListing && maxQuantityKg > number(targetListing.quantityKg)) {
    throw new Error('Offer quantity cannot exceed the selected listing quantity.');
  }
  const gradePhotoUrl = String(body.gradePhotoUrl ?? '').trim();
  if (gradePhotoUrl && (gradePhotoUrl.length > 700000 || !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(gradePhotoUrl))) {
    throw new Error('Grade image must be JPEG, PNG or WebP and no larger than 512 KB.');
  }
  const offer = {
    id: makeId('offer'), buyerId: makeId('buyer'), buyerName: clean(body.buyerName, 120),
    createdById: db.farmer.id, createdByRole: db.role, sellerListingId: targetListing?.id || '',
    buyerType: clean(body.buyerType, 100) || 'Independent buyer', crop: clean(body.crop, 60),
    variety: clean(body.variety, 60) || 'Any', grade: clean(body.grade, 20) || 'Standard',
    minQuantityKg, maxQuantityKg,
    pricePerKg: number(body.pricePerKg), collectionLocation: clean(body.collectionLocation, 180) || 'To be agreed',
    transportBy: body.transportBy === 'farmer' ? 'farmer' : 'buyer', distanceKm: number(body.distanceKm, 10),
    paymentMethod: clean(body.paymentMethod, 80) || 'To be agreed',
    paymentTimeline: clean(body.paymentTimeline, 140) || 'To be agreed', validUntil: clean(body.validUntil, 10),
    conditions: clean(body.conditions, 600) || 'Final terms require confirmation by both parties.',
    gradePhotoUrl, deductionRule: clean(body.deductionRule, 500),
    status: 'active', verified: false, createdAt: new Date().toISOString()
  };
  db.offers.unshift(offer);
  saveDatabase();
  return clone(offer);
}

function createSale(body) {
  const db = getDatabase();
  const quantityKg = number(body.quantityKg);
  const pricePerKg = number(body.pricePerKg);
  if (!clean(body.buyerName) || !clean(body.crop) || quantityKg <= 0 || pricePerKg <= 0) {
    throw new Error('Buyer, crop, quantity and price are required.');
  }
  const saleValue = Math.round(quantityKg * pricePerKg);
  const amountReceived = Math.min(number(body.amountReceived), saleValue);
  const sale = {
    id: makeId('sale'), buyerName: clean(body.buyerName, 120), buyerContact: clean(body.buyerContact, 100),
    crop: clean(body.crop, 60), grade: clean(body.grade, 20) || 'Standard', quantityKg, pricePerKg,
    saleValue, costs: number(body.costs), amountReceived, paymentMethod: clean(body.paymentMethod, 80) || 'Not recorded',
    date: clean(body.date, 10) || today(),
    status: amountReceived >= saleValue ? 'paid' : amountReceived > 0 ? 'partial' : 'agreed',
    notes: clean(body.notes, 600), evidence: clean(body.evidence, 200) || 'Manual entry reviewed by farmer'
  };
  db.sales.unshift(sale);
  saveDatabase();
  return clone(sale);
}

function exportSales() {
  const db = getDatabase();
  const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const rows = [
    ['Date', 'Buyer', 'Crop', 'Grade', 'Quantity kg', 'Price Tk/kg', 'Sale value Tk', 'Costs Tk', 'Received Tk', 'Outstanding Tk', 'Status', 'Payment method'],
    ...db.sales.map((sale) => [sale.date, sale.buyerName, sale.crop, sale.grade, sale.quantityKg, sale.pricePerKg, sale.saleValue, sale.costs, sale.amountReceived, sale.saleValue - sale.amountReceived, sale.status, sale.paymentMethod])
  ];
  const blob = new Blob([`\uFEFF${rows.map((row) => row.map(quote).join(',')).join('\n')}`], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'farmmarket-sales.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

function action(actionType, id, body = {}) {
  const db = getDatabase();

  if (actionType.startsWith('offer:')) {
    const offer = db.offers.find((item) => item.id === id);
    if (!offer) throw new Error('Offer not found.');
    if (actionType === 'offer:decline') offer.status = 'declined';
    else if (actionType === 'offer:withdraw') {
      if (db.role !== 'buyer' || offer.createdById !== db.farmer.id) {
        throw new Error('You can only withdraw offers created by this buyer profile.');
      }
      if (!['active', 'negotiating'].includes(offer.status)) {
        throw new Error('Only active or negotiating offers can be withdrawn.');
      }
      offer.status = 'withdrawn';
    }
    else if (actionType === 'offer:negotiate') {
      const proposedPrice = number(body.proposedPrice);
      if (proposedPrice <= 0) throw new Error('Enter a valid proposed price.');
      offer.status = 'negotiating';
      offer.negotiation = { proposedPrice, message: clean(body.message, 500), createdAt: new Date().toISOString(), status: 'awaiting-buyer' };
    } else if (actionType === 'offer:accept') {
      if (body.confirmed !== true) throw new Error('Explicit farmer confirmation is required.');
      const listing = db.listings.find((item) => item.id === body.listingId) || db.listings.find((item) => item.crop === offer.crop);
      if (!listing) throw new Error('A matching crop listing is required.');
      const quantityKg = number(body.quantityKg, listing.quantityKg);
      const pricePerKg = number(body.pricePerKg, offer.pricePerKg);
      const costs = number(body.costs, 0);
      offer.status = 'accepted';
      offer.acceptedAt = new Date().toISOString();
      offer.agreedTerms = { quantityKg, pricePerKg, costs, paymentTimeline: offer.paymentTimeline };
      db.sales.unshift({
        id: makeId('sale'), offerId: offer.id, buyerName: offer.buyerName, buyerContact: 'Contact from accepted offer',
        crop: offer.crop, grade: listing.grade, quantityKg, pricePerKg, saleValue: Math.round(quantityKg * pricePerKg),
        costs, amountReceived: 0, paymentMethod: offer.paymentMethod, date: listing.availableDate, status: 'agreed',
        notes: `Agreed through ফার্মমার্কেট. ${offer.paymentTimeline}. Final quality and weight to be confirmed.`,
        evidence: 'Accepted offer terms; not proof of payment'
      });
      db.notifications.unshift({
        id: makeId('note'), type: 'sale', title: 'Offer accepted — sale not yet completed',
        body: `${offer.buyerName}: ${quantityKg.toLocaleString()} kg at Tk ${pricePerKg}/kg. Confirm final weight, quality and payment.`,
        createdAt: new Date().toISOString(), read: false
      });
    } else throw new Error('This offer action is not supported.');
    saveDatabase();
    return clone(offer);
  }

  if (actionType.startsWith('group:')) {
    const group = db.groups.find((item) => item.id === id);
    if (!group) throw new Error('Group not found.');
    if (actionType === 'group:join') {
      const quantityKg = number(body.quantityKg);
      if (quantityKg <= 0) throw new Error('Enter your contribution quantity.');
      const existing = group.members.find((member) => member.isYou);
      if (existing) {
        existing.quantityKg = quantityKg;
        existing.grade = clean(body.grade, 20) || existing.grade;
        existing.consent = 'pending';
        existing.pricePerKg = group.proposedPricePerKg || 0;
      } else {
        group.members.push({
          id: makeId('member'), farmerName: db.farmer.name, quantityKg,
          grade: clean(body.grade, 20) || 'A', consent: 'pending', isYou: true,
          pricePerKg: group.proposedPricePerKg || 0
        });
      }
    } else if (actionType === 'group:consent') {
      const member = group.members.find((item) => item.isYou);
      if (!member) throw new Error('Your membership was not found.');
      member.consent = body.accepted ? 'accepted' : 'declined';
      const total = group.members.reduce((sum, item) => sum + Number(item.quantityKg || 0), 0);
      member.pricePerKg = group.proposedPricePerKg || 0;
      member.costShare = total ? Math.round(number(group.estimatedSharedCost) * member.quantityKg / total) : 0;
      member.acceptedTerms = body.accepted ? {
        pricePerKg: member.pricePerKg, quantityKg: member.quantityKg, grade: member.grade,
        estimatedCostShare: member.costShare, collectionDate: group.collectionDate
      } : null;
      member.consentedAt = new Date().toISOString();
    } else throw new Error('This group action is not supported.');
    saveDatabase();
    return clone(group);
  }

  if (actionType === 'transport:create') {
    const provider = db.transportProviders.find((item) => item.id === body.providerId);
    if (!provider) throw new Error('Transport provider not found.');
    const distanceKm = number(body.distanceKm, 15);
    const request = {
      id: makeId('transport'), providerId: provider.id, providerName: provider.name,
      listingId: clean(body.listingId, 80), pickup: clean(body.pickup, 160),
      destination: clean(body.destination, 160), date: clean(body.date, 10),
      timeWindow: clean(body.timeWindow, 100) || provider.timeWindow,
      quantityKg: number(body.quantityKg), distanceKm,
      estimatedCost: Math.round(provider.baseFare + provider.ratePerKm * distanceKm),
      status: 'requested', createdAt: new Date().toISOString()
    };
    if (request.quantityKg > provider.capacityKg) throw new Error('Load exceeds vehicle capacity.');
    db.transportRequests.unshift(request);
    saveDatabase();
    return clone(request);
  }

  if (actionType !== 'transport:confirm') throw new Error('This action is not supported.');
  const request = db.transportRequests.find((item) => item.id === id);
  if (!request) throw new Error('Transport request not found.');
  if (body.confirmed !== true) throw new Error('Farmer confirmation is required.');
  request.status = 'confirmed-by-farmer';
  request.confirmedAt = new Date().toISOString();
  request.note = 'Farmer confirmed the request. Provider confirmation is still required before this becomes a booking.';
  saveDatabase();
  return clone(request);
}

function extract(textValue) {
  const original = clean(textValue, 6000).replace(/\r\n/g, '\n').trim();
  if (!original) throw new Error('Paste receipt or offer text to extract fields.');
  if (original !== DEMO_RECEIPT_TEXT) throw new Error('Only the supplied receipt format is supported.');
  return clone(DEMO_RECEIPT_RESULT);
}

async function register(profile) {
  const name = clean(profile.name, 100);
  const phone = clean(profile.phone, 40);
  const normalizedPhone = normalizePhone(phone);
  if (!name) throw new Error('Enter your name.');
  if (!/^(?:\+?8801[3-9]\d{8}|01[3-9]\d{8})$/.test(normalizedPhone)) {
    throw new Error('Enter a valid Bangladesh mobile number, such as 01712345678.');
  }
  validatePin(profile.pin, profile.pinConfirm);
  if (!profile.division || !profile.district || !profile.upazila || !clean(profile.village, 100)) {
    throw new Error('Choose your division, district and upazila, then enter your village or area.');
  }
  const pinCredential = await derivePinHash(profile.pin);
  const db = getDatabase();
  const address = [profile.village, profile.union, profile.upazila, profile.district, profile.division].filter(Boolean);
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  db.farmer = {
    ...db.farmer,
    id: makeId('farmer'),
    name,
    nameBn: name,
    phone,
    avatar: initials || 'F',
    division: profile.division,
    divisionBn: profile.divisionBn || profile.division,
    district: profile.district,
    districtBn: profile.districtBn || profile.district,
    upazila: profile.upazila,
    upazilaBn: profile.upazilaBn || profile.upazila,
    union: clean(profile.union, 100),
    village: clean(profile.village, 100),
    postalCode: clean(profile.postalCode, 20),
    location: profile.upazila,
    locationBn: profile.upazilaBn || profile.upazila,
    locationLabel: address.join(', '),
    farmSize: number(profile.farmSize) || null,
    farmSizeUnit: profile.farmSizeUnit === 'acre' ? 'acre' : 'hectare',
    mainCrops: Array.isArray(profile.mainCrops) ? profile.mainCrops.map((crop) => clean(crop, 40)).filter(Boolean) : [],
    onboardingComplete: true
  };
  db.auth = { phone: normalizedPhone, pinSalt: pinCredential.salt, pinHash: pinCredential.hash, authenticated: true };
  db.role = profile.role === 'buyer' ? 'buyer' : 'farmer';
  personalizeDemoData(db);
  saveDatabase();
  return bootstrap();
}

async function login(phone, pin) {
  const db = getDatabase();
  const auth = db.auth;
  if (!/^\d{4}$/.test(String(pin || '')) || !auth?.pinHash || auth.phone !== normalizePhone(phone)) {
    throw new Error('Mobile number or PIN is incorrect.');
  }
  const candidate = await derivePinHash(pin, hexToBytes(auth.pinSalt));
  if (!pinsMatch(candidate.hash, auth.pinHash)) throw new Error('Mobile number or PIN is incorrect.');
  auth.authenticated = true;
  saveDatabase();
  return bootstrap();
}

async function setPin(pin, confirmation) {
  const db = getDatabase();
  if (!db.farmer.onboardingComplete) throw new Error('Your profile is not ready to set a PIN.');
  if (db.auth?.pinHash) throw new Error('Your PIN is already set.');
  validatePin(pin, confirmation);
  const credential = await derivePinHash(pin);
  db.auth = {
    phone: normalizePhone(db.farmer.phone),
    pinSalt: credential.salt,
    pinHash: credential.hash,
    authenticated: true
  };
  saveDatabase();
  return bootstrap();
}

export const api = {
  bootstrap: async () => bootstrap(),
  register: async (profile) => register(profile),
  login: async (phone, pin) => login(phone, pin),
  setPin: async (pin, confirmation) => setPin(pin, confirmation),
  setRole: async (role) => {
    if (!['farmer', 'buyer', 'sahayak', 'admin'].includes(role)) throw new Error('Choose a valid demo role.');
    const db = getDatabase();
    db.role = role;
    saveDatabase();
    return bootstrap();
  },
  weather: async (location) => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() + index);
      return {
        date: date.toISOString().slice(0, 10), tempMax: 29 - (index % 3), tempMin: 19 + (index % 2),
        rainChance: [20, 30, 65, 45, 25, 15, 35][index], weatherCode: [1, 2, 61, 3, 1, 0, 2][index]
      };
    });
    return {
      location, days, live: false, source: 'Offline estimate — current weather unavailable',
      sourceBn: 'অফলাইন আনুমানিক হিসাব — বর্তমান আবহাওয়া পাওয়া যায়নি',
      updatedAt: new Date().toISOString(),
      disclaimer: 'Offline estimates may not reflect current conditions. Check a current forecast before making harvest decisions.',
      disclaimerBn: 'অফলাইন হিসাব বর্তমান পরিস্থিতির সঙ্গে নাও মিলতে পারে। ফসল কাটার সিদ্ধান্তের আগে বর্তমান পূর্বাভাস দেখুন।'
    };
  },
  compare: async (listingId) => {
    const db = getDatabase();
    const listing = db.listings.find((item) => item.id === listingId) || db.listings[0];
    return { listing: clone(listing), options: compareForListing(listing) };
  },
  create: async (resource, body) => {
    const db = getDatabase();
    if (resource === 'listings') {
      if (!clean(body.crop) || number(body.quantityKg) <= 0 || !body.availableDate) throw new Error('Crop, a positive quantity and availability date are required.');
      const listing = {
        id: makeId('listing'), crop: clean(body.crop, 60), cropBn: clean(body.cropBn, 60),
        variety: clean(body.variety, 60) || 'Not specified', grade: clean(body.grade, 20) || 'Standard',
        quantityKg: number(body.quantityKg), location: clean(body.location, 80) || db.farmer.location,
        availableDate: clean(body.availableDate, 10), status: clean(body.status, 30) || 'upcoming',
        condition: clean(body.condition, 80) || 'Good', notes: clean(body.notes, 500), createdAt: new Date().toISOString()
      };
      db.listings.unshift(listing);
      saveDatabase();
      return clone(listing);
    }
    if (resource === 'prices') return submitPrice(body);
    if (resource === 'offers') return createOffer(body);
    if (resource === 'groups') {
      if (!clean(body.name) || !clean(body.crop) || number(body.targetKg) <= 0) throw new Error('Group name, crop and target quantity are required.');
      const group = {
        id: makeId('group'), name: clean(body.name, 120), crop: clean(body.crop, 60),
        location: clean(body.location, 120) || db.farmer.location, targetKg: number(body.targetKg),
        collectionDate: clean(body.collectionDate, 10), status: 'forming', note: clean(body.note, 500),
        proposedPricePerKg: number(body.proposedPricePerKg), estimatedSharedCost: number(body.estimatedSharedCost), members: []
      };
      db.groups.unshift(group);
      saveDatabase();
      return clone(group);
    }
    if (resource === 'sales') return createSale(body);
    throw new Error('This form is not supported.');
  },
  updateListing: async (id, body) => {
    const db = getDatabase();
    const listing = db.listings.find((item) => item.id === id);
    if (!listing) throw new Error('Listing not found.');
    const allowed = ['crop', 'cropBn', 'variety', 'grade', 'quantityKg', 'location', 'availableDate', 'status', 'condition', 'notes'];
    for (const key of allowed) if (body[key] !== undefined) listing[key] = key === 'quantityKg' ? number(body[key], listing[key]) : body[key];
    listing.updatedAt = new Date().toISOString();
    saveDatabase();
    return clone(listing);
  },
  deleteListing: async (id) => {
    const db = getDatabase();
    const before = db.listings.length;
    db.listings = db.listings.filter((item) => item.id !== id);
    if (db.listings.length === before) throw new Error('Listing not found.');
    saveDatabase();
    return { ok: true };
  },
  action: async (actionType, id, body = {}) => action(actionType, id, body),
  updatePayment: async (id, amount) => {
    const db = getDatabase();
    const sale = db.sales.find((item) => item.id === id);
    if (!sale) throw new Error('Sale not found.');
    const payment = number(amount);
    if (payment <= 0) throw new Error('Enter a positive payment amount.');
    sale.amountReceived = Math.min(sale.saleValue, sale.amountReceived + payment);
    sale.status = sale.amountReceived >= sale.saleValue ? 'paid' : 'partial';
    sale.lastPaymentAt = new Date().toISOString();
    saveDatabase();
    return clone(sale);
  },
  extract: async (text) => extract(text),
  exportSales,
  logout: async () => {
    const db = getDatabase();
    if (db.auth) db.auth.authenticated = false;
    saveDatabase();
    return bootstrap();
  },
  reset: async () => {
    const current = getDatabase();
    const farmer = clone(current.farmer);
    const role = current.role;
    const auth = current.auth ? clone(current.auth) : null;
    database = createSeed();
    database.farmer = farmer;
    database.role = role;
    if (auth) database.auth = auth;
    personalizeDemoData(database);
    saveDatabase();
    return { ok: true };
  }
};
