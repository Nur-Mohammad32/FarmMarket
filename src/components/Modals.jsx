import { cloneElement, isValidElement, useMemo, useState } from 'react';
import { AlertTriangle, BadgeCheck, Check, FileScan, Handshake, Info, Mic, PackageCheck, ShieldCheck, Sparkles, Truck, WalletCards } from 'lucide-react';
import { useApp } from '../context';
import { api } from '../api';
import { Badge, Button, Field, Input, Modal as BaseModal, Notice, Select, Textarea } from './UI';
import { dayOffset, kg, localizeMessage, money, shortDate } from '../utils';
import { DEMO_RECEIPT_TEXT } from '../data/seed';

const today = () => new Date().toISOString().slice(0, 10);

const bnCopy = {
  'Update crop listing': 'ফসলের তালিকা হালনাগাদ করুন',
  'Add a crop listing': 'ফসলের তালিকা যোগ করুন',
  'e.g. Tomato': 'যেমন: টমেটো',
  'e.g. Hybrid': 'যেমন: হাইব্রিড',
  'e.g. Jashore local market': 'যেমন: যশোর স্থানীয় বাজার',
  'e.g. Market committee notice': 'যেমন: বাজার কমিটির বিজ্ঞপ্তি',
  'Share only what buyers need to assess your lot.': 'আপনার পণ্য যাচাই করতে ক্রেতাদের যতটুকু তথ্য দরকার, শুধু ততটুকুই দিন।',
  'Cancel': 'বাতিল',
  'Saving…': 'সংরক্ষণ হচ্ছে…',
  'Save changes': 'পরিবর্তন সংরক্ষণ',
  'Create listing': 'তালিকা তৈরি করুন',
  'Load sample transcript': 'নমুনা কণ্ঠ-লেখা ব্যবহার করুন',
  'Sample transcript: পাঁচশো কেজি টমেটো, দশ দিন পরে': 'নমুনা কণ্ঠ-লেখা: পাঁচশো কেজি টমেটো, দশ দিন পরে',
  'Farmer review required. Nothing is saved until you confirm below.': 'কৃষকের পর্যালোচনা প্রয়োজন। নিচে নিশ্চিত না করা পর্যন্ত কিছুই সংরক্ষিত হবে না।',
  'Confirm and create listing': 'নিশ্চিত করে তালিকা তৈরি করুন',
  'Crop': 'ফসল',
  'Variety': 'জাত',
  'Grade': 'মান',
  'Estimated quantity (kg)': 'আনুমানিক পরিমাণ (কেজি)',
  'Location': 'অবস্থান',
  'Expected availability': 'প্রাপ্যতার সম্ভাব্য তারিখ',
  'Listing status': 'তালিকার অবস্থা',
  'Planned': 'পরিকল্পিত',
  'Upcoming harvest': 'আসন্ন ফসল',
  'Available now': 'এখনই পাওয়া যাচ্ছে',
  'Crop condition': 'ফসলের অবস্থা',
  'Good': 'ভালো',
  'Fair': 'মোটামুটি',
  'Needs inspection': 'পরিদর্শন প্রয়োজন',
  'Notes for buyers': 'ক্রেতাদের জন্য নোট',
  'Collection constraints, crates or quality details': 'সংগ্রহের সীমাবদ্ধতা, ক্রেট বা গুণমানের বিবরণ',
  'Add useful, accurate details': 'প্রয়োজনীয় ও সঠিক বিবরণ যোগ করুন',
  'Your estimated quantity and date can be updated. Buyer interest is not guaranteed.': 'আপনার আনুমানিক পরিমাণ ও তারিখ হালনাগাদ করা যাবে। ক্রেতার আগ্রহ নিশ্চিত নয়।',
  'Crop listing updated': 'ফসলের তালিকা হালনাগাদ হয়েছে',
  'Crop listing created': 'ফসলের তালিকা তৈরি হয়েছে',
  'Submit a market price': 'বাজারদর জমা দিন',
  'The submission will be marked “Submitted for review”. Anomaly analysis is not performed.': 'জমাটি “পর্যালোচনার জন্য জমা হয়েছে” হিসেবে দেখানো হবে। অস্বাভাবিকতা বিশ্লেষণ করা হয় না।',
  'Submitted for review': 'পর্যালোচনার জন্য জমা হয়েছে',
  'Checking…': 'যাচাই হচ্ছে…',
  'Submit price': 'দাম জমা দিন',
  'Price type': 'দামের ধরন',
  'Farm-gate': 'খামারদর',
  'Wholesale': 'পাইকারি',
  'Retail': 'খুচরা',
  'Price (Tk)': 'দাম (টাকা)',
  'Unit': 'একক',
  'per kg': 'প্রতি কেজি',
  'per maund (40 kg)': 'প্রতি মণ (৪০ কেজি)',
  'Market': 'বাজার',
  'Source name': 'উৎসের নাম',
  'Who observed or published this price?': 'এই দাম কে পর্যবেক্ষণ বা প্রকাশ করেছেন?',
  'Human review, no automatic rejection': 'মানব পর্যালোচনা, স্বয়ংক্রিয় বাতিল নয়',
  'New prices are marked as submitted for review; no anomaly score is calculated.': 'নতুন দাম পর্যালোচনার জন্য জমা হিসেবে দেখানো হয়; কোনো অস্বাভাবিকতার স্কোর গণনা করা হয় না।',
  'Price submitted for review': 'দাম পর্যালোচনার জন্য জমা হয়েছে',
  'Only the supplied receipt format is supported.': 'শুধু দেওয়া রসিদের ধরনটি সমর্থিত।',
  'Publish a buyer offer': 'ক্রেতার প্রস্তাব প্রকাশ করুন',
  'New offers are labelled unverified.': 'নতুন প্রস্তাব যাচাই না করা হিসেবে চিহ্নিত থাকবে।',
  'Publishing…': 'প্রকাশ করা হচ্ছে…',
  'Publish offer': 'প্রস্তাব প্রকাশ করুন',
  'Buyer & crop': 'ক্রেতা ও ফসল',
  'Buyer / business name': 'ক্রেতা / প্রতিষ্ঠানের নাম',
  'Business name': 'প্রতিষ্ঠানের নাম',
  'Buyer type': 'ক্রেতার ধরন',
  'Wholesaler / aratdar': 'পাইকার / আড়তদার',
  'Supershop sourcing team': 'সুপারশপের সংগ্রহ দল',
  'Restaurant supplier': 'রেস্তোরাঁর সরবরাহকারী',
  'Food processor': 'খাদ্য প্রক্রিয়াজাতকারী',
  'Cooperative': 'সমবায়',
  'Required grade': 'প্রয়োজনীয় মান',
  'Price (Tk/kg)': 'দাম (টাকা/কেজি)',
  'Quantity, collection & payment': 'পরিমাণ, সংগ্রহ ও মূল্য পরিশোধ',
  'Minimum quantity (kg)': 'সর্বনিম্ন পরিমাণ (কেজি)',
  'Maximum quantity (kg)': 'সর্বোচ্চ পরিমাণ (কেজি)',
  'Distance (km)': 'দূরত্ব (কিমি)',
  'Collection / delivery location': 'সংগ্রহ / সরবরাহের স্থান',
  'Transport responsibility': 'পরিবহনের দায়িত্ব',
  'Buyer arranges': 'ক্রেতা ব্যবস্থা করবেন',
  'Farmer arranges': 'কৃষক ব্যবস্থা করবেন',
  'Offer valid until': 'প্রস্তাবের মেয়াদ',
  'Payment method': 'মূল্য পরিশোধের পদ্ধতি',
  'Bank transfer': 'ব্যাংক ট্রান্সফার',
  'Payment timeline': 'মূল্য পরিশোধের সময়',
  'Within 24 hours of collection': 'পণ্য সংগ্রহের ২৪ ঘণ্টার মধ্যে',
  'Quality conditions & possible deductions': 'গুণমানের শর্ত ও সম্ভাব্য কর্তন',
  'State final weight, damage limits, packaging or other conditions': 'চূড়ান্ত ওজন, ক্ষতির সীমা, প্যাকেজিং বা অন্যান্য শর্ত লিখুন',
  'Buyer’s grade reference photo': 'ক্রেতার মানের রেফারেন্স ছবি',
  'Choose a JPEG, PNG or WebP image up to 512 KB. It stays in this browser.': '৫১২ কেবির মধ্যে JPEG, PNG বা WebP ছবি বেছে নিন। এটি এই ব্রাউজারেই থাকবে।',
  'Image must be JPEG, PNG or WebP and no larger than 512 KB.': 'ছবিটি JPEG, PNG বা WebP হতে হবে এবং ৫১২ কেবির বেশি হওয়া যাবে না।',
  'Could not read the selected image. Please choose another file.': 'নির্বাচিত ছবিটি পড়া যায়নি। অন্য ছবি বেছে নিন।',
  'Remove photo': 'ছবি সরান',
  'Deduction rule (optional)': 'কর্তনের নিয়ম (ঐচ্ছিক)',
  'e.g. Over 5% damaged → Tk 2/kg less': 'উদাহরণ: ৫% এর বেশি ক্ষতি হলে প্রতি কেজিতে ২ টাকা কম',
  'Reference photo preview': 'রেফারেন্স ছবির পূর্বরূপ',
  'Reference photo; inspect the actual lot together before agreeing.': 'রেফারেন্স ছবি; সম্মতির আগে আসল পণ্য একসঙ্গে পরীক্ষা করুন।',
  'Buyer offer published as unverified': 'ক্রেতার প্রস্তাব যাচাই না করা হিসেবে প্রকাশিত হয়েছে',
  'Make an offer to this farmer': 'এই কৃষককে প্রস্তাব দিন',
  'This offer is saved in this browser and will not be sent to another user.': 'এই প্রস্তাব এই ব্রাউজারেই সংরক্ষিত হবে, অন্য ব্যবহারকারীর কাছে পাঠানো হবে না।',
  'Offer saved locally; it was not sent to another user.': 'প্রস্তাবটি এই ব্রাউজারে সংরক্ষিত হয়েছে; অন্য ব্যবহারকারীর কাছে পাঠানো হয়নি।',
  'Save offer': 'প্রস্তাব সংরক্ষণ করুন',
  'Negotiate offer terms': 'প্রস্তাবের শর্ত নিয়ে আলোচনা করুন',
  'Current offer': 'বর্তমান প্রস্তাব',
  'Your proposal': 'আপনার প্রস্তাব',
  'Proposed price (Tk/kg)': 'প্রস্তাবিত দাম (টাকা/কেজি)',
  'Message to buyer': 'ক্রেতাকে বার্তা',
  'You can also clarify collection, quality or payment timing.': 'সংগ্রহ, গুণমান বা মূল্য পরিশোধের সময় সম্পর্কেও পরিষ্কার করে লিখতে পারেন।',
  'e.g. I can supply 500 kg grade A if collection is before noon.': 'উদাহরণ: দুপুরের আগে সংগ্রহ করলে আমি এ মানের ৫০০ কেজি দিতে পারি।',
  'Sending…': 'পাঠানো হচ্ছে…',
  'Record counter-offer': 'পাল্টা প্রস্তাব নথিভুক্ত করুন',
  'Recording a negotiation does not mean the buyer has accepted your proposal.': 'আলোচনা নথিভুক্ত হলেও ক্রেতা আপনার প্রস্তাব গ্রহণ করেছেন—এমন নয়।',
  'Counter-offer recorded for the buyer': 'ক্রেতার জন্য পাল্টা প্রস্তাব নথিভুক্ত হয়েছে',
  'Review terms before accepting': 'গ্রহণ করার আগে শর্তগুলো পর্যালোচনা করুন',
  'Your confirmation creates an agreed sale record—not proof of a completed sale or payment.': 'আপনার সম্মতিতে একটি সম্মত বিক্রির রেকর্ড তৈরি হবে—এটি বিক্রি সম্পন্ন হওয়া বা মূল্য পরিশোধের প্রমাণ নয়।',
  'Go back': 'ফিরে যান',
  'Confirming…': 'নিশ্চিত করা হচ্ছে…',
  'Accept offer & create record': 'প্রস্তাব গ্রহণ করে রেকর্ড তৈরি করুন',
  'Buyer-submitted; identity not independently verified': 'ক্রেতার দেওয়া তথ্য; পরিচয় স্বাধীনভাবে যাচাই করা হয়নি',
  'Unverified buyer submission': 'যাচাই না করা ক্রেতার জমা',
  'Agreed quantity (kg)': 'সম্মত পরিমাণ (কেজি)',
  'Agreed price (Tk/kg)': 'সম্মত দাম (টাকা/কেজি)',
  'Total estimated selling costs (Tk)': 'বিক্রির আনুমানিক মোট খরচ (টাকা)',
  'Estimated sale value': 'বিক্রির আনুমানিক মূল্য',
  'Estimated costs': 'আনুমানিক খরচ',
  'Estimated net': 'আনুমানিক নিট আয়',
  'Quality': 'গুণমান',
  'Collection & transport': 'সংগ্রহ ও পরিবহন',
  'You arrange transport': 'আপনি পরিবহনের ব্যবস্থা করবেন',
  'Payment': 'মূল্য পরিশোধ',
  'Conditions': 'শর্তাবলি',
  'I have reviewed the quantity, price, quality, collection and payment terms.': 'আমি পরিমাণ, দাম, গুণমান, সংগ্রহ ও মূল্য পরিশোধের শর্ত পর্যালোচনা করেছি।',
  'I understand final weight, grade, deductions and payment still need to be confirmed and recorded.': 'আমি বুঝি যে চূড়ান্ত ওজন, মান, কর্তন ও মূল্য পরিশোধ এখনো নিশ্চিত করে নথিভুক্ত করতে হবে।',
  'Please confirm that you reviewed the terms.': 'শর্তগুলো পর্যালোচনা করেছেন—অনুগ্রহ করে তা নিশ্চিত করুন।',
  'Offer accepted and an agreed sale record created': 'প্রস্তাব গৃহীত হয়েছে এবং সম্মত বিক্রির রেকর্ড তৈরি হয়েছে',
  'Create a selling group': 'বিক্রয়কারী দল তৈরি করুন',
  'Start with a target lot. Each farmer controls and confirms their own contribution.': 'একটি লক্ষ্য পরিমাণ দিয়ে শুরু করুন। প্রত্যেক কৃষক নিজের অবদান নিয়ন্ত্রণ ও নিশ্চিত করবেন।',
  'Create group': 'দল তৈরি করুন',
  'Group name': 'দলের নাম',
  'e.g. Narendrapur Tomato Group': 'উদাহরণ: নরেন্দ্রপুর টমেটো দল',
  'Target combined quantity (kg)': 'সম্মিলিত লক্ষ্যমাত্রা (কেজি)',
  'Collection date': 'সংগ্রহের তারিখ',
  'Area / location': 'এলাকা / অবস্থান',
  'Proposed price allocation (Tk/kg)': 'প্রস্তাবিত দাম বণ্টন (টাকা/কেজি)',
  'Proposed allocation:': 'প্রস্তাবিত বণ্টন:',
  'A proposal for members to review, not an agreed sale': 'সদস্যদের পর্যালোচনার প্রস্তাব, সম্মত বিক্রি নয়',
  'Estimated shared costs (Tk)': 'আনুমানিক যৌথ খরচ (টাকা)',
  'Transport or handling to allocate by quantity': 'পরিমাণ অনুযায়ী ভাগ করা পরিবহন বা ব্যবস্থাপনা খরচ',
  'Purpose & notes': 'উদ্দেশ্য ও নোট',
  'What are you coordinating? No sale is agreed yet.': 'আপনারা কী সমন্বয় করছেন? এখনো কোনো বিক্রি সম্মত হয়নি।',
  'Creating a group does not commit your produce or accept a buyer offer.': 'দল তৈরি করলে আপনার পণ্য দেওয়ার অঙ্গীকার হয় না বা ক্রেতার প্রস্তাব গৃহীত হয় না।',
  'Group created. Invite farmers to add their own contributions.': 'দল তৈরি হয়েছে। কৃষকদের আমন্ত্রণ জানিয়ে তাঁদের অবদান যোগ করান।',
  'Update your contribution': 'আপনার অবদান হালনাগাদ করুন',
  'Join this selling group': 'এই বিক্রয়কারী দলে যোগ দিন',
  'Save my contribution': 'আমার অবদান সংরক্ষণ করুন',
  'This is not acceptance of a sale': 'এটি বিক্রি গ্রহণ করা নয়',
  'Saving your quantity adds a pledge. You will still need to review and accept the terms for your own share.': 'আপনার পরিমাণ সংরক্ষণ করলে একটি অঙ্গীকার যোগ হবে। নিজের অংশের শর্ত আপনাকে আলাদাভাবে পর্যালোচনা ও গ্রহণ করতে হবে।',
  'Your quantity (kg)': 'আপনার পরিমাণ (কেজি)',
  'Your grade': 'আপনার পণ্যের মান',
  'Your individual share': 'আপনার ব্যক্তিগত অংশ',
  'Your price allocation, costs and payment will be recorded separately.': 'আপনার দাম বণ্টন, খরচ ও মূল্য পরিশোধ আলাদাভাবে নথিভুক্ত হবে।',
  'Contribution saved. Review and accept the group terms separately.': 'অবদান সংরক্ষিত হয়েছে। দলের শর্ত আলাদাভাবে পর্যালোচনা ও গ্রহণ করুন।',
  'Estimate & request transport': 'পরিবহনের খরচ হিসাব ও অনুরোধ করুন',
  'The fare is an estimate until the provider confirms the route and booking.': 'পরিবহনকারী পথ ও বুকিং নিশ্চিত না করা পর্যন্ত ভাড়াটি আনুমানিক।',
  'Create transport request': 'পরিবহনের অনুরোধ তৈরি করুন',
  'Transport provider': 'পরিবহনকারী',
  'Crop listing': 'ফসলের তালিকা',
  'Pickup point': 'পণ্য তোলার স্থান',
  'Destination': 'গন্তব্য',
  'Time window': 'সময়সীমা',
  'Load quantity (kg)': 'পণ্যের পরিমাণ (কেজি)',
  'Estimated route distance (km)': 'পথের আনুমানিক দূরত্ব (কিমি)',
  'Load exceeds vehicle capacity': 'পণ্যের পরিমাণ গাড়ির ধারণক্ষমতার বেশি',
  'Choose a larger vehicle or reduce the load. This request cannot be sent.': 'বড় গাড়ি বেছে নিন অথবা পণ্যের পরিমাণ কমান। এই অনুরোধ পাঠানো যাবে না।',
  'Base fare': 'মূল ভাড়া',
  'Estimated total': 'আনুমানিক মোট',
  'Additional charges, waiting time, road conditions and final route must be confirmed.': 'অতিরিক্ত খরচ, অপেক্ষার সময়, রাস্তার অবস্থা ও চূড়ান্ত পথ নিশ্চিত করতে হবে।',
  'Transport request created. Review and confirm your request next.': 'পরিবহনের অনুরোধ তৈরি হয়েছে। এরপর অনুরোধটি পর্যালোচনা করে নিশ্চিত করুন।',
  'Extract fields from receipt text': 'রসিদের লেখা থেকে তথ্য বের করুন',
  'Paste Bangla or English receipt/offer text. Image text recognition is not available here.': 'বাংলা বা ইংরেজি রসিদ/প্রস্তাবের লেখা পেস্ট করুন। এখানে ছবি থেকে লেখা শনাক্ত করা যায় না।',
  'Extracting…': 'তথ্য বের করা হচ্ছে…',
  'Extract & review fields': 'তথ্য বের করে পর্যালোচনা করুন',
  'Nothing is saved automatically': 'কিছুই স্বয়ংক্রিয়ভাবে সংরক্ষিত হয় না',
  'Receipt or offer text': 'রসিদ বা প্রস্তাবের লেখা',
  'Example:\nBuyer: FreshMart Sourcing\nCrop: Tomato\nWeight: 500 kg\nRate: Tk 28/kg\nTotal: Tk 14000\nDate: 2026-12-02': 'উদাহরণ:\nক্রেতা: ফ্রেশমার্ট সোর্সিং\nফসল: টমেটো\nওজন: ৫০০ কেজি\nদর: ২৮ টাকা/কেজি\nমোট: ১৪,০০০ টাকা\nতারিখ: ২০২৬-১২-০২',
  'Tip for better results': 'আরও ভালো ফলের জন্য পরামর্শ',
  'Use labels such as Buyer, Crop, Weight, Rate, Total and Date. Bangla labels and Bangla digits are supported for common fields.': 'ক্রেতা, ফসল, ওজন, দর, মোট ও তারিখের মতো পরিচিতি ব্যবহার করুন। সাধারণ তথ্যের ক্ষেত্রে বাংলা পরিচিতি ও বাংলা অঙ্কও সমর্থিত।',
  'Record an agreed or completed sale': 'সম্মত বা সম্পন্ন বিক্রি নথিভুক্ত করুন',
  'Review all fields against the agreed terms and transaction evidence.': 'সম্মত শর্ত ও লেনদেনের প্রমাণের সঙ্গে সব তথ্য মিলিয়ে দেখুন।',
  'Review & save record': 'পর্যালোচনা করে রেকর্ড সংরক্ষণ করুন',
  'Buyer name': 'ক্রেতার নাম',
  'Buyer contact': 'ক্রেতার যোগাযোগ',
  'Sale date': 'বিক্রির তারিখ',
  'Final quantity (kg)': 'চূড়ান্ত পরিমাণ (কেজি)',
  'Value & payment': 'মূল্য ও পরিশোধ',
  'Selling costs (Tk)': 'বিক্রির খরচ (টাকা)',
  'Amount received (Tk)': 'প্রাপ্ত অর্থ (টাকা)',
  'Cash': 'নগদ',
  'Mobile money': 'মোবাইল ব্যাংকিং',
  'Not recorded': 'নথিভুক্ত নয়',
  'Evidence / reference': 'প্রমাণ / রেফারেন্স',
  'Calculated sale value': 'হিসাব করা বিক্রয়মূল্য',
  'Estimated net after recorded costs:': 'নথিভুক্ত খরচ বাদে আনুমানিক নিট আয়:',
  'Notes': 'নোট',
  'Final deductions, payment agreement or other details': 'চূড়ান্ত কর্তন, মূল্য পরিশোধের সমঝোতা বা অন্যান্য বিবরণ',
  'Sale record saved after your review': 'আপনার পর্যালোচনার পর বিক্রির রেকর্ড সংরক্ষিত হয়েছে',
  'Record a payment': 'মূল্য পরিশোধ নথিভুক্ত করুন',
  'Sale value': 'বিক্রয়মূল্য',
  'Already received': 'ইতিমধ্যে প্রাপ্ত',
  'Outstanding': 'বকেয়া',
  'Payment received now (Tk)': 'এখন প্রাপ্ত মূল্য (টাকা)',
  'Save payment': 'পরিশোধ সংরক্ষণ করুন',
  'The amount is capped at the outstanding sale value. Record only money you have actually received.': 'পরিমাণটি বকেয়া বিক্রয়মূল্যের বেশি হতে পারবে না। কেবল বাস্তবে পাওয়া অর্থই নথিভুক্ত করুন।',
  'Payment recorded against the sale': 'বিক্রির বিপরীতে মূল্য পরিশোধ নথিভুক্ত হয়েছে',
  'Offer not found.': 'প্রস্তাবটি পাওয়া যায়নি।',
  'Enter a valid proposed price.': 'একটি সঠিক প্রস্তাবিত দাম লিখুন।',
  'Group not found.': 'দলটি পাওয়া যায়নি।',
  'Enter your contribution quantity.': 'আপনার অবদানের পরিমাণ লিখুন।',
  'Your membership was not found.': 'আপনার সদস্যপদ পাওয়া যায়নি।',
  'Transport provider not found.': 'পরিবহনকারীকে পাওয়া যায়নি।',
  'Load exceeds vehicle capacity.': 'পণ্যের পরিমাণ গাড়ির ধারণক্ষমতার বেশি।',
  'This action is not supported.': 'এই কাজটি সমর্থিত নয়।',
  'Transport request not found.': 'পরিবহনের অনুরোধটি পাওয়া যায়নি।',
  'Farmer confirmation is required.': 'কৃষকের নিশ্চিতকরণ প্রয়োজন।',
  'Paste receipt or offer text to extract fields.': 'তথ্য বের করতে রসিদ বা প্রস্তাবের লেখা পেস্ট করুন।',
  'Crop, a positive quantity and availability date are required.': 'ফসল, শূন্যের বেশি পরিমাণ এবং প্রাপ্যতার তারিখ দিতে হবে।',
  'Group name, crop and target quantity are required.': 'দলের নাম, ফসল ও লক্ষ্যমাত্রার পরিমাণ দিতে হবে।',
  'Listing not found.': 'তালিকাটি পাওয়া যায়নি।',
  'Maximum quantity must be at least the minimum quantity.': 'সর্বোচ্চ পরিমাণ সর্বনিম্ন পরিমাণের সমান বা বেশি হতে হবে।',
  'The offer crop must match the selected listing.': 'প্রস্তাবের ফসল নির্বাচিত তালিকার ফসলের সঙ্গে মিলতে হবে।',
  'Offer quantity cannot exceed the selected listing quantity.': 'প্রস্তাবের পরিমাণ নির্বাচিত তালিকার পরিমাণের বেশি হতে পারবে না।',
  'Sale not found.': 'বিক্রির রেকর্ডটি পাওয়া যায়নি।',
  'Enter a positive payment amount.': 'শূন্যের বেশি পরিশোধের পরিমাণ লিখুন।',
  'Review every field against the original document. Nothing has been saved as an authoritative sales record.': 'প্রতিটি তথ্য মূল নথির সঙ্গে মিলিয়ে দেখুন। কোনো তথ্যই চূড়ান্ত বিক্রির রেকর্ড হিসেবে সংরক্ষিত হয়নি।',
  'Text extraction reviewed by farmer': 'কৃষকের পর্যালোচনা করা টেক্সট থেকে তথ্য',
  'Manual entry reviewed by farmer': 'কৃষকের পর্যালোচনা করা হাতে লেখা তথ্য',
  'Extraction confidence:': 'তথ্য শনাক্তের নির্ভরযোগ্যতা:',
  'very-low': 'খুব কম',
  'medium': 'মাঝারি',
  'low': 'কম',
  'Check blank or uncertain fields carefully.': 'ফাঁকা বা অনিশ্চিত তথ্য সতর্কভাবে যাচাই করুন।',
  'Extracted using': 'তথ্য বের করার পদ্ধতি:',
  'Original text:': 'মূল লেখা:',
  'Reference result; no OCR or AI used': 'রেফারেন্স ফল; OCR বা এআই ব্যবহার করা হয়নি',
  'Crop, market and a positive price are required.': 'ফসল, বাজার ও শূন্যের বেশি দাম দিতে হবে।',
  'Buyer, crop, price and minimum quantity are required.': 'ক্রেতা, ফসল, দাম ও সর্বনিম্ন পরিমাণ দিতে হবে।',
  'Buyer, crop, quantity and price are required.': 'ক্রেতা, ফসল, পরিমাণ ও দাম দিতে হবে।',
  'Explicit farmer confirmation is required.': 'কৃষকের স্পষ্ট সম্মতি প্রয়োজন।',
  'A matching crop listing is required.': 'মিল থাকা ফসলের তালিকা প্রয়োজন।',
  'This offer action is not supported.': 'প্রস্তাবের এই কাজটি সমর্থিত নয়।',
  'This group action is not supported.': 'দলের এই কাজটি সমর্থিত নয়।',
  'This form is not supported.': 'এই ফর্মটি সমর্থিত নয়।'
};

