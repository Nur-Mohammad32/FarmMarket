import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, CircleHelp, Handshake, House, Languages, LayoutDashboard, Leaf, LogOut, Menu, Mic, ReceiptText, Search, ShoppingBasket, Sprout, UserRoundCog, UserRoundPlus, X } from 'lucide-react';
import { useApp } from '../context';
import { Avatar, Badge, Button, Notice } from './UI';
import { localizeMessage } from '../utils';

const farmerNav = [
  { id: 'dashboard', icon: LayoutDashboard, en: 'Home', bn: 'হোম' },
  { id: 'harvest', icon: Sprout, en: 'Sell', bn: 'বিক্রি করুন' },
  { id: 'buyers', icon: Handshake, en: 'Offers', bn: 'অফার' },
  { id: 'records', icon: ReceiptText, en: 'My account', bn: 'আমার হিসাব' }
];
const roleDetails = {
  farmer: { label: 'Farmer', bn: 'কৃষক', page: 'dashboard', icon: Sprout },
  buyer: { label: 'Buyer', bn: 'ক্রেতা', page: 'buyer-home', icon: ShoppingBasket },
  sahayak: { label: 'Sahayak', bn: 'সহায়ক', page: 'sahayak', icon: UserRoundPlus },
  admin: { label: 'Admin', bn: 'অ্যাডমিন', page: 'admin', icon: UserRoundCog }
};

export function Logo({ compact = false }) {
  return <div className="logo"><span className="logo-mark"><Leaf size={22} fill="currentColor" /></span>{!compact && <span>ফার্মমার্কেট</span>}</div>;
}

function roleNavigation(role) {
  if (role === 'buyer') return [
    { id: 'buyer-home', icon: House, en: 'Home', bn: 'হোম' },
    { id: 'buyer-dashboard', icon: Search, en: 'Find lots', bn: 'লট খুঁজুন' },
    { id: 'buyer-offers', icon: Handshake, en: 'My offers', bn: 'আমার অফার' },
    { id: 'buyer-orders', icon: ReceiptText, en: 'Orders & payments', bn: 'অর্ডার ও পেমেন্ট' }
  ];
  if (role === 'sahayak') return [{ id: 'sahayak', icon: UserRoundPlus, en: 'Sahayak workspace', bn: 'সহায়ক কর্মক্ষেত্র' }];
  if (role === 'admin') return [{ id: 'admin', icon: UserRoundCog, en: 'Admin dashboard', bn: 'অ্যাডমিন ড্যাশবোর্ড' }];
  return farmerNav;
}

export function Sidebar() {
  const { page, navigate, language, data, logout } = useApp();
  const items = roleNavigation(data.role);
  const handleLogout = async () => {
    const confirmed = window.confirm(language === 'bn'
      ? 'লগ আউট করবেন? আপনার প্রোফাইল ও কার্যকলাপ সংরক্ষিত থাকবে। আবার প্রবেশ করতে পিন লাগবে।'
      : 'Log out? Your profile and activity will stay saved. You’ll need your PIN to sign in again.');
    if (!confirmed) return;
    try {
      await logout();
    } catch (error) {
      window.alert(language === 'bn' ? `লগ আউট করা যায়নি: ${error.message}` : `Could not log out: ${error.message}`);
    }
  };
  return <aside className="sidebar">
    <div className="sidebar-logo"><Logo /></div>
    <nav className="side-nav" aria-label={language === 'bn' ? 'প্রধান নেভিগেশন' : 'Main navigation'}>
      <div className="nav-section">
        <span className="nav-label">{language === 'bn' ? 'কর্মক্ষেত্র' : 'Workspace'}</span>
        {items.map((item) => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}><item.icon size={18} /><span>{language === 'bn' ? item.bn : item.en}</span>{item.id === 'buyers' && <i>{data.offers.filter((offer) => offer.status === 'active').length}</i>}</button>)}
      </div>
    </nav>
    <div className="sidebar-bottom">
      <div className="farmer-mini"><Avatar>{data.farmer.avatar}</Avatar><div><strong>{language === 'bn' ? data.farmer.nameBn : data.farmer.name}</strong><span>{data.farmer.village}, {language === 'bn' ? data.farmer.locationBn : data.farmer.location}</span></div></div>
      <button className="sidebar-help" onClick={() => navigate('help')}><CircleHelp size={16} />{language === 'bn' ? 'সহায়তা ও তথ্য' : 'Help & information'}</button>
      <button className="sidebar-logout" onClick={handleLogout}><LogOut size={16} />{language === 'bn' ? 'লগ আউট' : 'Log out'}</button>
    </div>
  </aside>;
}

