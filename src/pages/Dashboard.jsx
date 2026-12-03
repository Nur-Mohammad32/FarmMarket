import { ArrowRight, Sprout, Scale, TrendingUp, UsersRound, CloudSun, Umbrella, MapPin, ChevronRight, CircleDollarSign, PackageCheck, BadgeCheck, Clock3, Plus, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Button, Card, Progress, SectionTitle, Notice, StatCard } from '../components/UI';
import { LineChart } from '../components/Charts';
import GlutBanner from '../components/GlutBanner';
import { cropEmoji, daysUntil, kg, localizeMessage, money, relativeTime, shortDate, statusLabel, weatherInfo } from '../utils';

const bnCopy = {
  'Add your first crop listing': 'আপনার প্রথম ফসলের তালিকা যোগ করুন',
  'Start with your crop, quantity and expected harvest date.': 'ফসল, পরিমাণ ও সম্ভাব্য সংগ্রহের তারিখ দিয়ে শুরু করুন।',
  'Add a crop listing': 'ফসলের তালিকা যোগ করুন',
  'See the price, costs and options before you decide where to sell.': 'কোথায় বিক্রি করবেন ঠিক করার আগে দাম, খরচ ও বিকল্পগুলো দেখুন।',
  'Add crop': 'ফসল যোগ করুন',
  'Compare options': 'বিকল্প তুলনা করুন',
  'Active crop listing': 'সক্রিয় ফসলের তালিকা',
  'Harvest in': 'সংগ্রহ বাকি',
  days: 'দিন',
  'Estimated quantity': 'আনুমানিক পরিমাণ',
  'Expected availability': 'সম্ভাব্য প্রাপ্যতার তারিখ',
  Grade: 'গ্রেড',
  'Source:': 'উৎস:',
  'Interested buyers': 'আগ্রহী ক্রেতা',
  offers: 'টি প্রস্তাব',
  'View selling options': 'বিক্রির বিকল্প দেখুন',
  'Update listing': 'তালিকা হালনাগাদ করুন',
  'relevant buyers': 'জন প্রাসঙ্গিক ক্রেতা',
  'Matches explained, not guaranteed': 'ম্যাচের কারণ দেখানো হয়, নিশ্চয়তা নয়',
  'Best estimated net': 'সর্বোচ্চ আনুমানিক নিট আয়',
  'Not enough data': 'পর্যাপ্ত তথ্য নেই',
  'Add prices and offers': 'দাম ও প্রস্তাব যোগ করুন',
  'Tomato price range': 'টমেটোর দামের পরিসর',
  'Different markets & price types': 'বিভিন্ন বাজার ও দামের ধরন',
  'Active buyer offers': 'সক্রিয় ক্রেতা-প্রস্তাব',
  'strong matches for your lot': 'টি আপনার ফসলের সঙ্গে ভালোভাবে মেলে',
  'Nearby group lot': 'কাছাকাছি দলের সম্মিলিত ফসল',
  farmers: 'জন কৃষক',
  'consent tracked': 'সম্মতি নথিভুক্ত',
  'Your best selling options': 'আপনার বিক্রির সেরা বিকল্প',
  'Estimated for': 'আনুমানিক হিসাব',
  'of': 'এর',
  'before final quality deductions': 'চূড়ান্ত মান যাচাইয়ের কর্তনের আগে',
  'Full comparison': 'সম্পূর্ণ তুলনা',
  'Sale value': 'বিক্রয়মূল্য',
  'Est. costs': 'আনুমানিক খরচ',
  'Est. net': 'আনুমানিক নিট',
  'Estimates only. Final proceeds depend on weight, grade, negotiation and the completed transaction.': 'এটি কেবল আনুমানিক হিসাব। চূড়ান্ত প্রাপ্তি ওজন, গ্রেড, দর-কষাকষি এবং সম্পন্ন লেনদেনের ওপর নির্ভর করবে।',
  'Sell or wait': 'বিক্রি করবেন, নাকি অপেক্ষা',
  'Best net today (estimate)': 'আজ সর্বোচ্চ নিট (আনুমানিক)',
  'Expected net after 3 days (estimate)': '৩ দিন পর সম্ভাব্য নিট (আনুমানিক)',
  'Rain risk during wait': 'অপেক্ষার সময় বৃষ্টির ঝুঁকি',
  'Confidence': 'নির্ভরযোগ্যতা',
  'Medium': 'মাঝারি',
  'Waiting 3 days may increase spoilage risk for ripe tomatoes. Confirm safe storage first.': '৩ দিন অপেক্ষা করলে পাকা টমেটো নষ্ট হওয়ার ঝুঁকি বাড়তে পারে। আগে নিরাপদ সংরক্ষণ নিশ্চিত করুন।',
  'Planning estimate only — not a forecast or selling advice.': 'এটি পরিকল্পনার আনুমানিক হিসাব, পূর্বাভাস বা বিক্রির পরামর্শ নয়।',
  'Harvest weather': 'ফসল সংগ্রহের আবহাওয়া',
  '7-day plan': '৭ দিনের পরিকল্পনা',
  'Live forecast': 'সরাসরি পূর্বাভাস',
  'Offline estimate': 'অফলাইন আনুমানিক হিসাব',
  'Rain probability today': 'আজ বৃষ্টির সম্ভাবনা',
  'rain': 'বৃষ্টি',
  'Loading forecast…': 'আবহাওয়ার পূর্বাভাস লোড হচ্ছে…',
  'Local price movement': 'স্থানীয় দামের ওঠানামা',
  '14-day price history': '১৪ দিনের দামের ইতিহাস',
  'Tomato price': 'টমেটোর দাম',
  'Why these buyers match': 'এই ক্রেতাদের সঙ্গে কেন মিলেছে',
  'Relevance, not a promise to buy': 'প্রাসঙ্গিকতা বোঝায়, কেনার নিশ্চয়তা নয়',
  'All offers': 'সব প্রস্তাব',
  'match': 'মিল',
  'Match scores indicate relevance only; they do not guarantee buyer interest or a purchase.': 'ম্যাচ স্কোর শুধু প্রাসঙ্গিকতা বোঝায়; ক্রেতার আগ্রহ বা কেনার নিশ্চয়তা দেয় না।',
  'Market price snapshot': 'বাজারদরের সংক্ষিপ্ত চিত্র',
  'Price types are labelled because they are not directly equivalent': 'দামের ধরনগুলো সরাসরি তুলনীয় নয়, তাই আলাদা করে দেখানো হয়েছে',
  'Explore all prices': 'সব দাম দেখুন',
  Market: 'বাজার',
  'Price type': 'দামের ধরন',
  Price: 'দাম',
  Trend: 'প্রবণতা',
  'Source & update': 'উৎস ও হালনাগাদ',
  Status: 'অবস্থা',
  'Farm Gate': 'খামারদর',
  Wholesale: 'পাইকারি',
  Retail: 'খুচরা',
  Verified: 'যাচাইকৃত',
  'Needs Review': 'পর্যালোচনা প্রয়োজন',
  Unconfirmed: 'যাচাই হয়নি',
  'Updated just now': 'এইমাত্র হালনাগাদ হয়েছে',
  'Update time unknown': 'হালনাগাদের সময় অজানা',
  'Clear / mainly clear': 'পরিষ্কার / বেশিরভাগ পরিষ্কার',
  Cloudy: 'মেঘলা',
  'Fog possible': 'কুয়াশা হতে পারে',
  'Rain possible': 'বৃষ্টির সম্ভাবনা',
  'Thunderstorm risk': 'বজ্রঝড়ের আশঙ্কা',
  'Mixed conditions': 'মিশ্র আবহাওয়া'
};

