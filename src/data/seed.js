const day = (offset) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const hoursAgo = (hours) => new Date(Date.now() - hours * 3600_000).toISOString();

export const DEMO_RECEIPT_TEXT = [
  'Buyer: FreshMart Sourcing',
  'Crop: Tomato',
  'Weight: 500 kg',
  'Rate: Tk 28/kg',
  'Total: Tk 14000',
  'Date: 2026-12-02'
].join('\n');

export const DEMO_RECEIPT_RESULT = {
  fields: {
    buyerName: 'FreshMart Sourcing',
    crop: 'Tomato',
    grade: 'A',
    quantityKg: 500,
    pricePerKg: 28,
    saleValue: 14000,
    date: '2026-12-02',
    paymentMethod: 'Bank transfer'
  },
  confidence: 'medium',
  extractedBy: 'Reference result; no OCR or AI used',
  requiresReview: true,
  message: 'Review every field against the original document. Nothing has been saved as an authoritative sales record.'
};

function history(base, drift = 0.12) {
  return Array.from({ length: 14 }, (_, i) => {
    const wave = Math.sin(i * 0.85) * drift;
    const trend = (i - 13) * 0.035;
    return {
      date: day(i - 13),
      price: Math.max(1, Math.round((base + wave + trend) * 10) / 10)
    };
  });
}

