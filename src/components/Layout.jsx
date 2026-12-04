import { useRef, useState } from 'react';
import { ArrowRight, Bell, Check, ChartNoAxesCombined, ChevronDown, CircleHelp, CloudSun, Handshake, Languages, LayoutDashboard, Leaf, Menu, Mic, PackageSearch, PencilLine, ReceiptText, RotateCcw, Scale, Send, Settings, ShoppingBasket, Sprout, Truck, UserPlus, UsersRound, Volume2, Warehouse, X } from 'lucide-react';
import { useApp } from '../context';
import { Avatar, Badge, Button } from './UI';
import { api } from '../api';
import { dayOffset, kg, localizeMessage, money, relativeTime, shortDate, statusLabel } from '../utils';
import { collectSpeechTranscript, createBanglaSpeechRecognition, detectVoiceIntent, parseListingDetails, speechErrorMessage, supportsSpeechRecognition } from '../voiceAssistant';

export const navItems = [
  { id: 'dashboard', icon: LayoutDashboard, en: 'Overview', bn: 'ওভারভিউ', section: 'workspace' },
  { id: 'harvest', icon: Sprout, en: 'My harvest', bn: 'আমার ফসল', section: 'workspace' },
  { id: 'compare', icon: Scale, en: 'Compare & sell', bn: 'তুলনা ও বিক্রি', section: 'workspace' },
  { id: 'prices', icon: ChartNoAxesCombined, en: 'Market prices', bn: 'বাজারদর', section: 'market' },
  { id: 'buyers', icon: Handshake, en: 'Buyer offers', bn: 'ক্রেতার অফার', section: 'market' },
  { id: 'groups', icon: UsersRound, en: 'Group selling', bn: 'দলগত বিক্রি', section: 'market' },
  { id: 'transport', icon: Truck, en: 'Transport', bn: 'পরিবহন', section: 'operations' },
  { id: 'planner', icon: CloudSun, en: 'Harvest planner', bn: 'ফসল পরিকল্পনা', section: 'operations' },
  { id: 'storage', icon: Warehouse, en: 'Storage & centres', bn: 'সংরক্ষণ', section: 'operations' },
  { id: 'records', icon: ReceiptText, en: 'Sales records', bn: 'বিক্রির হিসাব', section: 'business' },
  { id: 'inputs', icon: PackageSearch, en: 'FarmInput', bn: 'কৃষি উপকরণ', section: 'business' },
  { id: 'sahayak', icon: UserPlus, en: 'Sahayak mode', bn: 'সহায়ক মোড', section: 'business' }
];

export function Logo({ compact = false }) {
  return <div className="logo"><span className="logo-mark"><Leaf size={22} fill="currentColor" /></span>{!compact && <span>ফার্মমার্কেট</span>}</div>;
}

export function Sidebar() {
  const { page, navigate, language, data, switchRole } = useApp();
  const sections = data.role === 'buyer' ? [
    ['market', language === 'bn' ? 'বাজার' : 'Marketplace']
  ] : [
    ['workspace', language === 'bn' ? 'আমার খামার' : 'My farm'],
    ['market', language === 'bn' ? 'বাজার' : 'Marketplace'],
    ['operations', language === 'bn' ? 'পরিকল্পনা' : 'Operations'],
    ['business', language === 'bn' ? 'ব্যবসা' : 'Business']
  ];
  const roleItems = data.role === 'buyer'
    ? [{ id: 'buyer-dashboard', icon: ShoppingBasket, en: 'Browse produce', bn: 'ফসল খুঁজুন', section: 'market' }]
    : navItems;
  return (
    <aside className="sidebar">
      <div className="sidebar-logo"><Logo /></div>
      <nav className="side-nav">
        {sections.map(([section, label]) => <div className="nav-section" key={section}><span className="nav-label">{label}</span>{roleItems.filter((item) => item.section === section).map((item) => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}><item.icon size={18} /><span>{language === 'bn' ? item.bn : item.en}</span>{item.id === 'buyers' && <i>{data.offers.filter((offer) => offer.status === 'active').length}</i>}</button>)}</div>)}
      </nav>
      <div className="sidebar-bottom">
        <button className="nav-item" onClick={() => navigate('help')}><CircleHelp size={18} /><span>{language === 'bn' ? 'সাহায্য ও নীতি' : 'Help & safeguards'}</span></button>
        <button className="nav-item role-switch" onClick={() => switchRole(data.role === 'buyer' ? 'farmer' : 'buyer')}><UsersRound size={18} /><span>{data.role === 'buyer' ? (language === 'bn' ? 'কৃষক হিসেবে দেখুন' : 'Switch to farmer') : (language === 'bn' ? 'ক্রেতা হিসেবে দেখুন' : 'Switch to buyer')}</span></button>
        <div className="farmer-mini"><Avatar>{data.farmer.avatar}</Avatar><div><strong>{language === 'bn' ? data.farmer.nameBn : data.farmer.name}</strong><span>{data.farmer.village}, {language === 'bn' ? data.farmer.locationBn : data.farmer.location}</span></div><Settings size={16} /></div>
      </div>
    </aside>
  );
}