const localizedProps = new Set(['title', 'subtitle', 'label', 'hint', 'placeholder', 'aria-label', 'alt']);

function translateText(value, language) {
  if (language !== 'bn' || typeof value !== 'string') return value;
  const localizedMessage = localizeMessage(language, value);
  if (localizedMessage !== value) return localizedMessage;
  if (bnCopy[value]) return bnCopy[value];
  let translated = value;
  for (const [english, bangla] of Object.entries(bnCopy).sort(([a], [b]) => b.length - a.length)) {
    if (english.length > 4) translated = translated.replaceAll(english, bangla);
  }
  translated = translated
    .replace(' · Current offer ', ' · বর্তমান প্রস্তাব ')
    .replace(/ target$/, ' লক্ষ্যমাত্রা')
    .replace(' offered', ' প্রস্তাবিত')
    .replace(' variety', ' জাত')
    .replace('Grade ', 'মান ')
    .replace('Expected net after recorded costs:', 'নথিভুক্ত খরচ বাদে আনুমানিক নিট আয়:')
    .replace('Vehicle capacity:', 'গাড়ির ধারণক্ষমতা:')
    .replace('Extraction confidence:', 'তথ্য শনাক্তের নির্ভরযোগ্যতা:')
    .replace('Extracted using ', 'তথ্য বের করার পদ্ধতি: ')
    .replace('. Original text:', '. মূল লেখা:');
  return translated;
}