const localizedStatus = (value, bn) => {
  const label = statusLabel(value);
  return bn ? (bnCopy[label] || label) : label;
};
const localizedRelativeTime = (value, bn) => {
  const label = relativeTime(value);
  if (!bn || !value) return bn ? (bnCopy[label] || label) : label;
  const minutes = Math.max(0, Math.round((Date.now() - new Date(value)) / 60000));
  if (minutes < 2) return bnCopy['Updated just now'];
  if (minutes < 60) return `আপডেট হয়েছে ${minutes} মিনিট আগে`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `আপডেট হয়েছে ${hours} ঘণ্টা আগে`;
  return `আপডেট হয়েছে ${Math.round(hours / 24)} দিন আগে`;
};
const localizedDate = (value, bn) => value
  ? new Date(`${String(value).slice(0, 10)}T12:00:00`).toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  : (bn ? 'নির্ধারণ করা হয়নি' : shortDate(value));
const localizedReason = (reason, bn) => {
  if (!bn) return reason;
  const exact = {
    'Accepts your variety': 'আপনার জাত গ্রহণ করে',
    'Your quantity meets the minimum lot': 'আপনার পরিমাণ ন্যূনতম লটের শর্ত পূরণ করে',
    'Quantity exceeds this buyer’s stated maximum': 'পরিমাণ এই ক্রেতার নির্ধারিত সর্বোচ্চ সীমার বেশি',
    'Offer validity covers your harvest date': 'প্রস্তাবের মেয়াদ আপনার ফসল সংগ্রহের তারিখ পর্যন্ত',
    'Offer expires before harvest; renegotiation would be needed': 'ফসল সংগ্রহের আগেই প্রস্তাবের মেয়াদ শেষ হবে; নতুন করে দর-কষাকষি লাগবে',
    'Different crop': 'ফসলের ধরন আলাদা',
    'Select a crop listing to see match reasons.': 'মিলের কারণ দেখতে একটি ফসলের তালিকা বেছে নিন।'
  };
  if (exact[reason]) return exact[reason];
  if (reason.startsWith('Buys ')) return `${reason.slice(5)} ফসল কেনে`;
  if (reason.startsWith('Matches ')) return `${reason.slice(8).replace(/ variety$/, '')} জাতের সঙ্গে মেলে`;
  if (reason.startsWith('Accepts grade ')) return `গ্রেড ${reason.slice(14)} গ্রহণ করে`;
  if (reason.startsWith('Needs ')) return `${reason.slice(5).replace(' kg more; a group lot may help', ' কেজি আরও দরকার; দলবদ্ধ লট সহায়ক হতে পারে')}`;
  if (reason.startsWith('Collection within ')) return `${reason.slice(18)} কিমির মধ্যে সংগ্রহ`;
  return reason;
};