export function Topbar({ onMenu }) {
  const { data, language, setLanguage, navigate } = useApp();
  const [notifications, setNotifications] = useState(false);
  const unread = data.notifications.filter((item) => !item.read).length;
  const smsExamples = [
    { title: language === 'bn' ? 'ক্রেতার অফার' : 'Buyer offer', message: 'ফার্মমার্কেট: Green Basket-এর টমেটো অফার ৳৩০/কেজি। মেয়াদ ৪ দিন। শর্ত দেখে যাচাই করুন।' },
    { title: language === 'bn' ? 'আবহাওয়ার সতর্কতা' : 'Weather alert', message: 'ফার্মমার্কেট: যশোরে বৃষ্টির সম্ভাবনা ৬৫%। ফসল তোলার আগে ক্রেতা ও পরিবহনের সময় নিশ্চিত করুন।' }
  ];
  return (
    <header className="topbar">
      <div className="topbar-primary">
        <button className="icon-btn mobile-menu" onClick={onMenu} aria-label={language === 'bn' ? 'মেনু খুলুন' : 'Open menu'}><Menu size={20} /></button>
        <div className="topbar-brand"><Logo compact /><span>ফার্মমার্কেট</span></div>
        <div className="topbar-spacer" />
        <span className="role-chip">{data.role === 'buyer' ? (language === 'bn' ? 'ক্রেতা' : 'Buyer') : (language === 'bn' ? 'কৃষক' : 'Farmer')}</span>
        <button className="language-toggle" onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')} title={language === 'bn' ? 'ভাষা পরিবর্তন করুন' : 'Switch language'} aria-label={language === 'bn' ? 'ভাষা পরিবর্তন করুন' : 'Switch language'}><Languages size={17} /><span>{language === 'en' ? 'বাংলা' : 'English'}</span></button>
        <div className="notification-wrap">
          <button className="icon-btn notification-btn" onClick={() => setNotifications(!notifications)} aria-label={language === 'bn' ? 'নোটিফিকেশন' : 'Notifications'}><Bell size={18} />{unread > 0 && <i>{unread}</i>}</button>
          {notifications && <div className="notification-popover"><div className="popover-title"><strong>{language === 'bn' ? 'নোটিফিকেশন' : 'Notifications'}</strong><Badge tone="green">{language === 'bn' ? `${unread}টি নতুন` : `${unread} new`}</Badge></div>{data.notifications.slice(0, 4).map((note) => <button key={note.id} onClick={() => { setNotifications(false); navigate(note.type === 'offer' ? 'buyers' : note.type === 'weather' ? 'planner' : 'groups'); }}><span className={`note-icon note-${note.type}`}>{note.type === 'offer' ? '🤝' : note.type === 'weather' ? '🌦️' : '👥'}</span><span><strong>{language === 'bn' ? note.titleBn || localizeMessage(language, note.title) : note.title}</strong><small>{language === 'bn' ? note.bodyBn || localizeMessage(language, note.body) : note.body}</small></span>{!note.read && <i />}</button>)}<div className="sms-preview"><div className="sms-preview-title"><strong>{language === 'bn' ? 'এসএমএস প্রিভিউ' : 'SMS preview'}</strong><small>{language === 'bn' ? 'বাংলা · সর্বোচ্চ ১৬০ অক্ষর' : 'Bangla · max 160 characters'}</small></div>{smsExamples.map((example) => <div className="sms-example" key={example.title}><strong>{example.title}</strong><p>{example.message}</p><small>{example.message.length}/160</small></div>)}<small className="sms-preview-note">{language === 'bn' ? 'প্রিভিউ · কোনো এসএমএস পাঠানো হয়নি।' : 'Preview · no SMS was sent.'}</small></div></div>}
        </div>
        <button className="topbar-avatar" onClick={() => navigate('help')} aria-label={language === 'bn' ? 'প্রোফাইল ও সাহায্য' : 'Profile and help'}><Avatar>{data.farmer.avatar}</Avatar><ChevronDown size={14} /></button>
      </div>
      <div className="location-chip"><span className="location-icon">⌖</span><div><small>{language === 'bn' ? 'আমার অবস্থান' : 'My location'}</small><strong>{data.farmer.village} · {language === 'bn' ? data.farmer.upazilaBn || data.farmer.upazila : data.farmer.upazila}, {language === 'bn' ? data.farmer.districtBn || data.farmer.district : data.farmer.district}</strong></div><ChevronDown size={15} /></div>
    </header>
  );
}

