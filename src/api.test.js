import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createId, kg, localizeMessage, money, statusLabel } from './utils.js';

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value))
};

const { DEMO_RECEIPT_TEXT } = await import('./data/seed.js');
const { api } = await import('./api.js');

test('prototype validation messages support Bangla and English', async () => {
  const message = 'Crop, market and a positive price are required.';
  const profile = await api.bootstrap();
  assert.equal(profile.role, 'farmer');
  assert.equal(profile.offers.some((offer) => offer.conditions.includes('Crates supplied')), false);
  assert.equal(localizeMessage('bn', message), 'ফসল, বাজার ও শূন্যের বেশি দাম দিতে হবে।');
  assert.equal(localizeMessage('en', message), message);
});

test('local record IDs work when crypto.randomUUID is unavailable', () => {
  const id = createId({
    getRandomValues: (bytes) => {
      bytes.fill(0);
      return bytes;
    }
  });
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.match(createId({}), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test('known prototype locations and market labels localize while names remain unchanged', () => {
  assert.equal(localizeMessage('bn', 'Kaliakair'), 'কালিয়াকৈর');
  assert.equal(localizeMessage('bn', 'Dhamrai'), 'ধামরাই');
  assert.equal(localizeMessage('bn', 'Hybrid'), 'হাইব্রিড');
  assert.equal(localizeMessage('bn', 'Harvest expected in the morning. Crates available.'), 'সকালে ফসল তোলার সম্ভাবনা। ক্রেট পাওয়া যাবে।');
  assert.equal(localizeMessage('bn', 'Collection centre, Jashore'), 'সংগ্রহকেন্দ্র, যশোর');
  assert.equal(localizeMessage('bn', 'Sharbati wholesale market'), 'শরবতী পাইকারি বাজার');
  assert.equal(localizeMessage('bn', 'FreshMart Sourcing'), 'FreshMart Sourcing');
});

test('display values follow the saved language preference', () => {
  storage.set('farmmarket-language', 'bn');
  assert.equal(kg(500), '৫০০ কেজি');
  assert.equal(money(1200), '৳ ১,২০০');
  assert.equal(statusLabel('active'), 'সক্রিয়');
  assert.equal(statusLabel('expired'), 'মেয়াদ শেষ');
  storage.set('farmmarket-language', 'en');
  assert.equal(kg(500), '500 kg');
  assert.equal(money(1200), 'Tk 1,200');
  assert.equal(statusLabel('active'), 'Active');
  assert.equal(statusLabel('submitted-for-review'), 'Submitted for review');
});

test('seeded offers use fixed illustrative match values', async () => {
  await api.reset();
  const data = await api.bootstrap();
  assert.deepEqual(data.matches['offer-freshmart'], data.offers.find((offer) => offer.id === 'offer-freshmart').match);
  assert.equal(data.matches['offer-freshmart'].score, 95);
  assert.equal(data.matches['offer-freshmart'].reasons[0], 'Buys Tomato');
  await api.updateListing(data.listings[0].id, { quantityKg: 1 });
  assert.equal((await api.bootstrap()).matches['offer-freshmart'].score, 95);
  assert.ok(data.prices.every((price) => price.anomaly && typeof price.anomaly.flagged === 'boolean'));
});

test('submitted prices are labelled for review without running anomaly scoring', async () => {
  await api.reset();
  const price = await api.create('prices', {
    crop: 'Tomato',
    market: 'Demo market',
    price: 999,
    priceType: 'wholesale'
  });
  assert.equal(price.status, 'submitted-for-review');
  assert.equal(price.anomaly.flagged, false);
  assert.match(price.anomaly.message, /No anomaly analysis is run/);
});

test('buyer offers can store a bounded grade reference image and deduction rule', async () => {
  await api.reset();
  const offer = await api.create('offers', {
    buyerName: 'Local Buyer',
    crop: 'Tomato',
    pricePerKg: 28,
    minQuantityKg: 100,
    gradePhotoUrl: 'data:image/png;base64,aGVsbG8=',
    deductionRule: 'Over 5% damaged: Tk 2/kg less'
  });
  assert.equal(offer.gradePhotoUrl, 'data:image/png;base64,aGVsbG8=');
  assert.equal(offer.deductionRule, 'Over 5% damaged: Tk 2/kg less');
  await assert.rejects(api.create('offers', {
    buyerName: 'Invalid Image Buyer',
    crop: 'Tomato',
    pricePerKg: 28,
    minQuantityKg: 100,
    gradePhotoUrl: 'https://example.com/image.png'
  }), /Grade image must be JPEG, PNG or WebP/);
});

test('receipt extraction only returns the fixed result for the supplied sample', async () => {
  await api.reset();
  const result = await api.extract(DEMO_RECEIPT_TEXT);
  assert.equal(result.fields.buyerName, 'FreshMart Sourcing');
  assert.equal(result.fields.quantityKg, 500);
  await assert.rejects(api.extract('Buyer: Someone Else\\nWeight: 10 kg'), /Only the supplied receipt format is supported/);
});

test('farmer profile and local demo workflows persist in browser storage', async () => {
  await api.reset();
  const profile = await api.register({
    name: 'Samira Akter',
    phone: '01712345678',
    pin: '2580',
    pinConfirm: '2580',
    division: 'Dhaka',
    divisionBn: 'ঢাকা',
    district: 'Gazipur',
    districtBn: 'গাজীপুর',
    upazila: 'Kaliakair',
    upazilaBn: 'কালিয়াকৈর',
    union: 'Madhyapara',
    village: 'Boroibari',
    postalCode: '1750',
    farmSize: '2',
    farmSizeUnit: 'acre',
    mainCrops: ['Rice', 'Tomato']
  });

  assert.equal(profile.farmer.name, 'Samira Akter');
  assert.equal(profile.farmer.phone, '01712345678');
  assert.equal(profile.farmer.location, 'Kaliakair');
  assert.equal(profile.farmer.locationLabel, 'Boroibari, Madhyapara, Kaliakair, Gazipur, Dhaka');
  assert.equal(profile.farmer.onboardingComplete, true);
  assert.equal(profile.hasPin, true);
  assert.equal(profile.authenticated, true);
  assert.equal('auth' in profile, false);
  assert.deepEqual(profile.farmer.mainCrops, ['Rice', 'Tomato']);

  const created = await api.create('listings', {
    crop: 'Rice',
    quantityKg: 250,
    availableDate: '2026-12-20'
  });
  const saved = JSON.parse(storage.get('farmmarket-workspace-v1'));
  assert.equal(saved.listings[0].id, created.id);
  assert.equal(saved.listings[0].location, 'Kaliakair');
  assert.equal('pin' in saved.farmer, false);
  assert.notEqual(saved.auth.pinHash, '2580');
  assert.match(saved.auth.pinHash, /^[0-9a-f]{64}$/);

  await api.reset();
  const afterReset = await api.bootstrap();
  assert.equal(afterReset.farmer.name, 'Samira Akter');
  assert.equal(afterReset.listings.some((listing) => listing.id === created.id), false);

  await api.logout();
  const loggedOut = await api.bootstrap();
  assert.equal(loggedOut.farmer.name, 'Samira Akter');
  assert.equal(loggedOut.farmer.onboardingComplete, true);
  assert.equal(loggedOut.authenticated, false);
  await assert.rejects(api.login('01712345678', '0000'), /Mobile number or PIN is incorrect/);
  const loggedIn = await api.login('+8801712345678', '2580');
  assert.equal(loggedIn.authenticated, true);
});

test('profile creation rejects invalid Bangladesh mobile numbers', async () => {
  await assert.rejects(
    api.register({
      name: 'Samira Akter',
      phone: '12345',
      division: 'Dhaka',
      district: 'Gazipur',
      upazila: 'Kaliakair',
      village: 'Boroibari'
    }),
    /valid Bangladesh mobile number/
  );
});

test('registration rejects mismatched or invalid PINs', async () => {
  await assert.rejects(
    api.register({ name: 'Samira Akter', phone: '01712345678', pin: '1234', pinConfirm: '4321' }),
    /PINs do not match/
  );
  await assert.rejects(
    api.register({ name: 'Samira Akter', phone: '01712345678', pin: '12ab', pinConfirm: '12ab' }),
    /4-digit PIN/
  );
});

test('offer, group and transport confirmations update local prototype data', async () => {
  await api.reset();
  const data = await api.bootstrap();
  const offer = data.offers.find((item) => item.status === 'active');
  await api.action('offer:accept', offer.id, {
    confirmed: true,
    listingId: data.listings[0].id,
    quantityKg: 300,
    pricePerKg: offer.pricePerKg,
    costs: 250
  });
  const accepted = await api.bootstrap();
  assert.equal(accepted.offers.find((item) => item.id === offer.id).status, 'accepted');
  assert.equal(accepted.sales[0].offerId, offer.id);

  const group = data.groups[0];
  await api.action('group:join', group.id, { quantityKg: 100, grade: 'A' });
  await api.action('group:consent', group.id, { accepted: true });

  const provider = data.transportProviders[0];
  const request = await api.action('transport:create', null, {
    providerId: provider.id,
    quantityKg: 500,
    distanceKm: 12,
    date: data.listings[0].availableDate
  });
  await api.action('transport:confirm', request.id, { confirmed: true });

  const saved = await api.bootstrap();
  assert.equal(saved.groups[0].members.find((member) => member.isYou).consent, 'accepted');
  assert.equal(saved.transportRequests[0].status, 'confirmed-by-farmer');
  assert.ok(storage.has('farmmarket-workspace-v1'));
});

test('buyer profiles persist their role and can create and withdraw listing-specific offers', async () => {
  await api.reset();
  await api.setRole('farmer');
  const profile = await api.register({
    role: 'buyer',
    name: 'Local Buyer',
    phone: '01712345678',
    pin: '1234',
    pinConfirm: '1234',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Dhamrai',
    village: 'Dhamrai'
  });
  assert.equal(profile.role, 'buyer');

  const listing = profile.listings.find((item) => item.id === 'listing-tomato');
  const offer = await api.create('offers', {
    buyerName: profile.farmer.name,
    crop: listing.crop,
    pricePerKg: 32,
    minQuantityKg: 100,
    maxQuantityKg: 300,
    sellerListingId: listing.id
  });
  assert.equal(offer.createdById, profile.farmer.id);
  assert.equal(offer.createdByRole, 'buyer');
  assert.equal(offer.sellerListingId, listing.id);
  await assert.rejects(api.create('offers', {
    buyerName: 'Local Buyer',
    crop: listing.crop,
    pricePerKg: 32,
    minQuantityKg: 100,
    maxQuantityKg: listing.quantityKg + 1,
    sellerListingId: listing.id
  }), /Offer quantity cannot exceed/);

  await api.action('offer:withdraw', offer.id);
  assert.equal((await api.bootstrap()).offers.find((item) => item.id === offer.id).status, 'withdrawn');
  await api.reset();
  assert.equal((await api.bootstrap()).role, 'buyer');
  await api.setRole('farmer');
});

test('demo role switch supports farmer, buyer, Sahayak and Admin views', async () => {
  for (const role of ['farmer', 'buyer', 'sahayak', 'admin']) {
    assert.equal((await api.setRole(role)).role, role);
  }
  await assert.rejects(api.setRole('unknown'), /valid demo role/);
  await api.setRole('farmer');
});