export function createSeed() {
  return {
    role: 'farmer',
    meta: {
      currency: 'BDT',
      dataNote: 'Indicative reference records. Confirm prices and terms with the original source before trading.',
      dataNoteBn: 'নির্দেশক তথ্য। লেনদেনের আগে মূল উৎস থেকে দাম ও শর্ত যাচাই করুন।',
      resetAt: new Date().toISOString()
    },
    farmer: {
      id: '',
      name: '',
      nameBn: '',
      location: '',
      locationBn: '',
      locationLabel: '',
      division: '',
      district: '',
      upazila: '',
      union: '',
      village: '',
      phone: '',
      avatar: '',
      onboardingComplete: false
    },
    listings: [
      {
        id: 'listing-tomato',
        crop: 'Tomato',
        cropBn: 'টমেটো',
        variety: 'Hybrid',
        grade: 'A',
        quantityKg: 500,
        location: 'Jashore',
        availableDate: day(10),
        status: 'upcoming',
        condition: 'Good',
        notes: 'Harvest expected in the morning. Crates available.',
        createdAt: hoursAgo(30)
      },
      {
        id: 'listing-potato',
        crop: 'Potato',
        cropBn: 'আলু',
        variety: 'Diamant',
        grade: 'A',
        quantityKg: 1200,
        location: 'Jashore',
        availableDate: day(20),
        status: 'planned',
        condition: 'Good',
        notes: 'Storage option being compared.',
        createdAt: hoursAgo(70)
      }
    ],
    prices: [
      {
        id: 'price-jashore-tomato',
        crop: 'Tomato', variety: 'Hybrid', grade: 'A', market: 'Jashore local market',
        location: 'Jashore', price: 25, unit: 'kg', priceType: 'farm-gate',
        source: 'Jashore market committee', sourceType: 'demo', updatedAt: hoursAgo(3),
        status: 'unconfirmed', history: history(24.2, 0.7),
        anomaly: { flagged: false, message: 'No anomaly analysis was run.' }
      },
      {
        id: 'price-sharbati-tomato',
        crop: 'Tomato', variety: 'Hybrid', grade: 'A', market: 'Sharbati wholesale market',
        location: 'Jashore', price: 30, unit: 'kg', priceType: 'wholesale',
        source: 'Market volunteer', sourceType: 'user-submitted', updatedAt: hoursAgo(7),
        status: 'unconfirmed', history: history(29.1, 0.9),
        anomaly: { flagged: false, message: 'No anomaly analysis was run.' }
      },
      {
        id: 'price-dhaka-tomato',
        crop: 'Tomato', variety: 'Hybrid', grade: 'A', market: 'Karwan Bazar',
        location: 'Dhaka', price: 34, unit: 'kg', priceType: 'wholesale',
        source: 'Market bulletin', sourceType: 'demo', updatedAt: hoursAgo(27),
        status: 'needs-review', history: history(32.8, 1.1),
        anomaly: { flagged: true, deviation: 41, message: 'Price variation requires human review.' }
      },
      {
        id: 'price-jashore-potato',
        crop: 'Potato', variety: 'Diamant', grade: 'A', market: 'Jashore local market',
        location: 'Jashore', price: 22, unit: 'kg', priceType: 'farm-gate',
        source: 'Jashore market committee', sourceType: 'demo', updatedAt: hoursAgo(5),
        status: 'unconfirmed', history: history(21.5, 0.4),
        anomaly: { flagged: false, message: 'No anomaly analysis was run.' }
      },
      {
        id: 'price-bogura-potato',
        crop: 'Potato', variety: 'Diamant', grade: 'A', market: 'Bogura wholesale market',
        location: 'Bogura', price: 26, unit: 'kg', priceType: 'wholesale',
        source: 'Market bulletin', sourceType: 'demo', updatedAt: hoursAgo(30),
        status: 'unconfirmed', history: history(25.4, 0.5),
        anomaly: { flagged: false, message: 'No anomaly analysis was run.' }
      },
      {
        id: 'price-jashore-onion',
        crop: 'Onion', variety: 'Local', grade: 'Standard', market: 'Jashore local market',
        location: 'Jashore', price: 48, unit: 'kg', priceType: 'retail',
        source: 'Shop submission', sourceType: 'user-submitted', updatedAt: hoursAgo(50),
        status: 'unconfirmed', history: history(46.8, 1.3),
        anomaly: { flagged: false, message: 'No anomaly analysis was run.' }
      }
    ],
    offers: [
      {
        id: 'offer-freshmart', buyerId: 'buyer-freshmart', buyerName: 'FreshMart Sourcing',
        buyerType: 'Supershop sourcing team', crop: 'Tomato', variety: 'Hybrid', grade: 'A',
        minQuantityKg: 400, maxQuantityKg: 900, pricePerKg: 28,
        collectionLocation: 'Farm gate, Jashore', transportBy: 'buyer', distanceKm: 8,
        paymentMethod: 'Bank transfer', paymentTimeline: 'Within 24 hours of collection',
        validUntil: day(4), conditions: 'Firm, ripe tomatoes. Final weight and grade checked at collection.',
        status: 'active', verified: true, createdAt: hoursAgo(8),
        match: { score: 95, reasons: ['Buys Tomato', 'Matches Hybrid variety', 'Accepts grade A', 'Your quantity meets the minimum lot', 'Collection within 8 km', 'Offer validity covers your harvest date'] },
        paymentReliability: { paidOnTime: 18, totalSales: 19, latePayments: 1 },
        gradePhotoUrl: '/grade-reference-tomato.svg',
        deductionRule: 'Over 5% damaged → Tk 2/kg less.'
      },
      {
        id: 'offer-greenbasket', buyerId: 'buyer-greenbasket', buyerName: 'Green Basket Foods',
        buyerType: 'Restaurant supplier', crop: 'Tomato', variety: 'Hybrid', grade: 'A',
        minQuantityKg: 200, maxQuantityKg: 600, pricePerKg: 30,
        collectionLocation: 'Buyer depot, Jashore', transportBy: 'farmer', distanceKm: 12,
        paymentMethod: 'Mobile money', paymentTimeline: 'Same day after delivery',
        validUntil: day(2), conditions: 'Maximum 5% surface damage. Crates supplied; packaging charged at cost.',
        status: 'active', verified: true, createdAt: hoursAgo(4),
        match: { score: 100, reasons: ['Buys Tomato', 'Matches Hybrid variety', 'Accepts grade A', 'Your quantity meets the minimum lot', 'Collection within 12 km', 'Offer validity covers your harvest date'] },
        paymentReliability: { paidOnTime: 12, totalSales: 12, latePayments: 0 },
        gradePhotoUrl: '/grade-reference-tomato.svg',
        deductionRule: 'Over 5% damaged → Tk 2/kg less.'
      },
      {
        id: 'offer-bengal', buyerId: 'buyer-bengal', buyerName: 'Bengal Food Processing',
        buyerType: 'Food processor', crop: 'Tomato', variety: 'Any', grade: 'B',
        minQuantityKg: 1000, maxQuantityKg: 3000, pricePerKg: 27,
        collectionLocation: 'Collection centre, Jashore', transportBy: 'buyer', distanceKm: 16,
        paymentMethod: 'Bank transfer', paymentTimeline: 'Within 3 working days',
        validUntil: day(7), conditions: 'Processing grade accepted. Minimum combined lot 1,000 kg.',
        status: 'active', verified: false, createdAt: hoursAgo(18),
        match: { score: 83, reasons: ['Buys Tomato', 'Accepts your variety', 'Accepts grade A', 'Needs 500 kg more; a group lot may help', 'Collection within 16 km', 'Offer validity covers your harvest date'] },
        paymentReliability: { paidOnTime: 3, totalSales: 5, latePayments: 2 },
        gradePhotoUrl: '/grade-reference-tomato.svg',
        deductionRule: 'Processing grade accepted; final deduction is agreed after inspection.'
      },
      {
        id: 'offer-arat', buyerId: 'buyer-arat', buyerName: 'New Jashore Arat',
        buyerType: 'Wholesaler / aratdar', crop: 'Tomato', variety: 'Any', grade: 'A',
        minQuantityKg: 250, maxQuantityKg: 1500, pricePerKg: 26,
        collectionLocation: 'Jashore wholesale market', transportBy: 'farmer', distanceKm: 7,
        paymentMethod: 'Cash or mobile money', paymentTimeline: 'At collection',
        validUntil: day(1), conditions: 'Open auction final price may differ. Commission and deductions shown before confirmation.',
        status: 'active', verified: true, createdAt: hoursAgo(26),
        match: { score: 80, reasons: ['Buys Tomato', 'Accepts your variety', 'Accepts grade A', 'Your quantity meets the minimum lot', 'Collection within 7 km', 'Offer expires before harvest; renegotiation would be needed'] },
        paymentReliability: { newBuyer: true },
        gradePhotoUrl: '/grade-reference-tomato.svg',
        deductionRule: 'Auction price may vary; agree any quality deductions before collection.'
      }
    ],
    groups: [
      {
        id: 'group-tomato-750',
        name: 'Narendrapur Tomato Group',
        crop: 'Tomato', location: 'Narendrapur, Jashore', targetKg: 1000,
        collectionDate: day(10), status: 'forming', proposedPricePerKg: 27, estimatedSharedCost: 900,
        note: 'Combine nearby lots for processor collection. Each member confirms their own terms.',
        noteBn: 'প্রসেসরের কাছে পাঠাতে কাছের ফসল একত্র করুন। প্রত্যেক সদস্য নিজের শর্তে সম্মতি দেবেন।',
        members: [
          { id: 'member-a', farmerName: 'Abdul Karim', quantityKg: 200, grade: 'A', consent: 'accepted' },
          { id: 'member-b', farmerName: 'Shirin Akter', quantityKg: 300, grade: 'A', consent: 'accepted' },
          { id: 'member-c', farmerName: 'Mizanur Rahman', quantityKg: 250, grade: 'B', consent: 'pending' }
        ]
      },
      {
        id: 'group-potato-2400',
        name: 'Jashore Potato Storage Group',
        crop: 'Potato', location: 'Jashore Sadar', targetKg: 3000,
        collectionDate: day(20), status: 'forming', proposedPricePerKg: 23, estimatedSharedCost: 1500,
        note: 'Exploring shared transport and storage. No booking has been made.',
        noteBn: 'সম্মিলিত পরিবহন ও সংরক্ষণের সম্ভাবনা দেখা হচ্ছে। এখনো কোনো বুকিং করা হয়নি।',
        members: [
          { id: 'member-d', farmerName: 'Rahim Uddin', quantityKg: 1200, grade: 'A', consent: 'accepted', isYou: true },
          { id: 'member-e', farmerName: 'Nargis Begum', quantityKg: 1200, grade: 'A', consent: 'pending' }
        ]
      }
    ],
    transportProviders: [
      {
        id: 'transport-saiful', name: 'Saiful Transport', vehicle: 'Covered pickup',
        capacityKg: 1200, baseFare: 450, ratePerKm: 32, location: 'Jashore Sadar',
        availableDate: day(10), timeWindow: '6:00 AM–10:00 AM', phone: '+880 17•• ••• 441',
        status: 'available', rating: 4.7, trips: 38
      },
      {
        id: 'transport-delta', name: 'Delta Krishi Logistics', vehicle: 'Refrigerated truck',
        capacityKg: 3000, baseFare: 1200, ratePerKm: 58, location: 'Jashore',
        availableDate: day(10), timeWindow: '7:00 AM–12:00 PM', phone: '+880 17•• ••• 902',
        status: 'available', rating: 4.5, trips: 21
      },
      {
        id: 'transport-united', name: 'United Van Service', vehicle: 'Open truck',
        capacityKg: 2000, baseFare: 600, ratePerKm: 38, location: 'Narendrapur',
        availableDate: day(11), timeWindow: '5:30 AM–9:00 AM', phone: '+880 17•• ••• 117',
        status: 'unconfirmed', rating: 4.2, trips: 16
      }
    ],
    transportRequests: [],
    facilities: [
      {
        id: 'facility-jashore-cold', name: 'Jashore Cold Storage', type: 'Cold storage',
        location: 'Jashore Sadar', distanceKm: 9, acceptedCrops: ['Potato', 'Tomato'],
        capacity: 'Space unconfirmed', charge: 'Tk 2.20 / kg / month',
        hours: '8:00 AM–6:00 PM', availability: 'unconfirmed', phone: '+880 44•• ••• 21',
        updatedAt: hoursAgo(30)
      },
      {
        id: 'facility-narendrapur-cc', name: 'Narendrapur Collection Centre', type: 'Collection centre',
        location: 'Narendrapur', distanceKm: 2.4, acceptedCrops: ['Tomato', 'Onion'],
        capacity: 'Up to 2,000 kg per collection day', charge: 'Tk 0.40 / kg handling',
        hours: '6:00 AM–11:00 AM', availability: 'confirmed', phone: '+880 17•• ••• 650',
        updatedAt: hoursAgo(6)
      },
      {
        id: 'facility-sadar-warehouse', name: 'Sadar Cooperative Warehouse', type: 'Warehouse',
        location: 'Jashore Sadar', distanceKm: 7.2, acceptedCrops: ['Potato', 'Rice', 'Onion'],
        capacity: 'Member space only', charge: 'Member rate not published', hours: '9:00 AM–5:00 PM',
        availability: 'unknown', phone: '+880 17•• ••• 308', updatedAt: hoursAgo(76)
      },
      {
        id: 'facility-sharsha-pack', name: 'Sharsha Packhouse', type: 'Packhouse',
        location: 'Sharsha, Jashore', distanceKm: 14, acceptedCrops: ['Tomato'],
        capacity: 'Sorting and grading on request', charge: 'Tk 1.10 / kg',
        hours: '7:00 AM–3:00 PM', availability: 'confirmed', phone: '+880 17•• ••• 774',
        updatedAt: hoursAgo(12)
      }
    ],
    sales: [
      {
        id: 'sale-demo-1', buyerName: 'Green Basket Foods', buyerContact: '+880 17•• ••• 219',
        crop: 'Tomato', grade: 'A', quantityKg: 300, pricePerKg: 27, saleValue: 8100,
        costs: 650, amountReceived: 8100, paymentMethod: 'Mobile money', date: day(-8),
        status: 'paid', notes: 'Completed sale', evidence: 'Receipt checked by farmer'
      },
      {
        id: 'sale-demo-2', buyerName: 'New Jashore Arat', buyerContact: '+880 17•• ••• 810',
        crop: 'Potato', grade: 'A', quantityKg: 800, pricePerKg: 23, saleValue: 18400,
        costs: 1200, amountReceived: 10000, paymentMethod: 'Cash', date: day(-3),
        status: 'partial', notes: 'Sale with outstanding balance', evidence: 'Manual entry'
      }
    ],
    inputs: [
      {
        id: 'input-urea-gov', product: 'Urea fertilizer', brand: 'Government reference', packSize: 50,
        packUnit: 'kg', price: 1350, shop: 'Government published price', location: 'Bangladesh',
        sourceType: 'government', updatedAt: hoursAgo(96)
      },
      {
        id: 'input-urea-shop', product: 'Urea fertilizer', brand: 'Standard', packSize: 50,
        packUnit: 'kg', price: 1420, shop: 'Ma Bhai Enterprise', location: 'Jashore Sadar',
        sourceType: 'shop', updatedAt: hoursAgo(8)
      },
      {
        id: 'input-dap-gov', product: 'DAP fertilizer', brand: 'Government reference', packSize: 50,
        packUnit: 'kg', price: 2500, shop: 'Government published price', location: 'Bangladesh',
        sourceType: 'government', updatedAt: hoursAgo(96)
      },
      {
        id: 'input-tomato-seed', product: 'Tomato seed', brand: 'Hybrid', packSize: 10,
        packUnit: 'g', price: 680, shop: 'Krishi Bhandar', location: 'Jashore Sadar',
        sourceType: 'shop', updatedAt: hoursAgo(14)
      },
      {
        id: 'input-potato-seed', product: 'Potato seed', brand: 'Diamant', packSize: 1,
        packUnit: 'kg', price: 95, shop: 'Ma Bhai Enterprise', location: 'Narendrapur',
        sourceType: 'shop', updatedAt: hoursAgo(28)
      }
    ],
    notifications: [
      {
        id: 'note-1', type: 'offer', title: 'New grade-A tomato offer', body: 'Green Basket Foods offered Tk 30/kg. Transport is your responsibility.',
        titleBn: 'গ্রেড-এ টমেটোর নতুন অফার', bodyBn: 'Green Basket Foods প্রতি কেজি ৩০ টাকা প্রস্তাব করেছে। পরিবহনের দায়িত্ব আপনার।',
        createdAt: hoursAgo(4), read: false
      },
      {
        id: 'note-2', type: 'weather', title: 'Rain may affect collection', body: 'Check the latest forecast and reconfirm timing with your buyer and transporter.',
        titleBn: 'বৃষ্টিতে ফসল সংগ্রহে প্রভাব পড়তে পারে', bodyBn: 'সর্বশেষ পূর্বাভাস দেখুন এবং ক্রেতা ও পরিবহনকারীর সঙ্গে সময় আবার নিশ্চিত করুন।',
        createdAt: hoursAgo(9), read: false
      },
      {
        id: 'note-3', type: 'group', title: 'Group lot is growing', body: 'Narendrapur Tomato Group has pledged 750 kg. One member still needs to confirm.',
        titleBn: 'দলীয় ফসলের পরিমাণ বাড়ছে', bodyBn: 'Narendrapur Tomato Group-এ ৭৫০ কেজি জমা হয়েছে। একজন সদস্যের সম্মতি বাকি।',
        createdAt: hoursAgo(20), read: true
      }
    ]
  };
}