export function MobileNav() {
  const { page, navigate, language, setMobileOpen, data } = useApp();
  const primary = data.role === 'buyer' ? [
    { id: 'buyer-dashboard', icon: ShoppingBasket, en: 'Browse', bn: 'ফসল' },
    { id: 'help', icon: CircleHelp, en: 'Help', bn: 'সাহায্য' },
    { id: 'more', icon: Menu, en: 'More', bn: 'আরও' }
  ] : [
    { id: 'dashboard', icon: LayoutDashboard, en: 'Home', bn: 'হোম' },
    { id: 'harvest', icon: Sprout, en: 'Harvest', bn: 'ফসল' },
    { id: 'prices', icon: ChartNoAxesCombined, en: 'Prices', bn: 'দাম' },
    { id: 'buyers', icon: Handshake, en: 'Buyers', bn: 'ক্রেতা' },
    { id: 'more', icon: Menu, en: 'More', bn: 'আরও' }
  ];
  return <nav className="mobile-nav" aria-label={language === 'bn' ? 'প্রধান নেভিগেশন' : 'Main navigation'}>{primary.map((item) => <button key={item.id} className={page === item.id || (item.id === 'more' && !['dashboard', 'harvest', 'prices', 'buyers'].includes(page)) ? 'active' : ''} onClick={() => item.id === 'more' ? setMobileOpen(true) : navigate(item.id)}><item.icon size={19} /><span>{language === 'bn' ? item.bn : item.en}</span></button>)}</nav>;
}

const assistantQuestions = (bn) => [
  { intent: 'create-listing', text: bn ? 'পাঁচশো কেজি টমেটো, দশ দিন পরে' : 'Create a listing for 500 kg of tomatoes in 10 days', label: bn ? 'ফসলের তালিকা' : 'Create listing' },
  { intent: 'today-price', text: bn ? 'আজ যশোরে টমেটোর দাম কত?' : 'What is today’s tomato price in Jashore?', label: bn ? 'আজকের দাম' : 'Today’s price' },
  { intent: 'best-offer', text: bn ? 'কোন অফারে আমার বেশি টাকা থাকবে?' : 'Which buyer offer gives me the most?', label: bn ? 'সেরা অফার' : 'Best offer' },
  { intent: 'sell-or-wait', text: bn ? 'এখন বেচবো, নাকি অপেক্ষা করবো?' : 'Should I sell now or wait?', label: bn ? 'বেচবো নাকি অপেক্ষা' : 'Sell or wait' },
  { intent: 'payment-status', text: bn ? 'আমার আগের বিক্রির টাকা কবে পাবো?' : 'When will I receive payment for my last sale?', label: bn ? 'পেমেন্টের অবস্থা' : 'Payment status' }
];