function localizeTree(node, language) {
  if (typeof node === 'string') return translateText(node, language);
  if (Array.isArray(node)) return node.map((child, index) => {
    const localized = localizeTree(child, language);
    return isValidElement(localized) && localized.key == null ? cloneElement(localized, { key: index }) : localized;
  });
  if (!node || typeof node !== 'object') return node;
  if (!isValidElement(node)) {
    return Object.fromEntries(Object.entries(node).map(([key, value]) => {
      if (localizedProps.has(key) && typeof value === 'string') return [key, translateText(value, language)];
      if (key === 'children' || key === 'footer') return [key, localizeTree(value, language)];
      return [key, value];
    }));
  }
  const props = {};
  Object.entries(node.props).forEach(([key, value]) => {
    if (key === 'children' || key === 'footer') props[key] = localizeTree(value, language);
    else if (localizedProps.has(key) && typeof value === 'string') props[key] = translateText(value, language);
    else props[key] = value;
  });
  return cloneElement(node, props);
}

function Modal(props) {
  const { language } = useApp();
  return <BaseModal {...localizeTree(props, language)} />;
}

function useModalApp() {
  const app = useApp();
  return {
    ...app,
    toast: (message, tone) => app.toast(localizeMessage(app.language, translateText(message, app.language)), tone)
  };
}

