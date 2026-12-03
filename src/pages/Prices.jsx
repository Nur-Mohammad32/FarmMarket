import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, BadgeInfo, ChartNoAxesCombined, Clock3, Filter, MapPin, Plus, Search, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Button, Card, Empty, Input, Notice, PageHeader, SectionTitle, Select } from '../components/UI';
import { LineChart, Sparkline } from '../components/Charts';
import { cropEmoji, localizeMessage, money, relativeTime, statusLabel } from '../utils';

const bnCopy = {
  'Market intelligence': 'বাজার তথ্য',
  'Prices with context, not just numbers': 'শুধু সংখ্যা নয়, প্রেক্ষাপটসহ দাম',
  'Check the crop, grade, unit, price type, source and update time before comparing.': 'তুলনা করার আগে ফসল, গ্রেড, একক, দামের ধরন, উৎস ও হালনাগাদের সময় যাচাই করুন।',
  'Submit a price': 'দাম জমা দিন',
  'Search market or location': 'বাজার বা অবস্থান খুঁজুন',
  'All crops': 'সব ফসল',
  'All types': 'সব ধরন',
  'records': 'টি রেকর্ড',
  'Can you compare these prices?': 'এই দামগুলো কি তুলনা করা যায়?',
  'Unit made comparable': 'একক তুলনাযোগ্য করা হয়েছে',
  'Maund submissions are converted using 40 kg/maund. Original units stay visible.': 'মণ হিসেবে জমা দেওয়া দাম ৪০ কেজি/মণ ধরে রূপান্তর করা হয়। মূল এককও দেখানো থাকে।',
  'Price type matters': 'দামের ধরন গুরুত্বপূর্ণ',
  'Farm-gate, wholesale and retail prices are labelled—not treated as equivalent.': 'খামারদর, পাইকারি ও খুচরা দাম আলাদা করে দেখানো হয়—সমান হিসেবে ধরা হয় না।',
  'This record may be outdated': 'এই রেকর্ডটি পুরোনো হতে পারে',
  'Recently updated': 'সম্প্রতি হালনাগাদ হয়েছে',
  'Confirm with the source before making a decision.': 'সিদ্ধান্ত নেওয়ার আগে উৎসের সঙ্গে নিশ্চিত হয়ে নিন।',
  'Still confirm the final price before travelling or selling.': 'যাতায়াত বা বিক্রির আগে চূড়ান্ত দাম নিশ্চিত করে নিন।',
  'Demand forecast: Not enough data': 'চাহিদার পূর্বাভাস: পর্যাপ্ত তথ্য নেই',
  'A possible range will only be estimated when sufficient relevant, reliable history is available.': 'যথেষ্ট প্রাসঙ্গিক ও নির্ভরযোগ্য ইতিহাস থাকলেই সম্ভাব্য দামের পরিসর অনুমান করা হবে।',
  'Price review information': 'দাম পর্যালোচনার তথ্য',
  'Price flags require manual review. Newly submitted prices are queued for review; price variation is not automatically calculated.': 'দামের ফ্ল্যাগ হাতে পর্যালোচনা করতে হবে। নতুন দাম পর্যালোচনার জন্য জমা হয়; দামের ওঠানামা স্বয়ংক্রিয়ভাবে গণনা করা হয় না।',
  'All price records': 'দামের সব রেকর্ড',
  'Select a row to update the chart': 'চার্ট হালনাগাদ করতে একটি সারি বেছে নিন',
  'Add record': 'রেকর্ড যোগ করুন',
  'Crop & market': 'ফসল ও বাজার',
  'Price type': 'দামের ধরন',
  Grade: 'গ্রেড',
  '14d': '১৪ দিন',
  'Submitted price': 'জমা দেওয়া দাম',
  'Comparable price': 'তুলনাযোগ্য দাম',
  '14-day movement': '১৪ দিনের পরিবর্তন',
  'Source & freshness': 'উৎস ও হালনাগাদের সময়',
  Status: 'অবস্থা',
  'No matching price records': 'মেলে এমন দামের রেকর্ড নেই',
  'Try another crop, market or price type.': 'অন্য ফসল, বাজার বা দামের ধরন দিয়ে চেষ্টা করুন।',
  'Farm Gate': 'খামারদর',
  Wholesale: 'পাইকারি',
  Retail: 'খুচরা',
  Verified: 'যাচাইকৃত',
  'Needs Review': 'পর্যালোচনা প্রয়োজন',
  Unconfirmed: 'যাচাই হয়নি',
  'Submitted for review': 'পর্যালোচনার জন্য জমা হয়েছে',
  'Review flag': 'পর্যালোচনা চিহ্ন',
  'Updated just now': 'এইমাত্র হালনাগাদ হয়েছে',
  'Update time unknown': 'হালনাগাদের সময় অজানা'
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
const localizedUnit = (unit, bn) => bn ? ({ kg: 'কেজি', maund: 'মণ' }[unit] || unit) : unit;

export default function Prices() {
  const { data, language, setModal } = useApp();
  const bn = language === 'bn';
  const t = (value) => bn ? (bnCopy[value] || value) : value;
  const display = (value) => bn ? localizeMessage(language, value) : value;
  const [crop, setCrop] = useState('all');
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(data.prices[0]?.id);
  const crops = [...new Set(data.prices.map((price) => price.crop))];
  const filtered = useMemo(() => data.prices.filter((price) => (crop === 'all' || price.crop === crop) && (type === 'all' || price.priceType === type) && `${price.market} ${price.location} ${price.crop}`.toLowerCase().includes(query.toLowerCase())), [data.prices, crop, type, query]);
  const selected = data.prices.find((price) => price.id === selectedId) || filtered[0] || data.prices[0];
  const selectedHistory = selected?.history || [];
  const first = selectedHistory[0]?.price || 0;
  const last = selectedHistory.at(-1)?.price || selected?.price || 0;
  const change = first ? (last - first) / first * 100 : 0;
  const stale = selected && Date.now() - new Date(selected.updatedAt) > 24 * 3600000;

  return <div className="page">
    <PageHeader eyebrow={t('Market intelligence')} title={t('Prices with context, not just numbers')} description={t('Check the crop, grade, unit, price type, source and update time before comparing.')} actions={<Button icon={Plus} onClick={() => setModal({ type: 'price' })}>{t('Submit a price')}</Button>} />
    <div className="price-filters"><div className="search-box"><Search size={17} /><Input aria-label={t('Search market or location')} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('Search market or location')} /></div><Select aria-label={bn ? 'ফসল বাছুন' : 'Select crop'} value={crop} onChange={(event) => setCrop(event.target.value)}><option value="all">{t('All crops')}</option>{crops.map((item) => <option key={item} value={item}>{display(item)}</option>)}</Select><div className="segmented"><button className={type === 'all' ? 'active' : ''} onClick={() => setType('all')}>{t('All types')}</button>{['farm-gate', 'wholesale', 'retail'].map((item) => <button key={item} className={type === item ? 'active' : ''} onClick={() => setType(item)}>{localizedStatus(item, bn)}</button>)}</div><Badge tone="neutral"><Filter size={13} /> {bn ? filtered.length.toLocaleString('bn-BD') : filtered.length} {t('records')}</Badge></div>
    <div className="price-overview-grid">
      <Card className="price-chart-card"><div className="selected-price-head"><div><span className="crop-avatar small">{cropEmoji(selected?.crop)}</span><div><span>{selected?.market}</span><h2>{money(selected?.price)}<small>/{localizedUnit(selected?.unit, bn)}</small></h2><p>{display(selected?.crop)} · {display(selected?.variety)} · {t('Grade')} {selected?.grade}</p></div></div><Badge tone={change >= 0 ? 'green' : 'red'}>{change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />} {Math.abs(change).toFixed(1)}% · {t('14d')}</Badge></div>
        <LineChart data={selectedHistory} height={230} />
        <div className="chart-meta"><span><Clock3 size={14} /> {localizedRelativeTime(selected?.updatedAt, bn)}</span><span><MapPin size={14} /> {selected?.location}</span><Badge tone={selected?.priceType === 'farm-gate' ? 'green' : selected?.priceType === 'wholesale' ? 'blue' : 'amber'}>{localizedStatus(selected?.priceType, bn)}</Badge></div>
      </Card>
      <div className="price-insights"><Card className="data-quality-card"><SectionTitle title={t('Can you compare these prices?')} /><div className="quality-item"><span className="quality-icon good">✓</span><div><strong>{t('Unit made comparable')}</strong><p>{t('Maund submissions are converted using 40 kg/maund. Original units stay visible.')}</p></div></div><div className="quality-item"><span className="quality-icon warn">!</span><div><strong>{t('Price type matters')}</strong><p>{t('Farm-gate, wholesale and retail prices are labelled—not treated as equivalent.')}</p></div></div><div className="quality-item"><span className={stale ? 'quality-icon warn' : 'quality-icon good'}>{stale ? '!' : '✓'}</span><div><strong>{t(stale ? 'This record may be outdated' : 'Recently updated')}</strong><p>{t(stale ? 'Confirm with the source before making a decision.' : 'Still confirm the final price before travelling or selling.')}</p></div></div><div className="quality-item"><span className="quality-icon warn">i</span><div><strong>{t('Demand forecast: Not enough data')}</strong><p>{t('A possible range will only be estimated when sufficient relevant, reliable history is available.')}</p></div></div></Card><Notice tone="info" title={t('Price review information')}>{t('Price flags require manual review. Newly submitted prices are queued for review; price variation is not automatically calculated.')}</Notice></div>
    </div>
    <Card padded={false}><div className="table-card-header"><SectionTitle title={t('All price records')} subtitle={t('Select a row to update the chart')} /><Button variant="secondary" size="sm" icon={Plus} onClick={() => setModal({ type: 'price' })}>{t('Add record')}</Button></div>{filtered.length ? <div className="table-scroll"><table className="selectable-table"><thead><tr><th>{t('Crop & market')}</th><th>{t('Price type')}</th><th>{t('Submitted price')}</th><th>{t('Comparable price')}</th><th>{t('14-day movement')}</th><th>{t('Source & freshness')}</th><th>{t('Status')}</th></tr></thead><tbody>{filtered.map((price) => { const comparable = price.unit === 'maund' ? price.price / 40 : price.price; const hist = price.history || []; const movement = hist.length > 1 ? hist.at(-1).price - hist[0].price : 0; return <tr key={price.id} className={selected?.id === price.id ? 'selected' : ''} onClick={() => setSelectedId(price.id)} tabIndex={0} aria-label={bn ? `${display(price.crop)} ${price.market} দাম নির্বাচন করুন` : `Select ${price.crop} ${price.market} price`} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedId(price.id); } }}><td><div className="market-name"><span>{cropEmoji(price.crop)}</span><div><strong>{price.market}</strong><small>{display(price.crop)} · {display(price.variety)} · {price.location}</small></div></div></td><td><Badge tone={price.priceType === 'farm-gate' ? 'green' : price.priceType === 'wholesale' ? 'blue' : 'amber'}>{localizedStatus(price.priceType, bn)}</Badge></td><td><strong>{money(price.price)}/{localizedUnit(price.unit, bn)}</strong></td><td>{money(comparable)}/{bn ? 'কেজি' : 'kg'}</td><td><div className="spark-cell"><Sparkline data={hist} color={movement >= 0 ? '#33734c' : '#c55b4b'} /><span className={movement >= 0 ? 'trend-up' : 'trend-down'}>{movement >= 0 ? '+' : '−'}{money(Math.abs(movement))}</span></div></td><td><span className="source-cell">{price.source}<small>{localizedRelativeTime(price.updatedAt, bn)}</small></span></td><td><Badge tone={price.status === 'verified' ? 'green' : price.status === 'needs-review' ? 'red' : 'amber'} dot>{localizedStatus(price.status, bn)}</Badge>{price.anomaly?.flagged && <small className="anomaly-note">{t('Review flag')} · {bn ? price.anomaly.deviation.toLocaleString('bn-BD') : price.anomaly.deviation}%</small>}</td></tr>; })}</tbody></table></div> : <Empty icon="🔎" title={t('No matching price records')}>{t('Try another crop, market or price type.')}</Empty>}</Card>
  </div>;
}