import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { AppContext } from './context';
import { api } from './api';
import { localizeMessage } from './utils';
import { Sidebar, Topbar, MobileNav, VoiceAssistant, HelpPage } from './components/Layout';
import ModalManager from './components/Modals';
import { Skeleton } from './components/UI';
import Dashboard from './pages/Dashboard';
import Harvest from './pages/Harvest';
import Compare from './pages/Compare';
import Prices from './pages/Prices';
import Buyers from './pages/Buyers';
import BuyerDashboard from './pages/BuyerDashboard';
import Groups from './pages/Groups';
import { Transport, Planner, Storage } from './pages/Operations';
import Records from './pages/Records';
import Inputs from './pages/Inputs';
import Sahayak from './pages/Sahayak';
import Onboarding from './pages/Onboarding';

const pages = { dashboard: Dashboard, harvest: Harvest, compare: Compare, prices: Prices, buyers: Buyers, 'buyer-dashboard': BuyerDashboard, groups: Groups, transport: Transport, planner: Planner, storage: Storage, records: Records, inputs: Inputs, sahayak: Sahayak, help: HelpPage };
const validPage = (value) => pages[value] ? value : 'dashboard';

export default function App() {
  const [data, setData] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(() => validPage(window.location.hash.slice(1)));
  const [pageParams, setPageParams] = useState({});
  const [language, setLanguageState] = useState(() => globalThis.localStorage?.getItem('farmmarket-language') || 'en');
  const [modal, setModal] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toast = useCallback((message, tone = 'info') => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, message: localizeMessage(language, message), tone }]);
    setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 4500);
  }, [language]);

  const refresh = useCallback(async () => {
    const next = await api.bootstrap();
    setData(next);
    return next;
  }, []);

  useEffect(() => {
    let active = true;
    api.bootstrap().then((result) => {
      if (!active) return;
      setData(result);
      setLoading(false);
      if (result.farmer.onboardingComplete) {
        api.weather(result.farmer.location).then((forecast) => active && setWeather(forecast)).catch(() => {});
      }
    }).catch((err) => { if (active) { setError(err.message); setLoading(false); } });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onHash = () => setPage(validPage(window.location.hash.slice(1)));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'bn' ? 'ফার্মমার্কেট — ফসল থেকে ন্যায্য দামে' : 'ফার্মমার্কেট — From harvest to fair price';
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.content = language === 'bn'
        ? 'বাজারদর, ক্রেতার অফার ও বিক্রির খরচ তুলনা করে কৃষকদের সিদ্ধান্ত নিতে সহায়তা করে ফার্মমার্কেট।'
        : 'The app helps farmers compare market prices, buyer offers and selling costs before deciding where and when to sell.';
    }
  }, [language]);
  const setLanguage = (value) => { setLanguageState(value); globalThis.localStorage?.setItem('farmmarket-language', value); };
  const navigate = useCallback((next, params = {}) => {
    setPage(validPage(next));
    setPageParams(params);
    setMobileOpen(false);
    document.querySelector('.app-shell')?.scrollTo({ top: 0, behavior: 'smooth' });
    const hash = `#${next}`;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
  }, []);

  const switchRole = useCallback(async (nextRole) => {
    try {
      const next = await api.setRole(nextRole);
      setData(next);
      const destination = nextRole === 'buyer' ? 'buyer-dashboard' : 'dashboard';
      setPage(destination);
      setPageParams({});
      setMobileOpen(false);
      window.history.pushState(null, '', `#${destination}`);
      toast(language === 'bn'
        ? nextRole === 'buyer' ? 'ক্রেতা মোডে পরিবর্তন করা হয়েছে' : 'কৃষক মোডে পরিবর্তন করা হয়েছে'
        : nextRole === 'buyer' ? 'Switched to buyer mode' : 'Switched to farmer mode', 'success');
    } catch (switchError) {
      toast(switchError.message, 'error');
    }
  }, [language, toast]);

  const apiAction = useCallback(async (action, id, body = {}) => api.action(action, id, body), []);
  const apiReset = useCallback(async () => { await api.reset(); const next = await refresh(); const forecast = await api.weather(next.farmer.location); setWeather(forecast); }, [refresh]);

  const visiblePage = data?.role === 'buyer'
    ? (page === 'help' ? 'help' : 'buyer-dashboard')
    : page === 'buyer-dashboard' ? 'dashboard' : page;
  const context = useMemo(() => ({ data, weather, loading, page: visiblePage, pageParams, language, modal, setModal, navigate, setLanguage, refresh, toast, apiAction, apiReset, setMobileOpen, switchRole }), [data, weather, loading, visiblePage, pageParams, language, modal, navigate, refresh, toast, apiAction, apiReset, setMobileOpen, switchRole]);
  if (loading) return <Skeleton language={language} />;
  if (error || !data) return <div className="loading-screen" lang={language}><div className="loading-logo">F</div><h2>{language === 'bn' ? 'আপনার খামারের তথ্য লোড করা যায়নি' : 'We couldn’t load your farm data'}</h2><p>{error ? localizeMessage(language, error) : language === 'bn' ? 'অনুগ্রহ করে পৃষ্ঠাটি রিলোড করে আবার চেষ্টা করুন।' : 'Please reload and try again.'}</p><button className="btn btn-primary" onClick={() => window.location.reload()}>{language === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}</button></div>;
  if (!data.farmer.onboardingComplete) return <Onboarding language={language} setLanguage={setLanguage} onComplete={(profile) => {
    setData(profile);
    const destination = profile.role === 'buyer' ? 'buyer-dashboard' : 'dashboard';
    setPage(destination);
    window.history.replaceState(null, '', `#${destination}`);
    api.weather(profile.farmer.location).then(setWeather).catch((err) => setError(err.message));
  }} />;
  const Page = pages[visiblePage] || Dashboard;

  return <AppContext.Provider value={context}>
    <div className="app-shell" lang={language}>
      {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />}
      <div className={mobileOpen ? 'mobile-open' : ''}><Sidebar /></div>
      <div className="app-content">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="main-shell"><Page /></main>
        <MobileNav />
      </div>
      <VoiceAssistant />
      <ModalManager />
      <div className="toast-container">{toasts.map((item) => <div className={`toast ${item.tone}`} key={item.id}>{item.tone === 'success' ? <CheckCircle2 size={17} /> : item.tone === 'error' || item.tone === 'warning' ? <AlertTriangle size={17} /> : <Info size={17} />}<span>{item.message}</span><button onClick={() => setToasts((current) => current.filter((toast) => toast.id !== item.id))}><X size={14} /></button></div>)}</div>
    </div>
  </AppContext.Provider>;
}