export function VoiceAssistant() {
  const { data, language, setModal, navigate } = useApp();
  const bn = language === 'bn';
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [review, setReview] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');
  const speechAvailable = supportsSpeechRecognition();
  const prompts = assistantQuestions(bn);

  const startSpeechCapture = () => {
    const recognition = createBanglaSpeechRecognition();
    if (!recognition) {
      setSpeechError(bn ? 'এই ব্রাউজারে কথা শনাক্ত করা সমর্থিত নয়। প্রশ্ন লিখে চালিয়ে যান।' : 'Speech recognition is not supported in this browser. Type your question instead.');
      return;
    }

    setSpeechError('');
    setReview(null);
    setAnswer(null);
    transcriptRef.current = '';
    recognitionRef.current = recognition;
    recognition.onresult = (event) => {
      const transcript = collectSpeechTranscript(event, transcriptRef.current);
      transcriptRef.current = transcript.finalTranscript;
      setQuestion(transcript.transcript);
    };
    recognition.onerror = (event) => {
      if (event.error !== 'aborted') setSpeechError(speechErrorMessage(event.error, language));
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
      setQuestion((current) => transcriptRef.current || current);
      if (recognitionRef.current === recognition) recognitionRef.current = null;
    };

    try {
      recognition.start();
      setListening(true);
    } catch (error) {
      recognitionRef.current = null;
      setListening(false);
      setSpeechError(speechErrorMessage(error.name === 'NotAllowedError' ? 'not-allowed' : 'default', language));
    }
  };

  const stopSpeechCapture = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (error) {
      setSpeechError(speechErrorMessage(error.name === 'NotAllowedError' ? 'not-allowed' : 'default', language));
      setListening(false);
    }
  };

  const closeAssistant = () => {
    if (listening) stopSpeechCapture();
    setOpen(false);
  };

  const submitQuestion = (event) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || listening) return;
    setSpeechError('');
    const intent = detectVoiceIntent(text);
    setReview({ text, intent, listingDetails: intent === 'create-listing' ? parseListingDetails(text) : null });
    setAnswer(null);
  };

  const heardText = () => {
    const listing = data.listings[0];
    if (!review?.intent) return bn ? `আপনি বলেছেন: “${review?.text}” — ঠিক আছে?` : `I heard: “${review?.text}” — is that right?`;
    const crop = bn ? listing?.cropBn || localizeMessage('bn', listing?.crop || 'Tomato') : listing?.crop || 'Tomato';
    const quantity = listing?.quantityKg || 0;
    const details = review.listingDetails;
    const summaries = {
      'create-listing': details
        ? (bn ? `${kg(details.quantityKg)} ${localizeMessage('bn', details.crop)}, ${details.daysUntil.toLocaleString('bn-BD')} দিন পরে` : `${kg(details.quantityKg)} of ${details.crop}, available in ${details.daysUntil} days`)
        : (bn ? 'ফসলের তালিকা তৈরির অনুরোধ' : 'Prepare a crop listing'),
      'today-price': bn ? `আজ ${data.farmer.locationBn || localizeMessage('bn', data.farmer.location)}-এ ${crop}র দাম` : `Today’s ${crop} prices in ${data.farmer.location}`,
      'best-offer': bn ? `${kg(quantity)} ${crop}র জন্য সেরা ক্রেতার অফার` : `The best buyer offer for ${kg(quantity)} of ${crop}`,
      'sell-or-wait': bn ? 'এখন বিক্রি করবো, নাকি অপেক্ষা করবো' : 'Whether to sell now or wait',
      'payment-status': bn ? 'আমার বিক্রির পেমেন্টের অবস্থা' : 'The payment status of my sales'
    };
    const summary = summaries[review.intent];
    return bn ? `আপনি জানতে চেয়েছেন: ${summary} — ঠিক আছে?` : `You asked: ${summary} — is that right?`;
  };

  const confirmQuestion = async () => {
    if (!review) return;
    setBusy(true);
    setAnswer(null);
    try {
      if (review.intent === 'create-listing') {
        if (!review.listingDetails) {
          const text = bn
            ? 'তালিকার খসড়া তৈরি করতে ফসল, পরিমাণ (কেজি) ও কত দিন পরে পাওয়া যাবে—এই তথ্যগুলো বলুন।'
            : 'To prepare a listing draft, include the crop, quantity in kg, and how many days until it is available.';
          setAnswer({ text, action: null });
          return;
        }
        const { crop, quantityKg, daysUntil } = review.listingDetails;
        const draft = {
          crop,
          cropBn: localizeMessage('bn', crop),
          variety: '',
          grade: 'A',
          quantityKg,
          location: data.farmer.location,
          availableDate: dayOffset(daysUntil),
          status: 'upcoming',
          condition: 'Good',
          notes: ''
        };
        const text = bn
          ? 'তালিকার খসড়া তৈরি হয়েছে। ফর্মে তথ্যগুলো দেখে নিজে নিশ্চিত করে সংরক্ষণ করুন।'
          : 'The listing draft is ready. Review the details in the form and confirm them yourself to save.';
        setAnswer({ text, action: { label: bn ? 'খসড়া দেখুন' : 'Review draft', onClick: () => { setOpen(false); setModal({ type: 'listing', initialValues: draft, transcript: review.text }); } } });
        return;
      }

      if (review.intent === 'today-price') {
        const listing = data.listings[0];
        const crop = listing?.crop;
        const location = data.farmer.location.toLowerCase();
        const prices = (data.prices || [])
          .filter((item) => crop && item.crop.toLowerCase() === crop.toLowerCase() && item.status !== 'submitted-for-review')
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        const nearby = prices.filter((item) => item.location.toLowerCase().includes(location));
        const records = (nearby.length ? nearby : prices).slice(0, 3);
        const text = !records.length
          ? (bn ? 'এই ফসলের জন্য কোনো সাম্প্রতিক দাম পাওয়া যায়নি।' : 'No recent price records are available for this crop.')
          : (bn ? 'সাম্প্রতিক তালিকাভুক্ত দাম (লেনদেনের আগে উৎসে যাচাই করুন): ' : 'Recently listed prices (verify with the source before trading): ')
            + records.map((item) => `${item.market}: ${money(item.price)} / ${localizeMessage(language, item.unit)}, ${bn ? 'উৎস' : 'source'} ${item.source}, ${relativeTime(item.updatedAt)}`).join('; ');
        setAnswer({ text });
        return;
      }

      if (review.intent === 'best-offer') {
        const listing = data.listings[0];
        if (!listing) {
          setAnswer({ text: bn ? 'তুলনা করার মতো কোনো ফসলের তালিকা নেই। আগে একটি তালিকা যোগ করুন।' : 'There is no crop listing to compare yet. Add a listing first.' });
          return;
        }
        const comparison = await api.compare(listing.id);
        const options = comparison.options.filter((item) => item.kind === 'offer' && item.eligible);
        const best = options.sort((a, b) => b.net - a.net)[0];
        const text = !best
          ? (bn ? 'আপনার তালিকার সঙ্গে মেলে এমন যোগ্য সক্রিয় ক্রেতার অফার পাওয়া যায়নি।' : 'No eligible active buyer offers match this listing.')
          : bn
            ? `${best.name}-এর অফারে আনুমানিক নিট আয় ${money(best.net)} (${money(best.costs)} আনুমানিক খরচ বাদে)। পেমেন্ট: ${localizeMessage(language, best.paymentTimeline)}। ${localizeMessage(language, best.source)}।`
            : `${best.name} has the highest estimated net proceeds at ${money(best.net)} (${money(best.costs)} estimated costs deducted). Payment: ${best.paymentTimeline}. ${best.source}.`;
        setAnswer({ text, action: { label: bn ? 'তুলনা খুলুন' : 'Open comparison', onClick: () => { setOpen(false); navigate('compare'); } } });
        return;
      }

      if (review.intent === 'sell-or-wait') {
        setAnswer({ text: bn
          ? 'এখন বিক্রি বা অপেক্ষা করার নির্ভরযোগ্য পরামর্শ দেওয়ার মতো যথেষ্ট তথ্য নেই। সিদ্ধান্তের আগে বর্তমান আবহাওয়া, সংরক্ষণের সুযোগ ও ক্রেতার শর্ত যাচাই করুন।'
          : 'There is not enough reliable information to recommend selling or waiting. Check current weather, storage options, and buyer terms before deciding.' });
        return;
      }

      if (review.intent === 'payment-status') {
        const sales = (data.sales || []).filter((sale) => !sale.id.startsWith('sale-demo')).sort((a, b) => new Date(b.date) - new Date(a.date));
        const sale = sales[0];
        const text = !sale
          ? (bn ? 'আপনার যোগ করা বিক্রির কোনো পেমেন্ট রেকর্ড নেই। বিক্রি সম্পন্ন হলে বিক্রির হিসাব পাতায় সেটি যোগ করুন।' : 'There are no payment records for sales you added. Add a sale on the Sales records page when a sale is completed.')
          : bn
            ? `${shortDate(sale.date)}-এর ${sale.buyerName} বিক্রির অবস্থা ${statusLabel(sale.status)}। মোট ${money(sale.saleValue)}, পেয়েছেন ${money(sale.amountReceived)}, বাকি ${money(Math.max(0, sale.saleValue - sale.amountReceived))}। পেমেন্টের তারিখ উল্লেখ নেই।`
            : `${sale.buyerName} sale on ${shortDate(sale.date)} is ${statusLabel(sale.status)}. Total ${money(sale.saleValue)}, received ${money(sale.amountReceived)}, outstanding ${money(Math.max(0, sale.saleValue - sale.amountReceived))}. No payment date is recorded.`;
        setAnswer({ text, action: { label: bn ? 'বিক্রির হিসাব খুলুন' : 'Open sales records', onClick: () => { setOpen(false); navigate('records'); } } });
        return;
      }

      setAnswer({ text: bn
        ? 'দুঃখিত, প্রশ্নটি বুঝতে পারিনি। নিচের পাঁচটি বিষয়ের একটি বেছে আবার চেষ্টা করুন।'
        : 'Sorry, I could not understand that question. Choose one of the five topics below and try again.' });
    } catch (error) {
      setAnswer({ text: `${bn ? 'তথ্য হিসাব করা যায়নি' : 'Could not calculate the answer'}: ${localizeMessage(language, error.message || 'An unexpected error occurred.')}` });
    } finally {
      setBusy(false);
    }
  };

  const resetConversation = () => {
    setReview(null);
    setAnswer(null);
  };

  return <>
    {open && <section className="voice-assistant-panel" role="dialog" aria-modal="false" aria-labelledby="voice-assistant-title" lang={language}>
      <header className="voice-assistant-header">
        <div><span className="voice-assistant-icon"><Mic size={17} /></span><div><h2 id="voice-assistant-title">{bn ? 'কণ্ঠ সহায়ক' : 'Voice assistant'}</h2><p>{bn ? 'প্রশ্ন লিখুন বা বাংলায় বলুন' : 'Type or speak a question in Bangla'}</p></div></div>
        <button className="icon-btn" onClick={closeAssistant} aria-label={bn ? 'সহায়ক বন্ধ করুন' : 'Close assistant'}><X size={17} /></button>
      </header>
      <div className="voice-assistant-body">
        <form className="voice-question-form" onSubmit={submitQuestion}>
          <label htmlFor="voice-question">{bn ? 'আপনার প্রশ্ন' : 'Your question'}</label>
          <textarea id="voice-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={bn ? 'যেমন: কোন অফারে আমার বেশি টাকা থাকবে?' : 'e.g. Which buyer offer gives me the most?'} rows="2" />
          <div className="voice-question-actions">
            <button className="btn btn-secondary" type="button" onClick={listening ? stopSpeechCapture : startSpeechCapture} disabled={!speechAvailable && !listening} aria-label={listening ? (bn ? 'শোনা থামান' : 'Stop listening') : (bn ? 'বাংলায় কথা বলুন' : 'Speak in Bangla')}>
              {listening ? <X size={14} /> : <Mic size={14} />}{listening ? (bn ? 'থামুন' : 'Stop') : (bn ? 'কথা বলুন' : 'Speak')}
            </button>
            <button className="btn btn-primary" type="submit" disabled={!question.trim() || listening}><Send size={14} />{bn ? 'প্রশ্ন করুন' : 'Ask question'}</button>
          </div>
        </form>
        {listening && <p className="voice-speech-feedback" role="status">{bn ? 'শুনছি… শেষ হলে “থামুন” চাপুন।' : 'Listening… Press “Stop” when finished.'}</p>}
        {speechError && <p className="voice-speech-error" role="alert">{speechError}</p>}
        {!speechAvailable && <p className="voice-speech-note">{bn ? 'এই ব্রাউজারে কথা শনাক্ত করা যায় না। প্রশ্ন লিখে ব্যবহার করুন।' : 'Speech recognition is unavailable in this browser. You can type your question.'}</p>}
        {speechAvailable && <p className="voice-speech-note">{bn ? 'ব্রাউজারভেদে অডিও তার স্পিচ সেবায় পাঠানো হতে পারে। পাঠানোর আগে স্বীকৃত লেখা দেখে নিন।' : 'Depending on your browser, audio may be sent to its speech service. Review the transcript before submitting.'}</p>}

        {review && <div className="voice-review-card">
          <strong>{bn ? 'আমি যা বুঝেছি' : 'What I heard'}</strong>
          <p>{heardText()}</p>
          <div className="voice-review-actions">
            <button className="btn btn-secondary btn-sm" type="button" onClick={resetConversation}><PencilLine size={13} />{bn ? 'সম্পাদনা' : 'Edit'}</button>
            {!answer && <button className="btn btn-primary btn-sm" type="button" onClick={confirmQuestion} disabled={busy}><Check size={13} />{busy ? (bn ? 'যাচাই হচ্ছে…' : 'Checking…') : (bn ? 'ঠিক আছে' : 'That’s right')}</button>}
          </div>
        </div>}

        {answer && <div className="voice-answer-card">
          <strong>{bn ? 'উত্তর' : 'Answer'}</strong>
          <p><Volume2 size={15} aria-hidden="true" />{answer.text}</p>
          <small>{bn ? 'উত্তরের পাঠ্য' : 'Answer text'}</small>
          {answer.action && <button className="btn btn-secondary btn-sm" type="button" onClick={answer.action.onClick}>{answer.action.label}<ArrowRight size={13} /></button>}
        </div>}

        <div className="voice-prompts">
          <strong>{bn ? 'যে বিষয়ে সাহায্য করতে পারি' : 'Topics I can help with'}</strong>
          {prompts.map((prompt) => <button type="button" key={prompt.intent} onClick={() => { setQuestion(prompt.text); setReview(null); setAnswer(null); }}><span>{prompt.label}</span><ArrowRight size={13} /></button>)}
        </div>
        <p className="voice-safeguard">{bn ? 'কোনো প্রশ্নে অফার গ্রহণ, তালিকা সংরক্ষণ বা টাকা পাঠানো হয় না। প্রতিটি কাজ নিজে দেখে বোতামে নিশ্চিত করুন।' : 'A question never accepts an offer, saves a listing, or sends money. Review each action and confirm it with a button.'}</p>
      </div>
    </section>}
    <button className={`voice-assistant-launcher ${open ? 'is-open' : ''}`} type="button" onClick={() => open ? closeAssistant() : setOpen(true)} aria-label={open ? (bn ? 'সহায়ক বন্ধ করুন' : 'Close voice assistant') : (bn ? 'কণ্ঠ সহায়ক খুলুন' : 'Open voice assistant')} aria-expanded={open}>
      {open ? <X size={21} /> : <Mic size={21} />}
    </button>
  </>;
}