export function Topbar({ onMenu }) {
  const { data, language, setLanguage, navigate, switchRole } = useApp();
  const [notifications, setNotifications] = useState(false);
  const currentRole = roleDetails[data.role] || roleDetails.farmer;
  const unread = data.notifications.filter((item) => !item.read).length;
  return <header className="topbar">
    <div className="topbar-primary">
      <button className="icon-btn mobile-menu" onClick={onMenu} aria-label={language === 'bn' ? 'মেনু খুলুন' : 'Open menu'}><Menu size={20} /></button>
      <div className="topbar-brand"><Logo compact /><span>ফার্মমার্কেট</span></div>
      <label className="demo-role-switch"><span>{language === 'bn' ? 'ডেমো ভূমিকা পরিবর্তন' : 'Demo role switch'}</span><select aria-label={language === 'bn' ? 'ডেমো ভূমিকা পরিবর্তন' : 'Demo role switch'} value={data.role} onChange={(event) => switchRole(event.target.value)}>{Object.entries(roleDetails).map(([role, detail]) => <option value={role} key={role}>{language === 'bn' ? detail.bn : detail.label}</option>)}</select></label>
      <div className="topbar-spacer" />
      <Badge className="role-chip">{language === 'bn' ? currentRole.bn : currentRole.label}</Badge>
      <button className="language-toggle" onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')} title={language === 'bn' ? 'ভাষা পরিবর্তন করুন' : 'Switch language'} aria-label={language === 'bn' ? 'ভাষা পরিবর্তন করুন' : 'Switch language'}><Languages size={17} /><span>{language === 'en' ? 'বাংলা' : 'English'}</span></button>
      <div className="notification-wrap">
        <button className="icon-btn notification-btn" onClick={() => setNotifications(!notifications)} aria-label={language === 'bn' ? 'নোটিফিকেশন' : 'Notifications'}><Bell size={18} />{unread > 0 && <i>{unread}</i>}</button>
        {notifications && <div className="notification-popover"><div className="popover-title"><strong>{language === 'bn' ? 'নোটিফিকেশন' : 'Notifications'}</strong><Badge tone="green">{language === 'bn' ? `${unread.toLocaleString('bn-BD')}টি নতুন` : `${unread} new`}</Badge></div>{data.notifications.slice(0, 4).map((note) => <button key={note.id} onClick={() => { setNotifications(false); navigate(note.type === 'offer' ? 'buyers' : note.type === 'weather' ? 'planner' : 'groups'); }}><span className={`note-icon note-${note.type}`}>{note.type === 'offer' ? '🤝' : note.type === 'weather' ? '🌦️' : '👥'}</span><span><strong>{language === 'bn' ? note.titleBn || localizeMessage(language, note.title) : note.title}</strong><small>{language === 'bn' ? note.bodyBn || localizeMessage(language, note.body) : note.body}</small></span>{!note.read && <i />}</button>)}</div>}
      </div>
    </div>
    <div className="location-chip"><span className="location-icon">⌖</span><div><small>{language === 'bn' ? 'আমার অবস্থান' : 'My location'}</small><strong>{data.farmer.village} · {language === 'bn' ? data.farmer.upazilaBn || localizeMessage(language, data.farmer.upazila) : data.farmer.upazila}, {language === 'bn' ? data.farmer.districtBn || localizeMessage(language, data.farmer.district) : data.farmer.district}</strong></div><ChevronDown size={15} /></div>
  </header>;
}

export function MobileNav() {
  const { page, navigate, language, data } = useApp();
  const items = roleNavigation(data.role).slice(0, 4);
  return <nav className="mobile-nav" aria-label={language === 'bn' ? 'প্রধান নেভিগেশন' : 'Main navigation'}>{items.map((item) => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><item.icon size={19} /><span>{language === 'bn' ? item.bn : item.en}</span></button>)}</nav>;
}