export default function Dashboard() {
  const { data, weather, language, navigate, setModal } = useApp();
  const bn = language === 'bn';
  const t = (value) => bn ? (bnCopy[value] || value) : value;
  const displayCrop = (crop) => bn ? localizeMessage(language, crop) : crop;
  const displayLocation = (location) => bn
    ? (location === data.farmer.location ? data.farmer.locationBn || localizeMessage(language, location) : localizeMessage(language, location))
    : location;
  const listing = data.listings[0];
  const comparison = data.comparison || [];
  const best = comparison[0];
  const activeOffers = data.offers.filter((offer) => offer.status === 'active');
  const tomatoPrices = data.prices.filter((price) => price.crop === 'Tomato');
  const group = data.groups.find((item) => item.crop === 'Tomato');
  const groupTotal = group?.members.reduce((sum, member) => sum + member.quantityKg, 0) || 0;
  const matches = activeOffers.map((offer) => ({ offer, match: data.matches[offer.id] })).filter((item) => item.match?.score >= 60).sort((a, b) => b.match.score - a.match.score).slice(0, 3);

  if (!listing) return <div className="page"><Card><div className="empty"><span>🌱</span><h2>{t('Add your first crop listing')}</h2><p>{t('Start with your crop, quantity and expected harvest date.')}</p><Button icon={Plus} onClick={() => navigate('harvest')}>{t('Add a crop listing')}</Button></div></Card></div>;

  return (
    <div className="page dashboard-page">
      <div className="welcome-row">
        <div><p className="welcome-date">{new Date().toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>{language === 'bn' ? `সুপ্রভাত, ${data.farmer.nameBn.split(' ')[0]}` : `Good morning, ${data.farmer.name.split(' ')[0]}`} <span>👋</span></h1><p>{language === 'bn' ? 'বিক্রির সিদ্ধান্তের আগে দাম, খরচ ও সুযোগ দেখুন।' : 'See the price, costs and options before you decide where to sell.'}</p></div>
        <div className="welcome-actions"><Button variant="secondary" icon={Plus} onClick={() => setModal({ type: 'listing' })}>{t('Add crop')}</Button><Button icon={Scale} onClick={() => navigate('compare')}>{t('Compare options')} <ArrowRight size={16} /></Button></div>
      </div>

      <section className="harvest-hero">
        <div className="hero-content">
          <div className="hero-badges"><Badge tone="lime" dot>{t('Active crop listing')}</Badge><span>{t('Harvest in')} {bn ? daysUntil(listing.availableDate).toLocaleString('bn-BD') : daysUntil(listing.availableDate)} {t('days')}</span></div>
          <div className="hero-crop"><span className="hero-emoji">{cropEmoji(listing.crop)}</span><div><h2>{displayCrop(listing.crop)} <span>• {displayCrop(listing.variety)}</span></h2><p>{displayLocation(listing.location)} · {t('Grade')} {listing.grade} · {bn ? localizeMessage(language, listing.condition) : listing.condition} {bn ? 'অবস্থা' : 'condition'}</p></div></div>
          <div className="hero-metrics"><div><span>{t('Estimated quantity')}</span><strong>{kg(listing.quantityKg)}</strong></div><div><span>{t('Expected availability')}</span><strong>{localizedDate(listing.availableDate, bn)}</strong></div><div><span>{t('Interested buyers')}</span><strong>{activeOffers.filter((offer) => offer.crop === listing.crop).length} {t('offers')}</strong></div></div>
          <div className="hero-actions"><Button variant="lime" onClick={() => navigate('compare')}>{t('View selling options')} <ArrowRight size= {16} /></Button><button onClick={() => setModal({ type: 'listing', listing })}>{t('Update listing')}</button></div>
        </div>
        <div className="hero-visual" aria-hidden="true"><div className="sun" /><div className="field-lines" /><span className="tomato t1">🍅</span><span className="tomato t2">🍅</span><span className="leaf l1">🌿</span><span className="leaf l2">🌿</span><div className="harvest-basket">🧺</div><div className="hero-tip"><BadgeCheck size={17} /><span><strong>{bn ? matches.length.toLocaleString('bn-BD') : matches.length} {t('relevant buyers')}</strong><small>{t('Matches explained, not guaranteed')}</small></span></div></div>
      </section>

      <GlutBanner language={language} navigate={navigate} />

      <div className="stats-grid">
        <StatCard icon={CircleDollarSign} label={t('Best estimated net')} value={best ? money(best.net) : t('Not enough data')} note={best ? `${best.name} · ${bn ? 'আনুমানিক খরচ বাদে' : 'after est. costs'}` : t('Add prices and offers')} tone="green" onClick={() => navigate('compare')} />
        <StatCard icon={TrendingUp} label={t('Tomato price range')} value={tomatoPrices.length ? `${money(Math.min(...tomatoPrices.map((p) => p.price)))}–${money(Math.max(...tomatoPrices.map((p) => p.price)))}` : '—'} note={t('Different markets & price types')} tone="amber" onClick={() => navigate('prices')} />
        <StatCard icon={PackageCheck} label={t('Active buyer offers')} value={activeOffers.length} note={`${bn ? matches.length.toLocaleString('bn-BD') : matches.length} ${t('strong matches for your lot')}`} tone="blue" onClick={() => navigate('buyers')} />
        <StatCard icon={UsersRound} label={t('Nearby group lot')} value={kg(groupTotal)} note={`${bn ? (group?.members.length || 0).toLocaleString('bn-BD') : group?.members.length || 0} ${t('farmers')} · ${t('consent tracked')}`} tone="purple" onClick={() => navigate('groups')} />
      </div>

      <div className="dashboard-grid main-aside">
        <Card className="comparison-card">
          <SectionTitle title={t('Your best selling options')} subtitle={bn ? `${kg(listing.quantityKg)} ${displayCrop(listing.crop)} ফসলের আনুমানিক হিসাব · চূড়ান্ত মান যাচাইয়ের কর্তনের আগে` : `Estimated for ${kg(listing.quantityKg)} of ${listing.crop.toLowerCase()} · before final quality deductions`} action={<Button variant="ghost" size="sm" onClick={() => navigate('compare')}>{t('Full comparison')} <ArrowRight size={14} /></Button>} />
          <div className="option-list">
            {comparison.slice(0, 3).map((option, index) => <button className="option-row" key={option.id} onClick={() => navigate('compare')}>
              <span className={`rank rank-${index + 1}`}>{index + 1}</span>
              <span className="option-main"><strong>{option.name}</strong><small>{bn ? localizeMessage(language, option.subtitle) : option.subtitle}</small></span>
              <span className="option-price"><small>{t('Sale value')}</small><strong>{money(option.saleValue)}</strong></span>
              <span className="option-cost"><small>{t('Est. costs')}</small><strong>−{money(option.costs)}</strong></span>
              <span className="option-net"><small>{t('Est. net')}</small><strong>{money(option.net)}</strong></span>
              <ChevronRight size={17} className="row-chevron" />
            </button>)}
          </div>
          <div className="estimate-note"><Clock3 size={14} /> {t('Estimates only. Final proceeds depend on weight, grade, negotiation and the completed transaction.')}</div>
          <div className="sell-wait-card">
            <div className="sell-wait-heading"><div><Badge tone="amber">{t('Sell or wait')}</Badge><p>{t('Planning estimate only — not a forecast or selling advice.')}</p></div><Button variant="ghost" size="sm" onClick={() => navigate('compare')}>{t('Compare options')} <ArrowRight size={14} /></Button></div>
            <div className="sell-wait-metrics">
              <div><small>{t('Best net today (estimate)')}</small><strong>{comparison.length ? money(13850) : t('Not enough data')}</strong></div>
              <div><small>{t('Expected net after 3 days (estimate)')}</small><strong>{comparison.length ? `${money(14100)}–${money(15250)}` : t('Not enough data')}</strong></div>
              <div><small>{t('Rain risk during wait')}</small><strong>{comparison.length ? '35%' : t('Not enough data')}</strong></div>
              <div><small>{t('Confidence')}</small><strong>{comparison.length ? t('Medium') : t('Not enough data')}</strong></div>
            </div>
            <p className="sell-wait-spoilage">{t('Waiting 3 days may increase spoilage risk for ripe tomatoes. Confirm safe storage first.')}</p>
          </div>
        </Card>

        <Card className="weather-card">
          <SectionTitle title={t('Harvest weather')} subtitle={displayLocation(weather?.location || listing.location)} action={<button className="text-link" onClick={() => navigate('planner')}>{t('7-day plan')} <ArrowRight size={14} /></button>} />
          {weather ? <><div className="weather-today"><span className="weather-icon">{weatherInfo(weather.days[0]?.weatherCode).icon}</span><div><strong>{weather.days[0]?.tempMax}° <small>/ {weather.days[0]?.tempMin}°C</small></strong><span>{weatherInfo(weather.days[0]?.weatherCode).label}</span></div><Badge tone={weather.live ? 'green' : 'amber'}>{t(weather.live ? 'Live forecast' : 'Offline estimate')}</Badge></div>
            <div className="rain-line"><Umbrella size={17} /><span>{t('Rain probability today')}</span><strong>{weather.days[0]?.rainChance}%</strong></div>
            <div className="mini-forecast">{weather.days.slice(1, 5).map((day) => <div key={day.date}><span>{new Date(`${day.date}T12:00:00`).toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { weekday: 'short' })}</span><b>{weatherInfo(day.weatherCode).icon}</b><small>{day.rainChance}% {t('rain')}</small></div>)}</div>
            <p className="source-line">{bn ? weather.sourceBn || localizeMessage(language, weather.source) : weather.source} · {localizedRelativeTime(weather.updatedAt, bn)}</p>
          </> : <div className="loading-inline">{t('Loading forecast…')}</div>}
        </Card>
      </div>

      <div className="dashboard-grid aside-main">
        <Card>
          <SectionTitle title={t('Local price movement')} subtitle={bn ? `${displayLocation('Jashore')} · খামারদর · ${displayCrop('Tomato')} · ৳/কেজি` : 'Jashore farm-gate · Tomato · Tk/kg'} action={<Badge tone="neutral">{t('14-day price history')}</Badge>} />
          <LineChart data={tomatoPrices[0]?.history || []} height={215} />
          <div className="chart-footer"><span><i className="legend-dot" /> {t('Tomato price')}</span><span>{t('Source:')} {tomatoPrices[0]?.source} · {localizedRelativeTime(tomatoPrices[0]?.updatedAt, bn)}</span></div>
        </Card>
        <Card className="matches-card">
          <SectionTitle title={t('Why these buyers match')} subtitle={t('Relevance, not a promise to buy')} action={<button className="text-link" onClick={() => navigate('buyers')}>{t('All offers')}</button>} />
          <div className="match-list">{matches.map(({ offer, match }) => <button key={offer.id} onClick={() => navigate('buyers')}><div className="match-score"><span>{match.score}%</span><small>{t('match')}</small></div><div className="match-copy"><strong>{offer.buyerName}</strong><span>{money(offer.pricePerKg)}/{bn ? 'কেজি' : 'kg'} · {bn ? localizeMessage(language, offer.paymentTimeline) : offer.paymentTimeline}</span><small><BadgeCheck size={13} /> {localizedReason(localizeMessage(language, match.reasons[0]), bn)}</small></div><ChevronRight size={17} /></button>)}</div>
          <Notice tone="info">{t('Match scores indicate relevance only; they do not guarantee buyer interest or a purchase.')}</Notice>
        </Card>
      </div>

      <Card padded={false} className="market-snapshot">
        <div className="snapshot-header"><SectionTitle title={t('Market price snapshot')} subtitle={t('Price types are labelled because they are not directly equivalent')} action={<Button variant="secondary" size="sm" onClick={() => navigate('prices')}>{t('Explore all prices')} <ArrowRight size={14} /></Button>} /></div>
        <div className="table-scroll"><table><thead><tr><th>{t('Market')}</th><th>{t('Price type')}</th><th>{t('Price')}</th><th>{t('Trend')}</th><th>{t('Source & update')}</th><th>{t('Status')}</th></tr></thead><tbody>{data.prices.slice(0, 4).map((price) => { const hist = price.history || []; const change = hist.length > 1 ? hist.at(-1).price - hist[0].price : 0; return <tr key={price.id}><td><div className="market-name"><span>{cropEmoji(price.crop)}</span><div><strong>{bn ? localizeMessage(language, price.market) : price.market}</strong><small>{displayCrop(price.crop)} · {displayLocation(price.location)}</small></div></div></td><td><Badge tone={price.priceType === 'farm-gate' ? 'green' : price.priceType === 'wholesale' ? 'blue' : 'amber'}>{localizedStatus(price.priceType, bn)}</Badge></td><td><strong>{money(price.price)}/{bn ? 'কেজি' : 'kg'}</strong></td><td><span className={change >= 0 ? 'trend-up' : 'trend-down'}>{change >= 0 ? '↗' : '↘'} {money(Math.abs(change))} <small>{bn ? '/ ১৪ দিন' : '/ 14d'}</small></span></td><td><span className="source-cell">{price.source}<small>{localizedRelativeTime(price.updatedAt, bn)}</small></span></td><td><Badge tone={price.status === 'verified' ? 'green' : price.status === 'needs-review' ? 'red' : 'amber'} dot>{localizedStatus(price.status, bn)}</Badge></td></tr>; })}</tbody></table></div>
      </Card>
    </div>
  );
}