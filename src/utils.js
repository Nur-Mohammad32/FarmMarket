const currentLocale = () => {
  const savedLanguage = globalThis.localStorage?.getItem('farmmarket-language');
  const language = savedLanguage === 'bn' || savedLanguage === 'en'
    ? savedLanguage
    : globalThis.document?.documentElement?.lang;
  return language === 'bn' ? 'bn-BD' : 'en-BD';
};
const isBangla = () => currentLocale() === 'bn-BD';
export const activeLocale = currentLocale;

export const createId = (cryptoSource = globalThis.crypto) => {
  if (typeof cryptoSource?.randomUUID === 'function') return cryptoSource.randomUUID();
  const bytes = new Uint8Array(16);
  if (typeof cryptoSource?.getRandomValues === 'function') {
    cryptoSource.getRandomValues(bytes);
  } else {
    // These IDs identify local records; they are not authentication tokens.
    for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

const messagesBn = {
  Tomato: 'টমেটো', Potato: 'আলু', Onion: 'পেঁয়াজ', Rice: 'ধান', Maize: 'ভুট্টা', Jute: 'পাট',
  Hybrid: 'হাইব্রিড', Diamant: 'ডায়ামেন্ট', Local: 'স্থানীয়', Good: 'ভালো', Fair: 'মোটামুটি',
  'Wholesaler / aratdar': 'পাইকার / আড়তদার', 'Supershop sourcing team': 'সুপারশপের সংগ্রহ দল',
  'Restaurant supplier': 'রেস্তোরাঁর সরবরাহকারী', 'Food processor': 'খাদ্য প্রক্রিয়াজাতকারী',
  Cooperative: 'সমবায়', Any: 'যেকোনো', 'Farm gate': 'খামারদর', 'Buyer depot': 'ক্রেতার ডিপো',
  'after est. costs': 'আনুমানিক খরচ বাদে',
  'farm gate': 'খামারদর', 'local market': 'স্থানীয় বাজার', 'wholesale market': 'পাইকারি বাজার',
  Jashore: 'যশোর', Dhaka: 'ঢাকা', Bogura: 'বগুড়া', Gazipur: 'গাজীপুর',
  Kaliakair: 'কালিয়াকৈর', Dhamrai: 'ধামরাই', Savar: 'সাভার', Narendrapur: 'নরেন্দ্রপুর',
  Sharsha: 'শার্শা', 'Jashore Sadar': 'যশোর সদর', 'Karwan Bazar': 'কারওয়ান বাজার',
  'Jashore local market': 'যশোর স্থানীয় বাজার', 'Sharbati wholesale market': 'শরবতী পাইকারি বাজার',
  'Bogura wholesale market': 'বগুড়া পাইকারি বাজার', 'Jashore wholesale market': 'যশোর পাইকারি বাজার',
  Standard: 'সাধারণ', Mixed: 'মিশ্র', 'Active crop listing': 'সক্রিয় ফসলের তালিকা',
  'Buyer-submitted': 'ক্রেতার দেওয়া', Unverified: 'যাচাই হয়নি', 'Buyer responsible': 'ক্রেতার দায়িত্ব',
  'Farmer responsible': 'কৃষকের দায়িত্ব', 'Buyer arranges': 'ক্রেতা ব্যবস্থা করবেন',
  'Farmer arranges': 'কৃষক ব্যবস্থা করবেন', 'Bank transfer': 'ব্যাংক ট্রান্সফার',
  'Mobile money': 'মোবাইল ব্যাংকিং', 'Cash or mobile money': 'নগদ বা মোবাইল ব্যাংকিং',
  Cash: 'নগদ', 'Same day after delivery': 'পণ্য পৌঁছানোর দিনেই',
  'Within 24 hours of collection': 'পণ্য সংগ্রহের ২৪ ঘণ্টার মধ্যে',
  'Within 3 working days': '৩ কার্যদিবসের মধ্যে', 'At collection': 'পণ্য সংগ্রহের সময়',
  'Collection centre': 'সংগ্রহকেন্দ্র', 'Cold storage': 'হিমাগার', Warehouse: 'গুদাম',
  Packhouse: 'প্যাকিংকেন্দ্র', 'Government-published': 'সরকারি প্রকাশিত',
  'Shop-submitted': 'দোকানের জমা দেওয়া', 'Not set': 'নির্ধারিত নয়',
  kg: 'কেজি', g: 'গ্রাম',
  'Harvest expected in the morning. Crates available.': 'সকালে ফসল তোলার সম্ভাবনা। ক্রেট পাওয়া যাবে।',
  'Storage option being compared.': 'সংরক্ষণের বিকল্প তুলনা করা হচ্ছে।',
  'Completed sale': 'সম্পন্ন বিক্রি',
  'Receipt checked by farmer': 'কৃষক রসিদ যাচাই করেছেন',
  'Sale with outstanding balance': 'বকেয়াসহ বিক্রি',
  'Manual entry': 'ম্যানুয়ালি যোগ করা',
  'Urea fertilizer': 'ইউরিয়া সার', 'DAP fertilizer': 'ডিএপি সার',
  'Tomato seed': 'টমেটোর বীজ', 'Potato seed': 'আলুর বীজ',
  'Government reference': 'সরকারি রেফারেন্স', 'Government published price': 'সরকারি প্রকাশিত দাম',
  'Ma Bhai Enterprise': 'মা ভাই এন্টারপ্রাইজ',
  'Krishi Bhandar': 'কৃষি ভাণ্ডার',
  'Covered pickup': 'আচ্ছাদিত পিকআপ', 'Refrigerated truck': 'রেফ্রিজারেটেড ট্রাক',
  'Open truck': 'খোলা ট্রাক', 'Space unconfirmed': 'জায়গা নিশ্চিত নয়',
  'Member space only': 'শুধু সদস্যদের জন্য জায়গা',
  'Member rate not published': 'সদস্যদের মূল্য প্রকাশিত নয়',
  'Sorting and grading on request': 'অনুরোধে বাছাই ও গ্রেডিং',
  'Up to 2,000 kg per collection day': 'প্রতি সংগ্রহ দিনে সর্বোচ্চ ২,০০০ কেজি',
  'Tk 2.20 / kg / month': 'প্রতি কেজি মাসে ২.২০ টাকা',
  'Tk 0.40 / kg handling': 'প্রতি কেজি ব্যবস্থাপনা খরচ ০.৪০ টাকা',
  'Tk 1.10 / kg': 'প্রতি কেজি ১.১০ টাকা',
  'Firm, ripe tomatoes. Final weight and grade checked at collection.': 'পাকা ও শক্ত টমেটো। সংগ্রহের সময় চূড়ান্ত ওজন ও মান যাচাই করা হবে।',
  'Maximum 5% surface damage. Packaging charged at cost.': 'সর্বোচ্চ ৫% উপরিভাগে ক্ষতি গ্রহণযোগ্য। প্যাকেজিং খরচ আলাদা।',
  'Processing grade accepted. Minimum combined lot 1,000 kg.': 'প্রক্রিয়াজাতকরণের উপযোগী মান গ্রহণযোগ্য। সম্মিলিত সর্বনিম্ন পরিমাণ ১,০০০ কেজি।',
  'Open auction final price may differ. Commission and deductions shown before confirmation.': 'খোলা নিলামে চূড়ান্ত দাম ভিন্ন হতে পারে। নিশ্চিত করার আগে কমিশন ও কর্তন দেখানো হবে।',
  'Includes an illustrative long-distance transport estimate.': 'এতে দূরপাল্লার পরিবহনের একটি আনুমানিক খরচ অন্তর্ভুক্ত।',
  'Includes an illustrative local transport estimate.': 'এতে স্থানীয় পরিবহনের একটি আনুমানিক খরচ অন্তর্ভুক্ত।',
  'Estimate assumes your full listed quantity meets the buyer’s final quality check.': 'এই হিসাবে ধরে নেওয়া হয়েছে, তালিকাভুক্ত পুরো পরিমাণ ক্রেতার চূড়ান্ত মান যাচাইয়ে উত্তীর্ণ হবে।',
  'Buyer-submitted; identity not independently verified': 'ক্রেতার দেওয়া তথ্য; পরিচয় স্বাধীনভাবে যাচাই করা হয়নি',
  'Buyer-submitted; not independently verified': 'ক্রেতার দেওয়া তথ্য; স্বাধীনভাবে যাচাই করা হয়নি',
  'Select a crop listing to see match reasons.': 'মিলের কারণ দেখতে ফসলের তালিকা নির্বাচন করুন।',
  'Different crop': 'ফসল ভিন্ন',
  'Accepts your variety': 'আপনার জাত গ্রহণ করে',
  'Your quantity meets the minimum lot': 'আপনার পরিমাণ সর্বনিম্ন চালানের শর্ত পূরণ করে',
  'Quantity exceeds this buyer’s stated maximum': 'পরিমাণটি ক্রেতার উল্লেখ করা সর্বোচ্চ সীমার বেশি',
  'Offer validity covers your harvest date': 'অফারটি আপনার ফসল তোলার তারিখ পর্যন্ত বৈধ',
  'Offer expires before harvest; renegotiation would be needed': 'ফসল তোলার আগেই অফারের মেয়াদ শেষ হবে; নতুন করে আলোচনা করতে হবে',
  'Indicative reference records. Confirm prices and terms with the original source before trading.': 'নির্দেশক তথ্য। লেনদেনের আগে মূল উৎস থেকে দাম ও শর্ত যাচাই করুন।',
  'New grade-A tomato offer': 'গ্রেড-এ টমেটোর নতুন অফার',
  'Green Basket Foods offered Tk 30/kg. Transport is your responsibility.': 'Green Basket Foods প্রতি কেজি ৩০ টাকা প্রস্তাব করেছে। পরিবহনের দায়িত্ব আপনার।',
  'Rain may affect collection': 'বৃষ্টিতে ফসল সংগ্রহে প্রভাব পড়তে পারে',
  'Check the latest forecast and reconfirm timing with your buyer and transporter.': 'সর্বশেষ পূর্বাভাস দেখুন এবং ক্রেতা ও পরিবহনকারীর সঙ্গে সময় আবার নিশ্চিত করুন।',
  'Group lot is growing': 'দলীয় ফসলের পরিমাণ বাড়ছে',
  'Narendrapur Tomato Group has pledged 750 kg. One member still needs to confirm.': 'Narendrapur Tomato Group-এ ৭৫০ কেজি জমা হয়েছে। একজন সদস্যের সম্মতি বাকি।',
  'Combine nearby lots for processor collection. Each member confirms their own terms.': 'প্রসেসরের কাছে পাঠাতে কাছের ফসল একত্র করুন। প্রত্যেক সদস্য নিজের শর্তে সম্মতি দেবেন।',
  'Exploring shared transport and storage. No booking has been made.': 'সম্মিলিত পরিবহন ও সংরক্ষণের সম্ভাবনা দেখা হচ্ছে। এখনো কোনো বুকিং করা হয়নি।',
  'Crop, market and a positive price are required.': 'ফসল, বাজার ও শূন্যের বেশি দাম দিতে হবে।',
  'Buyer, crop, price and minimum quantity are required.': 'ক্রেতা, ফসল, দাম ও সর্বনিম্ন পরিমাণ দিতে হবে।',
  'Buyer, crop, quantity and price are required.': 'ক্রেতা, ফসল, পরিমাণ ও দাম দিতে হবে।',
  'Offer not found.': 'অফারটি পাওয়া যায়নি।',
  'Choose a valid profile type.': 'সঠিক প্রোফাইলের ধরন নির্বাচন করুন।',
  'You can only withdraw offers created by this buyer profile.': 'এই ক্রেতা প্রোফাইল থেকে তৈরি প্রস্তাবই প্রত্যাহার করতে পারবেন।',
  'Only active or negotiating offers can be withdrawn.': 'শুধু সক্রিয় বা আলোচনাধীন প্রস্তাব প্রত্যাহার করা যাবে।',
  'Maximum quantity must be at least the minimum quantity.': 'সর্বোচ্চ পরিমাণ সর্বনিম্ন পরিমাণের সমান বা বেশি হতে হবে।',
  'The offer crop must match the selected listing.': 'প্রস্তাবের ফসল নির্বাচিত তালিকার ফসলের সঙ্গে মিলতে হবে।',
  'Offer quantity cannot exceed the selected listing quantity.': 'প্রস্তাবের পরিমাণ নির্বাচিত তালিকার পরিমাণের বেশি হতে পারবে না।',
  'Enter a valid proposed price.': 'বৈধ প্রস্তাবিত দাম লিখুন।',
  'Explicit farmer confirmation is required.': 'কৃষকের স্পষ্ট সম্মতি প্রয়োজন।',
  'A matching crop listing is required.': 'মিল থাকা ফসলের তালিকা প্রয়োজন।',
  'This offer action is not supported.': 'এই অফার কার্যক্রমটি সমর্থিত নয়।',
  'Group not found.': 'দলটি পাওয়া যায়নি।',
  'Enter your contribution quantity.': 'আপনার অবদানের পরিমাণ লিখুন।',
  'Your membership was not found.': 'আপনার সদস্যপদ পাওয়া যায়নি।',
  'This group action is not supported.': 'এই দলীয় কার্যক্রমটি সমর্থিত নয়।',
  'Transport provider not found.': 'পরিবহন সেবাদাতাকে পাওয়া যায়নি।',
  'Load exceeds vehicle capacity.': 'মালের পরিমাণ গাড়ির ধারণক্ষমতার বেশি।',
  'This action is not supported.': 'এই কাজটি সমর্থিত নয়।',
  'Transport request not found.': 'পরিবহনের অনুরোধটি পাওয়া যায়নি।',
  'Farmer confirmation is required.': 'কৃষকের সম্মতি প্রয়োজন।',
  'Paste receipt or offer text to extract fields.': 'তথ্য বের করতে রসিদ বা অফারের লেখা পেস্ট করুন।',
  'Enter your name.': 'আপনার নাম লিখুন।',
  'Enter a valid Bangladesh mobile number, such as 01712345678.': 'বাংলাদেশের বৈধ মোবাইল নম্বর লিখুন, যেমন 01712345678।',
  'Enter a 4-digit PIN.': '৪ সংখ্যার পিন লিখুন।',
  'PINs do not match.': 'পিন দুটি মেলেনি।',
  'Secure PIN storage is unavailable in this browser.': 'এই ব্রাউজারে নিরাপদে পিন সংরক্ষণ করা যাচ্ছে না।',
  'Mobile number or PIN is incorrect.': 'মোবাইল নম্বর অথবা পিন সঠিক নয়।',
  'Your PIN is already set.': 'আপনার পিন আগেই সেট করা আছে।',
  'Your profile is not ready to set a PIN.': 'পিন সেট করার জন্য আপনার প্রোফাইল প্রস্তুত নয়।',
  'Saved PIN data is invalid.': 'সংরক্ষিত পিনের তথ্য সঠিক নয়।',
  'Choose your division, district and upazila, then enter your village or area.': 'আপনার বিভাগ, জেলা ও উপজেলা নির্বাচন করে গ্রাম বা এলাকার নাম লিখুন।',
  'Crop, a positive quantity and availability date are required.': 'ফসল, শূন্যের বেশি পরিমাণ ও প্রাপ্যতার তারিখ দিতে হবে।',
  'Group name, crop and target quantity are required.': 'দলের নাম, ফসল ও লক্ষ্যমাত্রার পরিমাণ দিতে হবে।',
  'This form is not supported.': 'এই ফর্মটি সমর্থিত নয়।',
  'Listing not found.': 'তালিকাটি পাওয়া যায়নি।',
  'Enter a positive payment amount.': 'শূন্যের বেশি পেমেন্টের পরিমাণ লিখুন।',
  'Please enter a valid Bangladesh mobile number.': 'অনুগ্রহ করে বৈধ বাংলাদেশি মোবাইল নম্বর লিখুন।'
};

export const localizeMessage = (language, message) => {
  if (language !== 'bn' || typeof message !== 'string') return message;
  if (messagesBn[message]) return messagesBn[message];
  for (const delimiter of [' · ', ' • ', ', ']) {
    if (message.includes(delimiter)) return message.split(delimiter).map((part) => localizeMessage(language, part)).join(delimiter);
  }
  let match = message.match(/^Buys (.+)$/);
  if (match) return `${localizeMessage(language, match[1])} কেনে`;
  match = message.match(/^Matches (.+) variety$/);
  if (match) return `${localizeMessage(language, match[1])} জাতের সঙ্গে মেলে`;
  match = message.match(/^Accepts grade (.+)$/);
  if (match) return `গ্রেড ${match[1]} গ্রহণ করে`;
  match = message.match(/^Needs ([\d,]+) kg more; a group lot may help$/);
  if (match) return `আর ${Number(match[1].replaceAll(',', '')).toLocaleString('bn-BD')} কেজি প্রয়োজন; দলীয় চালান সহায়ক হতে পারে`;
  match = message.match(/^Collection within ([\d.]+) km$/);
  if (match) return `${match[1].toLocaleString('bn-BD')} কিমির মধ্যে সংগ্রহ`;
  match = message.match(/^(.+) group$/);
  if (match) return `${localizeMessage(language, match[1])} দল`;
  if (message.startsWith('Could not load your saved local data:')) return message.replace('Could not load your saved local data:', 'সংরক্ষিত স্থানীয় তথ্য লোড করা যায়নি:');
  if (message.startsWith('Could not save your local data:')) return message.replace('Could not save your local data:', 'স্থানীয় তথ্য সংরক্ষণ করা যায়নি:');
  if (message.startsWith('Could not load')) return message.replace('Could not load', 'লোড করা যায়নি');
  if (message.startsWith('Could not save')) return message.replace('Could not save', 'সংরক্ষণ করা যায়নি');
  return message;
};

export const money = (value) => `${isBangla() ? '৳' : 'Tk'} ${Math.round(Number(value) || 0).toLocaleString(currentLocale())}`;
export const kg = (value) => `${Number(value || 0).toLocaleString(currentLocale())} ${isBangla() ? 'কেজি' : 'kg'}`;
export const shortDate = (value) => {
  if (!value) return isBangla() ? 'নির্ধারিত নয়' : 'Not set';
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (isBangla()) return date.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric' });
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const relativeTime = (value) => {
  const bn = isBangla();
  if (!value) return bn ? 'হালনাগাদের সময় অজানা' : 'Update time unknown';
  const minutes = Math.max(0, Math.round((Date.now() - new Date(value)) / 60000));
  if (minutes < 2) return bn ? 'এইমাত্র হালনাগাদ' : 'Updated just now';
  if (minutes < 60) return bn ? `${minutes.toLocaleString('bn-BD')} মিনিট আগে হালনাগাদ` : `Updated ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return bn ? `${hours.toLocaleString('bn-BD')} ঘণ্টা আগে হালনাগাদ` : `Updated ${hours} hr${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  return bn ? `${days.toLocaleString('bn-BD')} দিন আগে হালনাগাদ` : `Updated ${days} day${days === 1 ? '' : 's'} ago`;
};
export const dayOffset = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};
export const daysUntil = (date) => Math.ceil((new Date(`${date}T12:00:00`) - new Date()) / 86400000);
export const cropEmoji = (crop = '') => ({
  tomato: '🍅', potato: '🥔', onion: '🧅', rice: '🌾', mango: '🥭', banana: '🍌'
}[crop.toLowerCase()] || '🌱');
const statusLabelsBn = {
  active: 'সক্রিয়', accepted: 'গৃহীত', available: 'উপলভ্য', declined: 'প্রত্যাখ্যাত', expired: 'মেয়াদ শেষ', withdrawn: 'প্রত্যাহার করা হয়েছে',
  'confirmed-by-farmer': 'কৃষক নিশ্চিত করেছেন', forming: 'গঠনাধীন', 'farm-gate': 'খামারদর', negotiating: 'দর-কষাকষি চলছে',
  'needs-review': 'পর্যালোচনা প্রয়োজন', 'submitted-for-review': 'পর্যালোচনার জন্য জমা হয়েছে', paid: 'পরিশোধিত', partial: 'আংশিক পরিশোধিত',
  pending: 'অপেক্ষমাণ', planned: 'পরিকল্পিত', retail: 'খুচরা', standard: 'সাধারণ',
  'unconfirmed': 'অনিশ্চিত', upcoming: 'আসন্ন', verified: 'যাচাইকৃত',
  wholesale: 'পাইকারি', requested: 'অনুরোধ করা হয়েছে'
};
export const statusLabel = (status = '') => {
  if (isBangla() && statusLabelsBn[status.toLowerCase()]) return statusLabelsBn[status.toLowerCase()];
  if (status.toLowerCase() === 'submitted-for-review') return 'Submitted for review';
  return status.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
};
export const weatherInfo = (code) => {
  if ([0, 1].includes(code)) return { label: isBangla() ? 'পরিষ্কার বা প্রায় পরিষ্কার' : 'Clear / mainly clear', icon: '☀️' };
  if ([2, 3].includes(code)) return { label: isBangla() ? 'মেঘলা' : 'Cloudy', icon: '⛅' };
  if ([45, 48].includes(code)) return { label: isBangla() ? 'কুয়াশা হতে পারে' : 'Fog possible', icon: '🌫️' };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { label: isBangla() ? 'বৃষ্টি হতে পারে' : 'Rain possible', icon: '🌧️' };
  if ([95, 96, 99].includes(code)) return { label: isBangla() ? 'বজ্রঝড়ের আশঙ্কা' : 'Thunderstorm risk', icon: '⛈️' };
  return { label: isBangla() ? 'পরিবর্তনশীল আবহাওয়া' : 'Mixed conditions', icon: '🌤️' };
};