const assistantSamples = {
  farmer: {
    speakerEn: 'Farmer', speakerBn: 'কৃষক',
    questionEn: 'Which offer leaves me with more money?', questionBn: 'কোন অফারে আমার বেশি টাকা থাকবে?',
    answerEn: 'Compare each offer’s price and terms on the Offers page. Check all costs before accepting.',
    answerBn: 'অফার পাতায় প্রতিটি প্রস্তাবের দাম ও শর্ত মিলিয়ে দেখুন। কোনো প্রস্তাব গ্রহণের আগে সব খরচ যাচাই করুন।'
  },
  buyer: {
    speakerEn: 'Buyer', speakerBn: 'ক্রেতা',
    questionEn: 'How do I compare produce lots?', questionBn: 'কীভাবে ফসলের লট তুলনা করব?',
    answerEn: 'Compare quantity, grade, pickup area and price terms. This demo does not place an order.',
    answerBn: 'পরিমাণ, মান, সংগ্রহের এলাকা ও দামের শর্ত তুলনা করুন। এই ডেমো কোনো অর্ডার করে না।'
  },
  sahayak: {
    speakerEn: 'Sahayak', speakerBn: 'সহায়ক',
    questionEn: 'How should I help a farmer?', questionBn: 'কৃষককে কীভাবে সহায়তা করব?',
    answerEn: 'Verify details with the farmer and get their consent before entering or changing information.',
    answerBn: 'কৃষকের সঙ্গে তথ্য যাচাই করুন এবং কোনো তথ্য যোগ বা পরিবর্তনের আগে তাঁর সম্মতি নিন।'
  },
  admin: {
    speakerEn: 'Admin', speakerBn: 'অ্যাডমিন',
    questionEn: 'What should I verify?', questionBn: 'কোন তথ্য যাচাই করব?',
    answerEn: 'Check submitted details against their source. This demo does not save verification decisions.',
    answerBn: 'জমা দেওয়া তথ্য মূল উৎসের সঙ্গে মিলিয়ে দেখুন। এই ডেমোতে যাচাইয়ের সিদ্ধান্ত সংরক্ষিত হয় না।'
  }
};