export default function ModalManager() {
  const { modal, setModal } = useApp();
  if (!modal) return null;
  const close = () => setModal(null);
  const key = `${modal.type}-${modal.listing?.id || modal.offer?.id || modal.group?.id || modal.sale?.id || 'new'}`;
  const Component = {
    listing: ListingModal, price: PriceModal, offer: OfferModal, negotiate: NegotiateModal,
    accept: AcceptModal, group: GroupModal, 'join-group': JoinGroupModal, transport: TransportModal,
    sale: SaleModal, extract: ExtractModal, payment: PaymentModal
  }[modal.type];
  return Component ? <Component key={key} modal={modal} close={close} /> : null;
}

function ListingModal({ modal, close }) {
  const { data, refresh, toast } = useModalApp();
  const editing = modal.listing;
  const [form, setForm] = useState(() => ({ crop: '', variety: '', grade: 'A', quantityKg: '', location: data.farmer.location, availableDate: dayOffset(10), status: 'upcoming', condition: 'Good', notes: '', ...(editing || modal.initialValues || {}) }));
  const [saving, setSaving] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState(Boolean(modal.initialValues));
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const useDemoTranscript = () => {
    setForm((current) => ({
      ...current,
      crop: 'Tomato',
      variety: 'Hybrid',
      quantityKg: 500,
      availableDate: dayOffset(10),
      status: 'upcoming'
    }));
    setVoiceTranscript(true);
  };
  const submit = async () => {
    setSaving(true);
    try {
      if (editing) await api.updateListing(editing.id, form); else await api.create('listings', form);
      await refresh(); toast(editing ? 'Crop listing updated' : 'Crop listing created', 'success'); close();
    } catch (error) { toast(error.message, 'error'); } finally { setSaving(false); }
  };
  return <Modal open onClose={close} title={editing ? 'Update crop listing' : 'Add a crop listing'} subtitle="Share only what buyers need to assess your lot." footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button onClick={submit} disabled={saving}>{saving ? 'Saving…' : voiceTranscript ? 'Confirm and create listing' : editing ? 'Save changes' : 'Create listing'}</Button></>}>
    {!editing && <div className="voice-listing-sample">{modal.initialValues ? <><p>Assistant understood: {modal.transcript}</p><Notice tone="info">Review each field. Nothing is saved until you confirm below.</Notice></> : <Button variant="secondary" icon={Mic} onClick={useDemoTranscript}>Load sample transcript</Button>}{voiceTranscript && !modal.initialValues && <><p>Sample transcript: পাঁচশো কেজি টমেটো, দশ দিন পরে</p><Notice tone="info">Farmer review required. Nothing is saved until you confirm below.</Notice></>}</div>}
    <div className="form-grid"><Field label="Crop" required><Input value={form.crop} onChange={(e) => set('crop', e.target.value)} placeholder="e.g. Tomato" autoFocus /></Field><Field label="Variety"><Input value={form.variety} onChange={(e) => set('variety', e.target.value)} placeholder="e.g. Hybrid" /></Field><Field label="Grade"><Select value={form.grade} onChange={(e) => set('grade', e.target.value)}><option>A</option><option>B</option><option>Standard</option><option>Mixed</option></Select></Field><Field label="Estimated quantity (kg)" required><Input type="number" min="1" value={form.quantityKg} onChange={(e) => set('quantityKg', e.target.value)} placeholder="500" /></Field><Field label="Location" required><Input value={form.location} onChange={(e) => set('location', e.target.value)} /></Field><Field label="Expected availability" required><Input type="date" value={form.availableDate} onChange={(e) => set('availableDate', e.target.value)} /></Field><Field label="Listing status"><Select value={form.status} onChange={(e) => set('status', e.target.value)}><option value="planned">Planned</option><option value="upcoming">Upcoming harvest</option><option value="available">Available now</option></Select></Field><Field label="Crop condition"><Select value={form.condition} onChange={(e) => set('condition', e.target.value)}><option>Good</option><option>Fair</option><option>Needs inspection</option></Select></Field><Field label="Notes for buyers" hint="Collection constraints, crates or quality details"><Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Add useful, accurate details" /></Field></div>
    <Notice tone="info">Your estimated quantity and date can be updated. Buyer interest is not guaranteed.</Notice>
  </Modal>;
}

