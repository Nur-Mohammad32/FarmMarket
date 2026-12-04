import { useState } from 'react';
import { Bell, ChevronDown, CircleHelp, Handshake, House, Languages, LayoutDashboard, Leaf, Menu, Mic, ReceiptText, Search, ShoppingBasket, Sprout, UserRoundCog, UserRoundPlus, X } from 'lucide-react';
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
  const { page, navigate, language, data } = useApp();
  const items = roleNavigation(data.role);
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
      <button className="topbar-avatar" onClick={() => navigate('help')} aria-label={language === 'bn' ? 'প্রোফাইল ও সাহায্য' : 'Profile and help'}><Avatar>{data.farmer.avatar}</Avatar><ChevronDown size={14} /></button>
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
  const bn = language === 'bn';
  const sample = assistantSamples[data.role] || assistantSamples.farmer;
  return <>
    {open && <section className="voice-assistant-panel demo-voice-panel" role="dialog" aria-modal="false" aria-labelledby="voice-assistant-title" lang={language}>
      <header className="voice-assistant-header">
        <div><span className="voice-assistant-icon"><Mic size={17} /></span><div><h2 id="voice-assistant-title">{bn ? 'কণ্ঠ সহায়ক ডেমো' : 'Voice assistant demo'}</h2><p>{bn ? 'স্থির নমুনা কথোপকথন · মাইক্রোফোন ব্যবহার হয় না' : 'Fixed sample conversation · no microphone is used'}</p></div></div>
        <button className="icon-btn" onClick={() => setOpen(false)} aria-label={bn ? 'সহায়ক বন্ধ করুন' : 'Close assistant'}><X size={17} /></button>
      </header>
      <div className="voice-assistant-body">
        <Notice title={bn ? 'শুধু নমুনা' : 'Illustrative demo'}>{bn ? 'এটি আগে থেকে লেখা উদাহরণ। আপনার কথা শোনা বা কোনো কাজ সংরক্ষণ করা হয় না।' : 'This is a fixed example. Nothing is recorded or saved.'}</Notice>
        {!showConversation
          ? <Button className="demo-conversation-button" onClick={() => setShowConversation(true)}>{bn ? 'নমুনা কথোপকথন দেখুন' : 'Show demo conversation'}</Button>
          : <div className="demo-conversation" aria-live="polite"><p><strong>{bn ? sample.speakerBn : sample.speakerEn}</strong><span>{bn ? sample.questionBn : sample.questionEn}</span></p><p><strong>{bn ? 'সহায়ক' : 'Assistant'}</strong><span>{bn ? sample.answerBn : sample.answerEn}</span></p></div>}
      </div>
    </section>}
    <button className={`voice-assistant-launcher ${open ? 'is-open' : ''}`} type="button" onClick={() => setOpen(!open)} aria-label={open ? (bn ? 'সহায়ক বন্ধ করুন' : 'Close voice assistant') : (bn ? 'কণ্ঠ সহায়ক খুলুন' : 'Open voice assistant')} aria-expanded={open}>
      {open ? <X size={21} /> : <Mic size={21} />}
    </button>
  </>;
}

export function HelpPage() {
  const { language } = useApp();
  const bn = language === 'bn';
  return <div className="page help-page"><div className="page-header"><div><div className="eyebrow">{bn ? 'ব্যবহার নির্দেশিকা' : 'Help & guidance'}</div><h1>{bn ? 'সহায়তা ও তথ্য' : 'Help & information'}</h1></div><Button variant="secondary" onClick={() => window.history.back()}><CircleHelp size={16} />{bn ? 'ফিরে যান' : 'Back'}</Button></div><Notice title={bn ? 'সিদ্ধান্ত আপনার' : 'You stay in control'}>{bn ? 'ফার্মমার্কেট তথ্য দেখায়; আপনার হয়ে বিক্রি বা পেমেন্টের সিদ্ধান্ত নেয় না।' : 'FarmMarket presents information but never decides to sell or pay on your behalf.'}</Notice></div>;
}