export function HelpPage() {
  const { data, apiReset, toast, language } = useApp();
  const bn = language === 'bn';
  return <div className="page"><div className="page-header"><div><div className="eyebrow">{bn ? 'ব্যবহার নির্দেশিকা' : 'Help & guidance'}</div><h1>{bn ? 'সহায়তা ও তথ্য' : 'Help & information'}</h1><p>{bn ? 'ফার্মমার্কেট আপনার সিদ্ধান্তকে সহায়তা করে; আপনার হয়ে বিক্রির সিদ্ধান্ত নেয় না।' : 'FarmMarket supports your judgement; it does not make selling decisions for you.'}</p></div></div>
    <div className="help-grid"><div className="card card-padded"><h2>{bn ? 'যেসব সুবিধা পাবেন' : 'What you can do'}</h2><ul className="check-list"><li>{bn ? 'উৎস-চিহ্নিত দাম ও আনুমানিক নিট আয় তুলনা করুন।' : 'Compare source-labelled prices and estimated net proceeds.'}</li><li>{bn ? 'মিলের স্কোর প্রাসঙ্গিকতা বোঝায়; ক্রেতার আগ্রহ বা কেনার নিশ্চয়তা নয়।' : 'Match scores indicate relevance; they do not guarantee buyer interest or a purchase.'}</li><li>{bn ? 'নতুন দাম পর্যালোচনার জন্য জমা হয়; অস্বাভাবিকতার স্কোর গণনা করা হয় না।' : 'New prices are submitted for review; anomaly scores are not calculated.'}</li><li>{bn ? 'অফার বা পরিবহন অনুরোধ এগোনোর আগে আপনার সম্মতি নেয়।' : 'Requires your confirmation before offers or transport requests progress.'}</li></ul></div>
    <div className="card card-padded"><h2>{bn ? 'গুরুত্বপূর্ণ তথ্য' : 'Important information'}</h2><ul className="plain-list"><li>{bn ? 'বাজারদর, ক্রেতা, সুবিধা ও উপকরণের দাম নির্দেশক রেকর্ড; লেনদেনের আগে মূল উৎসে যাচাই করুন।' : 'Market prices, buyers, facilities and input prices are reference records; verify them with the original source before trading.'}</li><li>{bn ? 'ম্যাচ স্কোর, দামের ফ্ল্যাগ ও রসিদের তথ্য যাচাই করে নিন; স্বয়ংক্রিয় বিশ্লেষণ করা হয় না।' : 'Review match scores, price flags and receipt details; automated analysis is not performed.'}</li><li>{bn ? 'বিক্রি, ভবিষ্যৎ দাম, ক্রেতার আগ্রহ বা লাভের নিশ্চয়তা নেই।' : 'No sale, future price, buyer interest or profit is guaranteed.'}</li><li>{bn ? 'আবহাওয়ার অফলাইন হিসাব বর্তমান পরিস্থিতির সঙ্গে নাও মিলতে পারে।' : 'Offline weather estimates may not reflect current conditions.'}</li></ul></div></div>
    <div className="card card-padded data-controls"><div><h2>{bn ? 'স্থানীয় তথ্য' : 'Local data'}</h2><p>{bn ? 'আপনার প্রোফাইল ও কার্যকলাপ এই ব্রাউজারে সংরক্ষিত থাকে। প্রাথমিক তালিকা, অফার, অনুরোধ ও হিসাব পুনরুদ্ধার করুন।' : 'Your profile and activity are stored in this browser. Restore the initial listings, offers, requests and records.'}</p></div><Button variant="danger" icon={RotateCcw} onClick={async () => { if (confirm(bn ? 'সব সংরক্ষিত তথ্য রিসেট করবেন?' : 'Reset all saved data?')) { await apiReset(); toast(bn ? 'প্রাথমিক তথ্য পুনরুদ্ধার করা হয়েছে' : 'Initial data restored', 'success'); } }}>{bn ? 'তথ্য রিসেট' : 'Reset data'}</Button></div>
    <p className="data-note">{bn ? data.meta.dataNoteBn || localizeMessage(language, data.meta.dataNote) : data.meta.dataNote}</p></div>;
}