function PriceModal({ modal, close }) {
  const { data, refresh, toast } = useModalApp();
  const [form, setForm] = useState({ crop: 'Tomato', variety: 'Hybrid', grade: 'A', market: '', location: data.farmer.location, price: '', unit: 'kg', priceType: 'farm-gate', source: '' });
  const [saving, setSaving] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async () => { setSaving(true); try { await api.create('prices', form); await refresh(); toast('Price submitted for review', 'success'); close(); } catch (error) { toast(error.message, 'error'); } finally { setSaving(false); } };
  return <Modal open onClose={close} title="Submit a market price" subtitle="The submission will be marked “Submitted for review”. Anomaly analysis is not performed." footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button onClick={submit} disabled={saving}>{saving ? 'Saving…' : 'Submit price'}</Button></>}>
    <div className="form-grid"><Field label="Crop" required><Input value={form.crop} onChange={(e) => set('crop', e.target.value)} /></Field><Field label="Variety"><Input value={form.variety} onChange={(e) => set('variety', e.target.value)} /></Field><Field label="Grade"><Input value={form.grade} onChange={(e) => set('grade', e.target.value)} /></Field><Field label="Price type" required><Select value={form.priceType} onChange={(e) => set('priceType', e.target.value)}><option value="farm-gate">Farm-gate</option><option value="wholesale">Wholesale</option><option value="retail">Retail</option></Select></Field><Field label="Price (Tk)" required><Input type="number" min="1" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="25" /></Field><Field label="Unit" required><Select value={form.unit} onChange={(e) => set('unit', e.target.value)}><option value="kg">per kg</option><option value="maund">per maund (40 kg)</option></Select></Field><Field label="Market" required><Input value={form.market} onChange={(e) => set('market', e.target.value)} placeholder="e.g. Jashore local market" /></Field><Field label="Location"><Input value={form.location} onChange={(e) => set('location', e.target.value)} /></Field><Field label="Source name" required hint="Who observed or published this price?"><Input value={form.source} onChange={(e) => set('source', e.target.value)} placeholder="e.g. Market committee notice" /></Field></div>
    <Notice tone="info" title="Human review, no automatic rejection">New prices are marked as submitted for review; no anomaly score is calculated.</Notice>
  </Modal>;
}