export function VoiceAssistant() {
  const { language, data } = useApp();
  const [open, setOpen] = useState(false);
  const [showConversation, setShowConversation] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');
  const recognitionRef = useRef(null);
  const bn = language === 'bn';
  const sample = assistantSamples[data.role] || assistantSamples.farmer;
  const closeAssistant = () => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setListening(false);
    setTranscript('');
    setSpeechError('');
    setOpen(false);
  };
  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    setSpeechError('');
    const SpeechRecognition = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
    if (typeof SpeechRecognition !== 'function') {
      setSpeechError(bn
        ? 'এই ব্রাউজারে কথা শনাক্ত করার সুবিধা নেই। Chrome বা Edge-এর সাম্প্রতিক সংস্করণ ব্যবহার করুন।'
        : 'Speech recognition is not available in this browser. Try a recent version of Chrome or Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = bn ? 'bn-BD' : 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.onstart = () => setListening(true);
      recognition.onresult = (event) => {
        const words = Array.from(event.results, (result) => result[0]?.transcript || '').join('').trim();
        setTranscript(words);
      };
      recognition.onerror = (event) => {
        setListening(false);
        const errors = {
          'not-allowed': bn ? 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। ব্রাউজারের সাইট সেটিংসে অনুমতি দিন।' : 'Microphone permission was denied. Allow it in your browser’s site settings.',
          'service-not-allowed': bn ? 'ব্রাউজার স্পিচ সেবা অনুমতি দেয়নি।' : 'The browser speech service denied access.',
          'audio-capture': bn ? 'মাইক্রোফোন পাওয়া যায়নি। সংযোগ ও অনুমতি পরীক্ষা করুন।' : 'No microphone was found. Check its connection and permission.',
          'no-speech': bn ? 'কোনো কথা শনাক্ত হয়নি। আবার চেষ্টা করুন।' : 'No speech was detected. Try again.',
          'language-not-supported': bn ? 'এই ব্রাউজারে নির্বাচিত ভাষার কথা শনাক্ত করা যায় না।' : 'Speech recognition for the selected language is not supported in this browser.',
          network: bn ? 'স্পিচ সেবায় সংযোগ করা যায়নি। নেটওয়ার্ক পরীক্ষা করে আবার চেষ্টা করুন।' : 'Could not connect to the speech service. Check your connection and try again.'
        };
        if (event.error !== 'aborted') {
          setSpeechError(errors[event.error] || (bn ? 'কথা শনাক্ত করা যায়নি। আবার চেষ্টা করুন।' : 'Speech could not be recognized. Please try again.'));
        }
      };
      recognition.onend = () => {
        if (recognitionRef.current === recognition) recognitionRef.current = null;
        setListening(false);
      };
      recognitionRef.current = recognition;
      setTranscript('');
      recognition.start();
      setListening(true);
    } catch (error) {
      recognitionRef.current = null;
      setListening(false);
      setSpeechError(bn
        ? 'মাইক্রোফোন চালু করা যায়নি। ব্রাউজারের অনুমতি পরীক্ষা করে আবার চেষ্টা করুন।'
        : `Could not start microphone access: ${error.message}`);
    }
  };

  useEffect(() => () => recognitionRef.current?.abort(), []);

  return <>
    {open && <section className="voice-assistant-panel demo-voice-panel" role="dialog" aria-modal="false" aria-labelledby="voice-assistant-title" lang={language}>
      <header className="voice-assistant-header">
        <div><span className="voice-assistant-icon"><Mic size={17} /></span><div><h2 id="voice-assistant-title">{bn ? 'কণ্ঠ সহায়ক' : 'Voice assistant'}</h2><p>{bn ? 'কথা শনাক্ত করতে মাইক্রোফোনের অনুমতি লাগবে' : 'Microphone permission is needed for speech input'}</p></div></div>
        <button className="icon-btn" onClick={closeAssistant} aria-label={bn ? 'সহায়ক বন্ধ করুন' : 'Close assistant'}><X size={17} /></button>
      </header>
      <div className="voice-assistant-body">
        <Notice title={bn ? 'মাইক্রোফোন ও গোপনীয়তা' : 'Microphone & privacy'}>
          {bn
            ? 'শুধু কথা বলা শুরু করলে মাইক্রোফোন চালু হবে। ব্রাউজারের স্পিচ সেবা অডিও বাইরে পাঠাতে পারে; ফার্মমার্কেট অডিও বা কথার লেখা সংরক্ষণ করে না।'
            : 'The microphone is used only after you start speaking. Your browser’s speech service may send audio externally; FarmMarket does not save audio or transcripts.'}
        </Notice>
        <div className="voice-question-actions">
          <Button icon={listening ? X : Mic} variant={listening ? 'secondary' : 'primary'} onClick={toggleListening} aria-pressed={listening}>
            {listening ? (bn ? 'শোনা বন্ধ করুন' : 'Stop listening') : (bn ? 'কথা বলুন' : 'Speak')}
          </Button>
          <Button variant="secondary" onClick={() => setShowConversation((current) => !current)}>
            {showConversation ? (bn ? 'নমুনা লুকান' : 'Hide example') : (bn ? 'নমুনা দেখুন' : 'Show example')}
          </Button>
        </div>
        {listening && <p className="voice-speech-feedback" role="status">{bn ? 'শুনছি… শেষ হলে থামুন' : 'Listening… stop when you are done.'}</p>}
        {speechError && <p className="voice-speech-error" role="alert">{speechError}</p>}
        {transcript && <div className="voice-review-card" aria-live="polite"><strong>{bn ? 'শনাক্ত করা কথা' : 'Recognized speech'}</strong><p>{transcript}</p></div>}
        {showConversation && <div className="demo-conversation" aria-live="polite"><p><strong>{bn ? sample.speakerBn : sample.speakerEn}</strong><span>{bn ? sample.questionBn : sample.questionEn}</span></p><p><strong>{bn ? 'সহায়ক' : 'Assistant'}</strong><span>{bn ? sample.answerBn : sample.answerEn}</span></p></div>}
      </div>
    </section>}
    <button className={`voice-assistant-launcher ${open ? 'is-open' : ''}`} type="button" onClick={() => open ? closeAssistant() : setOpen(true)} aria-label={open ? (bn ? 'সহায়ক বন্ধ করুন' : 'Close voice assistant') : (bn ? 'কণ্ঠ সহায়ক খুলুন' : 'Open voice assistant')} aria-expanded={open}>
      {open ? <X size={21} /> : <Mic size={21} />}
    </button>
  </>;
}

export function HelpPage() {
  const { language } = useApp();
  const bn = language === 'bn';
  return <div className="page help-page"><div className="page-header"><div><div className="eyebrow">{bn ? 'ব্যবহার নির্দেশিকা' : 'Help & guidance'}</div><h1>{bn ? 'সহায়তা ও তথ্য' : 'Help & information'}</h1></div><Button variant="secondary" onClick={() => window.history.back()}><CircleHelp size={16} />{bn ? 'ফিরে যান' : 'Back'}</Button></div><Notice title={bn ? 'সিদ্ধান্ত আপনার' : 'You stay in control'}>{bn ? 'ফার্মমার্কেট তথ্য দেখায়; আপনার হয়ে বিক্রি বা পেমেন্টের সিদ্ধান্ত নেয় না।' : 'FarmMarket presents information but never decides to sell or pay on your behalf.'}</Notice></div>;
}
