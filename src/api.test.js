import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kg, localizeMessage, money, statusLabel } from './utils.js';
import { collectSpeechTranscript, createBanglaSpeechRecognition, detectVoiceIntent, parseListingDetails, speechErrorMessage, supportsSpeechRecognition } from './voiceAssistant.js';

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value))
};

const { DEMO_RECEIPT_TEXT } = await import('./data/seed.js');
const { api } = await import('./api.js');

test('prototype validation messages support Bangla and English', async () => {
  const message = 'Crop, market and a positive price are required.';
  assert.equal((await api.bootstrap()).role, 'farmer');
  assert.equal(localizeMessage('bn', message), 'ফসল, বাজার ও শূন্যের বেশি দাম দিতে হবে।');
  assert.equal(localizeMessage('en', message), message);
});

test('known prototype locations and market labels localize while names remain unchanged', () => {
  assert.equal(localizeMessage('bn', 'Kaliakair'), 'কালিয়াকৈর');
  assert.equal(localizeMessage('bn', 'Collection centre, Jashore'), 'সংগ্রহকেন্দ্র, যশোর');
  assert.equal(localizeMessage('bn', 'Sharbati wholesale market'), 'শরবতী পাইকারি বাজার');
  assert.equal(localizeMessage('bn', 'FreshMart Sourcing'), 'FreshMart Sourcing');
});

test('display values follow the saved language preference', () => {
  storage.set('farmmarket-language', 'bn');
  assert.equal(kg(500), '৫০০ কেজি');
  assert.equal(money(1200), '৳ ১,২০০');
  assert.equal(statusLabel('active'), 'সক্রিয়');
  storage.set('farmmarket-language', 'en');
  assert.equal(kg(500), '500 kg');
  assert.equal(money(1200), 'Tk 1,200');
  assert.equal(statusLabel('active'), 'Active');
  assert.equal(statusLabel('submitted-for-review'), 'Submitted for review');
});

test('voice assistant recognizes its five supported question intents', () => {
  assert.equal(detectVoiceIntent('পাঁচশো কেজি টমেটো, দশ দিন পরে'), 'create-listing');
  assert.equal(detectVoiceIntent('আজ যশোরে টমেটোর দাম কত?'), 'today-price');
  assert.equal(detectVoiceIntent('কোন অফারে আমার বেশি টাকা থাকবে?'), 'best-offer');
  assert.equal(detectVoiceIntent('এখন বেচবো, নাকি অপেক্ষা করবো?'), 'sell-or-wait');
  assert.equal(detectVoiceIntent('আমার আগের বিক্রির টাকা কবে পাবো?'), 'payment-status');
  assert.equal(detectVoiceIntent('Tell me a story'), null);
});

test('voice listing parsing requires crop, quantity and availability timing', () => {
  assert.deepEqual(parseListingDetails('পাঁচশো কেজি টমেটো, দশ দিন পরে'), {
    crop: 'Tomato',
    quantityKg: 500,
    daysUntil: 10
  });
  assert.deepEqual(parseListingDetails('500 kg tomato in 10 days'), {
    crop: 'Tomato',
    quantityKg: 500,
    daysUntil: 10
  });
  assert.equal(parseListingDetails('Create a crop listing'), null);
});

test('speech input uses Bangla settings and reports browser errors clearly', () => {
  class MockRecognition {}
  const environment = { webkitSpeechRecognition: MockRecognition };
  const recognition = createBanglaSpeechRecognition(environment);
  assert.equal(supportsSpeechRecognition(environment), true);
  assert.equal(recognition.lang, 'bn-BD');
  assert.equal(recognition.continuous, false);
  assert.equal(recognition.interimResults, true);
  assert.equal(recognition.maxAlternatives, 1);
  assert.equal(createBanglaSpeechRecognition({}), null);
  assert.equal(supportsSpeechRecognition({}), false);
  assert.match(speechErrorMessage('not-allowed', 'bn'), /মাইক্রোফোন/);
  assert.match(speechErrorMessage('network', 'en'), /could not connect/);
});

test('speech results preserve final Bangla text while showing interim words', () => {
  const first = collectSpeechTranscript({
    resultIndex: 0,
    results: [
      { 0: { transcript: 'কোন অফারে' }, isFinal: true },
      { 0: { transcript: 'আমার বেশি টাকা' }, isFinal: false }
    ]
  });
  assert.deepEqual(first, {
    finalTranscript: 'কোন অফারে',
    transcript: 'কোন অফারে আমার বেশি টাকা'
  });

  const next = collectSpeechTranscript({
    resultIndex: 1,
    results: [
      { 0: { transcript: 'কোন অফারে' }, isFinal: true },
      { 0: { transcript: 'থাকবে?' }, isFinal: true }
    ]
  }, first.finalTranscript);
  assert.deepEqual(next, {
    finalTranscript: 'কোন অফারে থাকবে?',
    transcript: 'কোন অফারে থাকবে?'
  });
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
  assert.deepEqual(profile.farmer.mainCrops, ['Rice', 'Tomato']);

  const created = await api.create('listings', {
    crop: 'Rice',
    quantityKg: 250,
    availableDate: '2026-12-20'
  });
  const saved = JSON.parse(storage.get('farmmarket-workspace-v1'));
  assert.equal(saved.listings[0].id, created.id);
  assert.equal(saved.listings[0].location, 'Kaliakair');

  await api.reset();
  const afterReset = await api.bootstrap();
  assert.equal(afterReset.farmer.name, 'Samira Akter');
  assert.equal(afterReset.listings.some((listing) => listing.id === created.id), false);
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