function OfferModal({ modal, close }) {
  const { data, refresh, toast, language } = useModalApp();
  const listing = modal.listing;
  const feeRate = /potato|sweet pumpkin|pumpkin/i.test(listing?.crop || '') ? 1 : /chilli|specialty/i.test(listing?.crop || '') ? 2 : 1.5;
  const [form, setForm] = useState(() => ({
    buyerName: listing && data.role === 'buyer' ? data.farmer.name : '',
    buyerType: 'Wholesaler / aratdar', crop: listing?.crop || 'Tomato',
    variety: listing?.variety || 'Any', grade: listing?.grade || 'A',
    minQuantityKg: listing ? Math.min(100, listing.quantityKg) : 400,
    maxQuantityKg: listing?.quantityKg || 1000, pricePerKg: '',
    collectionLocation: listing?.location || '', transportBy: 'buyer', distanceKm: 10,
    paymentMethod: 'Bank transfer', paymentTimeline: 'Within 24 hours of collection',
    validUntil: dayOffset(5), conditions: '', deductionRule: '', gradePhotoUrl: ''
  }));
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState('');
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const readGradePhoto = (event) => {
    const file = event.target.files?.[0];
    setImageError('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 512 * 1024) {
      setImageError('Image must be JPEG, PNG or WebP and no larger than 512 KB.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setImageError('Could not read the selected image. Please choose another file.');
        return;
      }
      set('gradePhotoUrl', reader.result);
    };
    reader.onerror = () => setImageError('Could not read the selected image. Please choose another file.');
    try {
      reader.readAsDataURL(file);
    } catch {
      setImageError('Could not read the selected image. Please choose another file.');
    }
  };
  const directOffer = Boolean(listing);
  const submit = async () => { setSaving(true); try { await api.create('offers', { ...form, sellerListingId: listing?.id }); await refresh(); toast(directOffer ? 'Offer saved locally; it was not sent to another user.' : 'Buyer offer published as unverified', 'success'); close(); } catch (error) { toast(error.message, 'error'); } finally { setSaving(false); } };
  return <Modal open onClose={close} title={directOffer ? 'Make an offer to this farmer' : 'Publish a buyer offer'} subtitle={directOffer ? 'This offer is saved in this browser and will not be sent to another user.' : 'New offers are labelled unverified.'} size="lg" footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button onClick={submit} disabled={saving}>{saving ? 'Saving…' : directOffer ? 'Save offer' : 'Publish offer'}</Button></>}>
    {directOffer && <Notice key="service-fee" title={language === 'bn' ? 'সম্পন্ন বিক্রিতে সার্ভিস ফি' : 'Completed-sale service fee'}>{language === 'bn' ? `${listing.crop} ফসলে ${feeRate.toLocaleString('bn-BD')}%। বিক্রি সম্পন্ন না হলে কোনো ফি নেই।` : `${listing.crop}: ${feeRate}% on a completed sale. No sale, no fee.`}</Notice>}
    <div className="form-section" key="buyer-and-crop"><h3>Buyer & crop</h3><div className="form-grid three"><Field label="Buyer / business name" required><Input value={form.buyerName} onChange={(e) => set('buyerName', e.target.value)} placeholder="Business name" /></Field><Field label="Buyer type"><Select value={form.buyerType} onChange={(e) => set('buyerType', e.target.value)}><option key="wholesaler">Wholesaler / aratdar</option><option key="supershop">Supershop sourcing team</option><option key="restaurant">Restaurant supplier</option><option key="processor">Food processor</option><option key="cooperative">Cooperative</option></Select></Field><Field label="Crop" required><Input value={form.crop} readOnly={directOffer} onChange={(e) => set('crop', e.target.value)} /></Field><Field label="Variety"><Input value={form.variety} onChange={(e) => set('variety', e.target.value)} /></Field><Field label="Required grade"><Select value={form.grade} onChange={(e) => set('grade', e.target.value)}><option key="grade-a">A</option><option key="grade-b">B</option><option key="grade-standard">Standard</option></Select></Field><Field label="Price (Tk/kg)" required><Input type="number" min="1" value={form.pricePerKg} onChange={(e) => set('pricePerKg', e.target.value)} /></Field></div></div>
    <div className="form-section" key="quantity-terms"><h3>Quantity, collection & payment</h3><div className="form-grid three"><Field label="Minimum quantity (kg)" required><Input type="number" value={form.minQuantityKg} onChange={(e) => set('minQuantityKg', e.target.value)} /></Field><Field label="Maximum quantity (kg)"><Input type="number" value={form.maxQuantityKg} onChange={(e) => set('maxQuantityKg', e.target.value)} /></Field><Field label="Distance (km)"><Input type="number" value={form.distanceKm} onChange={(e) => set('distanceKm', e.target.value)} /></Field><Field label="Collection / delivery location"><Input value={form.collectionLocation} onChange={(e) => set('collectionLocation', e.target.value)} /></Field><Field label="Transport responsibility"><Select value={form.transportBy} onChange={(e) => set('transportBy', e.target.value)}><option key="buyer" value="buyer">Buyer arranges</option><option key="farmer" value="farmer">Farmer arranges</option></Select></Field><Field label="Offer valid until"><Input type="date" value={form.validUntil} onChange={(e) => set('validUntil', e.target.value)} /></Field><Field label="Payment method"><Input value={form.paymentMethod} onChange={(e) => set('paymentMethod', e.target.value)} /></Field><Field label="Payment timeline"><Input value={form.paymentTimeline} onChange={(e) => set('paymentTimeline', e.target.value)} /></Field></div><Field label="Quality conditions & possible deductions"><Textarea value={form.conditions} onChange={(e) => set('conditions', e.target.value)} placeholder="State final weight, damage limits, packaging or other conditions" /></Field><div className="form-grid"><Field label="Buyer’s grade reference photo" hint="Choose a JPEG, PNG or WebP image up to 512 KB. It stays in this browser."><Input type="file" accept="image/jpeg,image/png,image/webp" onChange={readGradePhoto} /></Field><Field label="Deduction rule (optional)"><Input value={form.deductionRule} onChange={(e) => set('deductionRule', e.target.value)} placeholder="e.g. Over 5% damaged → Tk 2/kg less" /></Field></div>{imageError && <p className="form-error" role="alert">{imageError}</p>}{form.gradePhotoUrl && <div className="grade-reference offer-grade-reference"><img src={form.gradePhotoUrl} alt="Reference photo preview" /><div><strong>Reference photo preview</strong><p>{form.deductionRule || form.conditions}</p><small>Reference photo; inspect the actual lot together before agreeing.</small><Button variant="ghost" size="sm" onClick={() => { set('gradePhotoUrl', ''); setImageError(''); }}>Remove photo</Button></div></div>}</div>
  </Modal>;
}

function NegotiateModal({ modal, close }) {
  const { refresh, toast } = useModalApp();
  const offer = modal.offer;
  const [price, setPrice] = useState(offer.negotiation?.proposedPrice || offer.pricePerKg);
  const [message, setMessage] = useState(offer.negotiation?.message || '');
  const [saving, setSaving] = useState(false);
  const submit = async () => { setSaving(true); try { await api.action('offer:negotiate', offer.id, { proposedPrice: price, message }); await refresh(); toast('Counter-offer recorded for the buyer', 'success'); close(); } catch (error) { toast(error.message, 'error'); } finally { setSaving(false); } };
  return <Modal open onClose={close} title="Negotiate offer terms" subtitle={`${offer.buyerName} · Current offer ${money(offer.pricePerKg)}/kg`} footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button onClick={submit} disabled={saving}>{saving ? 'Sending…' : 'Record counter-offer'}</Button></>}>
    <div className="negotiation-compare"><div><span>Current offer</span><strong>{money(offer.pricePerKg)}/kg</strong></div><b>→</b><div><span>Your proposal</span><strong>{money(price || 0)}/kg</strong></div></div>
    <Field label="Proposed price (Tk/kg)" required><Input type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} autoFocus /></Field>
    <Field label="Message to buyer" hint="You can also clarify collection, quality or payment timing."><Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="e.g. I can supply 500 kg grade A if collection is before noon." /></Field>
    <Notice tone="info">Recording a negotiation does not mean the buyer has accepted your proposal.</Notice>
  </Modal>;
}

function AcceptModal({ modal, close }) {
  const { refresh, toast, navigate } = useModalApp();
  const { offer, listing, costs: initialCosts = {}, calculation } = modal;
  const [quantity, setQuantity] = useState(listing.quantityKg);
  const [price, setPrice] = useState(offer.pricePerKg);
  const [costs, setCosts] = useState(Object.values(initialCosts).reduce((a, b) => a + Number(b || 0), 0));
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const saleValue = Number(quantity) * Number(price);
  const submit = async () => { if (!confirmed) return toast('Please confirm that you reviewed the terms.', 'error'); setSaving(true); try { await api.action('offer:accept', offer.id, { confirmed: true, listingId: listing.id, quantityKg: quantity, pricePerKg: price, costs }); await refresh(); toast('Offer accepted and an agreed sale record created', 'success'); close(); navigate('records'); } catch (error) { toast(error.message, 'error'); } finally { setSaving(false); } };
  return <Modal open onClose={close} title="Review terms before accepting" subtitle="Your confirmation creates an agreed sale record—not proof of a completed sale or payment." size="lg" footer={<><Button variant="secondary" onClick={close}>Go back</Button><Button icon={Handshake} onClick={submit} disabled={saving || !confirmed}>{saving ? 'Confirming…' : 'Accept offer & create record'}</Button></>}>
    <div className="accept-buyer"><span>{offer.buyerName.split(' ').map((word) => word[0]).slice(0,2).join('')}</span><div><strong>{offer.buyerName}</strong><small>{offer.buyerType} · {offer.verified ? 'Buyer-submitted; identity not independently verified' : 'Unverified buyer submission'}</small></div><Badge tone="green">{money(offer.pricePerKg)}/kg offered</Badge></div>
    <div className="form-grid"><Field label="Agreed quantity (kg)"><Input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></Field><Field label="Agreed price (Tk/kg)"><Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} /></Field><Field label="Total estimated selling costs (Tk)"><Input type="number" value={costs} onChange={(e) => setCosts(e.target.value)} /></Field></div>
    <div className="accept-calculation"><div><span>Estimated sale value</span><strong>{money(saleValue)}</strong></div><div><span>Estimated costs</span><strong>−{money(costs)}</strong></div><div><span>Estimated net</span><strong>{money(saleValue - Number(costs))}</strong></div></div>
    {offer.gradePhotoUrl && <div className="grade-reference"><img src={offer.gradePhotoUrl} alt="Illustrative buyer tomato grade reference" /><div><strong>Buyer’s grade reference</strong><p>{offer.deductionRule || offer.conditions}</p><small>Illustrative reference; inspect the actual lot together before agreeing.</small></div></div>}
    <div className="terms-review"><div><PackageCheck size={17} /><span><small>Quality</small><strong>Grade {offer.grade} · {offer.variety} variety</strong></span></div><div><Truck size={17} /><span><small>Collection & transport</small><strong>{offer.collectionLocation} · {offer.transportBy === 'buyer' ? 'Buyer arranges transport' : 'You arrange transport'}</strong></span></div><div><WalletCards size={17} /><span><small>Payment</small><strong>{offer.paymentMethod} · {offer.paymentTimeline}</strong></span></div><div><Info size={17} /><span><small>Conditions</small><strong>{offer.conditions}</strong></span></div></div>
    <label className="confirm-check"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} /><span><ShieldCheck size={19} /></span><div><strong>I have reviewed the quantity, price, quality, collection and payment terms.</strong><small>I understand final weight, grade, deductions and payment still need to be confirmed and recorded.</small></div></label>
  </Modal>;
}

function GroupModal({ close }) {
  const { data, refresh, toast } = useModalApp();
  const [form, setForm] = useState({ name: '', crop: 'Tomato', targetKg: 1000, location: data.farmer.location, collectionDate: dayOffset(10), proposedPricePerKg: '', estimatedSharedCost: '', note: '' });
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async () => { try { await api.create('groups', form); await refresh(); toast('Group created. Invite farmers to add their own contributions.', 'success'); close(); } catch (error) { toast(error.message, 'error'); } };
  return <Modal open onClose={close} title="Create a selling group" subtitle="Start with a target lot. Each farmer controls and confirms their own contribution." footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button onClick={submit}>Create group</Button></>}><div className="form-grid"><Field label="Group name" required><Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Narendrapur Tomato Group" /></Field><Field label="Crop" required><Input value={form.crop} onChange={(e) => set('crop', e.target.value)} /></Field><Field label="Target combined quantity (kg)" required><Input type="number" value={form.targetKg} onChange={(e) => set('targetKg', e.target.value)} /></Field><Field label="Collection date"><Input type="date" value={form.collectionDate} onChange={(e) => set('collectionDate', e.target.value)} /></Field><Field label="Area / location"><Input value={form.location} onChange={(e) => set('location', e.target.value)} /></Field><Field label="Proposed price allocation (Tk/kg)" hint="A proposal for members to review, not an agreed sale"><Input type="number" min="0" value={form.proposedPricePerKg} onChange={(e) => set('proposedPricePerKg', e.target.value)} placeholder="27" /></Field><Field label="Estimated shared costs (Tk)" hint="Transport or handling to allocate by quantity"><Input type="number" min="0" value={form.estimatedSharedCost} onChange={(e) => set('estimatedSharedCost', e.target.value)} placeholder="900" /></Field></div><Field label="Purpose & notes"><Textarea value={form.note} onChange={(e) => set('note', e.target.value)} placeholder="What are you coordinating? No sale is agreed yet." /></Field><Notice tone="info">Creating a group does not commit your produce or accept a buyer offer.</Notice></Modal>;
}

function JoinGroupModal({ modal, close }) {
  const { refresh, toast } = useModalApp();
  const group = modal.group;
  const existing = group.members.find((member) => member.isYou);
  const [quantity, setQuantity] = useState(existing?.quantityKg || 500);
  const [grade, setGrade] = useState(existing?.grade || 'A');
  const submit = async () => { try { await api.action('group:join', group.id, { quantityKg: quantity, grade }); await refresh(); toast('Contribution saved. Review and accept the group terms separately.', 'success'); close(); } catch (error) { toast(error.message, 'error'); } };
  return <Modal open onClose={close} title={existing ? 'Update your contribution' : 'Join this selling group'} subtitle={`${group.name} · ${kg(group.targetKg)} target`} footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button icon={Check} onClick={submit}>Save my contribution</Button></>}><Notice tone="warning" title="This is not acceptance of a sale">Saving your quantity adds a pledge. You will still need to review and accept the terms for your own share.</Notice><div className="form-grid"><Field label="Your quantity (kg)" required><Input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></Field><Field label="Your grade"><Select value={grade} onChange={(e) => setGrade(e.target.value)}><option>A</option><option>B</option><option>Standard</option><option>Mixed</option></Select></Field></div><div className="contribution-summary"><span>Your individual share</span><strong>{kg(quantity)}</strong><small>{group.proposedPricePerKg ? `Proposed allocation: ${money(group.proposedPricePerKg)}/kg. ` : ''}Your price allocation, costs and payment will be recorded separately.</small></div></Modal>;
}

function TransportModal({ modal, close }) {
  const { data, refresh, toast } = useModalApp();
  const [providerId, setProviderId] = useState(modal.provider?.id || data.transportProviders[0].id);
  const provider = data.transportProviders.find((item) => item.id === providerId);
  const [form, setForm] = useState({ listingId: data.listings[0]?.id, pickup: `${data.farmer.village}, ${data.farmer.location}`, destination: 'Narendrapur Collection Centre', date: data.listings[0]?.availableDate || dayOffset(10), timeWindow: provider.timeWindow, quantityKg: data.listings[0]?.quantityKg || 500, distanceKm: 12 });
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const estimate = Math.round(provider.baseFare + provider.ratePerKm * Number(form.distanceKm || 0));
  const overCapacity = Number(form.quantityKg) > provider.capacityKg;
  const submit = async () => { try { await api.action('transport:create', null, { ...form, providerId }); await refresh(); toast('Transport request created. Review and confirm your request next.', 'success'); close(); } catch (error) { toast(error.message, 'error'); } };
  return <Modal open onClose={close} title="Estimate & request transport" subtitle="The fare is an estimate until the provider confirms the route and booking." size="lg" footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button icon={Truck} onClick={submit} disabled={overCapacity}>Create transport request</Button></>}><div className="form-grid"><Field label="Transport provider"><Select value={providerId} onChange={(e) => setProviderId(e.target.value)}>{data.transportProviders.map((item) => <option value={item.id} key={item.id}>{item.name} · {item.vehicle}</option>)}</Select></Field><Field label="Crop listing"><Select value={form.listingId} onChange={(e) => set('listingId', e.target.value)}>{data.listings.map((item) => <option value={item.id} key={item.id}>{item.crop} · {kg(item.quantityKg)}</option>)}</Select></Field><Field label="Pickup point"><Input value={form.pickup} onChange={(e) => set('pickup', e.target.value)} /></Field><Field label="Destination"><Input value={form.destination} onChange={(e) => set('destination', e.target.value)} /></Field><Field label="Collection date"><Input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} /></Field><Field label="Time window"><Input value={form.timeWindow} onChange={(e) => set('timeWindow', e.target.value)} /></Field><Field label="Load quantity (kg)"><Input type="number" value={form.quantityKg} onChange={(e) => set('quantityKg', e.target.value)} /></Field><Field label="Estimated route distance (km)"><Input type="number" value={form.distanceKm} onChange={(e) => set('distanceKm', e.target.value)} /></Field></div>{overCapacity && <Notice tone="warning" title="Load exceeds vehicle capacity">Choose a larger vehicle or reduce the load. This request cannot be sent.</Notice>}<div className="transport-estimate"><div><span>Base fare</span><strong>{money(provider.baseFare)}</strong></div><b>+</b><div><span>{form.distanceKm} km × {money(provider.ratePerKm)}</span><strong>{money(provider.ratePerKm * Number(form.distanceKm || 0))}</strong></div><b>=</b><div><span>Estimated total</span><strong>{money(estimate)}</strong></div></div><p className="form-footnote">Vehicle capacity: {kg(provider.capacityKg)}. Additional charges, waiting time, road conditions and final route must be confirmed.</p></Modal>;
}

function ExtractModal({ close }) {
  const { setModal, toast } = useModalApp();
  const [text, setText] = useState(DEMO_RECEIPT_TEXT);
  const [loading, setLoading] = useState(false);
  const extract = async () => { setLoading(true); try { const result = await api.extract(text); setModal({ type: 'sale', initial: { ...result.fields, evidence: 'Text extraction reviewed by farmer', notes: `Extracted using ${result.extractedBy}. Original text: ${text.slice(0, 240)}` }, extraction: result }); } catch (error) { toast(error.message, 'error'); } finally { setLoading(false); } };
  return <Modal open onClose={close} title="Extract fields from receipt text" subtitle="The supplied receipt format is supported; image text recognition is not available." size="lg" footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button icon={FileScan} onClick={extract} disabled={loading || !text.trim()}>{loading ? 'Extracting…' : 'Extract & review fields'}</Button></>}><Notice tone="warning" title="Nothing is saved automatically">Review every field against the original receipt. Saving still requires your separate confirmation.</Notice><Field label="Receipt or offer text" required><Textarea className="extraction-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={DEMO_RECEIPT_TEXT} /></Field><div className="extraction-example"><Sparkles size={16} /><span><strong>Tip for better results</strong><small>Use the supplied receipt format. Other text may not be recognized.</small></span></div></Modal>;
}

function SaleModal({ modal, close }) {
  const { data, refresh, toast, language } = useModalApp();
  const initial = modal.initial || {};
  const [form, setForm] = useState({ buyerName: '', buyerContact: '', crop: data.listings[0]?.crop || 'Tomato', grade: 'A', quantityKg: '', pricePerKg: '', costs: 0, amountReceived: 0, paymentMethod: 'Cash', date: today(), notes: '', evidence: 'Manual entry reviewed by farmer', ...initial });
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const saleValue = Number(form.quantityKg || 0) * Number(form.pricePerKg || 0);
  const submit = async () => { try { await api.create('sales', form); await refresh(); toast('Sale record saved after your review', 'success'); close(); } catch (error) { toast(error.message, 'error'); } };
  const notesDisplay = modal.extraction ? translateText(form.notes, language) : form.notes;
  const evidenceDisplay = translateText(form.evidence, language);
  return <Modal open onClose={close} title="Record an agreed or completed sale" subtitle="Review all fields against the agreed terms and transaction evidence." size="lg" footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button icon={Check} onClick={submit}>Review & save record</Button></>}>{modal.extraction && <Notice tone={modal.extraction.confidence === 'very-low' ? 'warning' : 'info'} title={`Extraction confidence: ${modal.extraction.confidence}`}>{modal.extraction.message} Check blank or uncertain fields carefully.</Notice>}<div className="form-section"><h3>Buyer & crop</h3><div className="form-grid three"><Field label="Buyer name" required><Input value={form.buyerName} onChange={(e) => set('buyerName', e.target.value)} /></Field><Field label="Buyer contact"><Input value={form.buyerContact} onChange={(e) => set('buyerContact', e.target.value)} /></Field><Field label="Sale date"><Input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} /></Field><Field label="Crop" required><Input value={form.crop} onChange={(e) => set('crop', e.target.value)} /></Field><Field label="Grade"><Input value={form.grade} onChange={(e) => set('grade', e.target.value)} /></Field><Field label="Final quantity (kg)" required><Input type="number" value={form.quantityKg} onChange={(e) => set('quantityKg', e.target.value)} /></Field></div></div><div className="form-section"><h3>Value & payment</h3><div className="form-grid three"><Field label="Agreed price (Tk/kg)" required><Input type="number" value={form.pricePerKg} onChange={(e) => set('pricePerKg', e.target.value)} /></Field><Field label="Selling costs (Tk)"><Input type="number" value={form.costs} onChange={(e) => set('costs', e.target.value)} /></Field><Field label="Amount received (Tk)"><Input type="number" value={form.amountReceived} onChange={(e) => set('amountReceived', e.target.value)} /></Field><Field label="Payment method"><Select value={form.paymentMethod} onChange={(e) => set('paymentMethod', e.target.value)}><option>Cash</option><option>Mobile money</option><option>Bank transfer</option><option>Not recorded</option></Select></Field><Field label="Evidence / reference"><Input value={evidenceDisplay} onChange={(e) => set('evidence', e.target.value)} /></Field></div><div className="sale-value-preview"><span>Calculated sale value</span><strong>{money(saleValue)}</strong><small>Estimated net after recorded costs: {money(saleValue - Number(form.costs || 0))}</small></div><Field label="Notes"><Textarea value={notesDisplay} onChange={(e) => set('notes', e.target.value)} placeholder="Final deductions, payment agreement or other details" /></Field></div></Modal>;
}

function PaymentModal({ modal, close }) {
  const { refresh, toast } = useModalApp();
  const sale = modal.sale;
  const outstanding = sale.saleValue - sale.amountReceived;
  const [amount, setAmount] = useState(outstanding);
  const submit = async () => { try { await api.updatePayment(sale.id, amount); await refresh(); toast('Payment recorded against the sale', 'success'); close(); } catch (error) { toast(error.message, 'error'); } };
  return <Modal open onClose={close} title="Record a payment" subtitle={`${sale.buyerName} · ${sale.crop} · ${shortDate(sale.date)}`} footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button icon={Check} onClick={submit}>Save payment</Button></>}><div className="payment-summary"><div><span>Sale value</span><strong>{money(sale.saleValue)}</strong></div><div><span>Already received</span><strong>{money(sale.amountReceived)}</strong></div><div><span>Outstanding</span><strong>{money(outstanding)}</strong></div></div><Field label="Payment received now (Tk)" required><Input type="number" min="1" max={outstanding} value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus /></Field><Notice tone="info">The amount is capped at the outstanding sale value. Record only money you have actually received.</Notice></Modal>;
}