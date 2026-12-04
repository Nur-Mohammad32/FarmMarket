import { useMemo, useState } from 'react';
import { BadgeCheck, Building2, CalendarDays, Check, ChevronDown, CircleDollarSign, Handshake, Info, MapPin, MessageSquareText, Package, Plus, Search, ShieldCheck, Sparkles, Truck, WalletCards, X } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Button, Card, Empty, Input, Notice, PageHeader, SectionTitle, Select } from '../components/UI';
import { kg, localizeMessage, money, shortDate, statusLabel } from '../utils';

const bnCopy = {
  'Direct marketplace': 'সরাসরি বাজার',
  'Buyer offers, with the terms upfront': 'শর্তসহ ক্রেতার প্রস্তাব',
  'Compare quantity, quality, collection, transport and payment terms. Contact or negotiate without committing to a sale.': 'পরিমাণ, মান, সংগ্রহ, পরিবহন ও পরিশোধের শর্ত তুলনা করুন। বিক্রিতে সম্মতি না দিয়েই যোগাযোগ বা দর-কষাকষি করুন।',
  'Publish buyer offer': 'ক্রেতার প্রস্তাব প্রকাশ করুন',
  'Explainable matching': 'ব্যাখ্যাসহ মিল',
  'Why am I seeing these buyers?': 'এই ক্রেতাদের কেন দেখানো হচ্ছে?',
  'Buyer-submitted': 'ক্রেতার দেওয়া',
  listing: 'তালিকা',
  Crop: 'ফসল',
  Quantity: 'পরিমাণ',
  Grade: 'গ্রেড',
  variety: 'জাত',
  'Location & timing': 'অবস্থান ও সময়',
  'Search buyer, crop or location': 'ক্রেতা, ফসল বা অবস্থান খুঁজুন',
  'Active offers': 'সক্রিয় প্রস্তাব',
  Negotiating: 'দর-কষাকষি চলছে',
  Accepted: 'গৃহীত',
  Declined: 'প্রত্যাখ্যাত',
  'All statuses': 'সব অবস্থা',
  offers: 'টি প্রস্তাব',
  'No offers in this view': 'এই তালিকায় কোনো প্রস্তাব নেই',
  'Try another status or publish a buyer offer to test the marketplace.': 'অন্য অবস্থা বেছে নিন অথবা বাজারটি পরীক্ষা করতে একটি ক্রেতা-প্রস্তাব প্রকাশ করুন।',
  Unverified: 'যাচাই হয়নি',
  match: 'মিল',
  'Offered price': 'প্রস্তাবিত দাম',
  'Toggle offer terms': 'প্রস্তাবের শর্ত দেখান বা লুকান',
  'Required quantity': 'প্রয়োজনীয় পরিমাণ',
  'Crop & quality': 'ফসল ও মান',
  Transport: 'পরিবহন',
  'Buyer arranges': 'ক্রেতা ব্যবস্থা করবেন',
  'Farmer arranges': 'কৃষক ব্যবস্থা করবেন',
  Payment: 'পরিশোধ',
  'Valid until': 'মেয়াদ শেষ',
  'Why this buyer appears': 'এই ক্রেতাকে দেখানোর কারণ',
  'Payment timeline': 'পরিশোধের সময়সীমা',
  'Collection / delivery': 'সংগ্রহ / ডেলিভারি',
  'Additional conditions & deductions': 'অতিরিক্ত শর্ত ও কর্তন',
  'Negotiation awaiting buyer': 'ক্রেতার উত্তরের অপেক্ষায় দর-কষাকষি',
  'You proposed': 'আপনি প্রস্তাব করেছেন',
  'Contact buyer': 'ক্রেতার সঙ্গে যোগাযোগ করুন',
  Negotiate: 'দর-কষাকষি করুন',
  Decline: 'প্রত্যাখ্যান করুন',
  'Offer accepted': 'প্রস্তাব গৃহীত',
  'Review & accept': 'পর্যালোচনা করে গ্রহণ করুন',
  'No offer is a completed sale until both parties confirm the agreed terms. Buyer identities are not independently verified.': 'উভয় পক্ষ সম্মত শর্ত নিশ্চিত না করা পর্যন্ত কোনো প্রস্তাব সম্পন্ন বিক্রি নয়। ক্রেতার পরিচয় স্বাধীনভাবে যাচাই করা হয়নি।',
  'Offer declined': 'প্রস্তাব প্রত্যাখ্যান করা হয়েছে',
  'Buyer contact details are unavailable here. Verify the buyer’s contact information before reaching out.': 'এখানে ক্রেতার যোগাযোগের তথ্য নেই। যোগাযোগের আগে ক্রেতার তথ্য যাচাই করুন।',
  'Farm Gate': 'খামারদর',
  Wholesale: 'পাইকারি',
  Retail: 'খুচরা',
  Active: 'সক্রিয়',
  'Needs Review': 'পর্যালোচনা প্রয়োজন',
  Unconfirmed: 'যাচাই হয়নি',
  'Paid on time': 'সময়মতো পরিশোধ',
  of: 'এর মধ্যে',
  sales: 'টি বিক্রি',
  'Late payments': 'বিলম্বিত পরিশোধ',
  'New buyer — no history': 'নতুন ক্রেতা — কোনো ইতিহাস নেই',
  'Reference history; not independently verified': 'রেফারেন্স ইতিহাস; স্বাধীনভাবে যাচাই করা হয়নি',
  'Buyer’s grade reference': 'ক্রেতার মানের নমুনা',
  'Use this as a reference; inspect the actual lot together before agreeing.': 'এটিকে রেফারেন্স হিসেবে নিন; সম্মতির আগে আসল পণ্য একসঙ্গে পরীক্ষা করুন।'
};

const localizedStatus = (value, bn) => {
  const label = statusLabel(value);
  return bn ? (bnCopy[label] || label) : label;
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

function paymentReliability(offer) {
  const history = offer.paymentReliability;
  const totalSales = Number(history?.totalSales);
  if (history?.newBuyer || !Number.isFinite(totalSales) || totalSales <= 0) return { kind: 'new' };
  const paidOnTime = Math.max(0, Math.min(totalSales, Number(history.paidOnTime) || 0));
  const latePayments = Math.max(0, Number(history.latePayments) || totalSales - paidOnTime);
  return { kind: latePayments > 0 ? 'late' : 'on-time', totalSales, paidOnTime, latePayments };
}

export default function Buyers() {
  const { data, language, setModal, toast, apiAction, refresh } = useApp();
  const bn = language === 'bn';
  const t = (value) => bn ? (bnCopy[value] || value) : value;
  const perKg = bn ? 'কেজি' : 'kg';
  const display = (value) => bn ? localizeMessage(language, value) : value;
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('active');
  const [expanded, setExpanded] = useState(data.offers[0]?.id);
  const listing = data.listings[0];
  const offers = useMemo(() => data.offers.filter((offer) => (status === 'all' || offer.status === status) && `${offer.buyerName} ${offer.crop} ${offer.buyerType} ${offer.collectionLocation}`.toLowerCase().includes(query.toLowerCase())), [data.offers, query, status]);
  const reviewAccept = (offer) => {
    if (!listing || listing.crop !== offer.crop) return toast(bn ? `এই প্রস্তাব গ্রহণের আগে ${offer.crop} ফসলের তালিকা যোগ করুন।` : `Add a ${offer.crop} listing before accepting this offer.`, 'error');
    const transport = offer.transportBy === 'farmer' ? Math.round(350 + offer.distanceKm * 28) : 0;
    const costs = { transport, loading: offer.transportBy === 'farmer' ? 150 : 100, commission: 0, packaging: 200, storage: 0, other: 0 };
    const totalCosts = Object.values(costs).reduce((a,b) => a+b, 0);
    setModal({ type: 'accept', offer, listing, costs, calculation: { saleValue: listing.quantityKg * offer.pricePerKg, totalCosts, net: listing.quantityKg * offer.pricePerKg - totalCosts } });
  };
  const decline = async (offer) => { if (!confirm(bn ? `${offer.buyerName}-এর প্রস্তাব প্রত্যাখ্যান করবেন?` : `Decline ${offer.buyerName}’s offer?`)) return; try { await apiAction('offer:decline', offer.id); await refresh(); toast(t('Offer declined'), 'success'); } catch (error) { toast(localizeMessage(language, error.message), 'error'); } };
  return <div className="page">
    <PageHeader eyebrow={t('Direct marketplace')} title={t('Buyer offers, with the terms upfront')} description={t('Compare quantity, quality, collection, transport and payment terms. Contact or negotiate without committing to a sale.')} actions={<Button variant="secondary" icon={Plus} onClick={() => setModal({ type: 'offer' })}>{t('Publish buyer offer')}</Button>} />
    <Card className="matching-explainer"><div className="matching-icon"><Sparkles size={23} /></div><div><Badge tone="lime">{t('Explainable matching')}</Badge><h2>{t('Why am I seeing these buyers?')}</h2><p>{bn ? 'ম্যাচ স্কোর তালিকাভুক্ত শর্তের মিল বোঝায়। বেশি স্কোরও ক্রেতার আগ্রহ বা কেনার নিশ্চয়তা নয়।' : 'Match scores indicate alignment with listed terms. A higher score does not guarantee buyer interest or a purchase.'}</p></div><div className="match-factors"><span>{t('Crop')} <b>{localizeMessage(language, listing?.crop || '—')}</b></span><span>{t('Quantity')} <b>{listing ? kg(listing.quantityKg) : '—'}</b></span><span>{t('Grade')} <b>{listing?.grade || '—'}</b></span><span>{t('Location & timing')} <b>{listing ? `${localizeMessage(language, listing.location)} · ${localizedDate(listing.availableDate, bn)}` : '—'}</b></span></div></Card>
    <div className="toolbar"><div className="search-box"><Search size={17} /><Input aria-label={t('Search buyer, crop or location')} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('Search buyer, crop or location')} /></div><Select aria-label={bn ? 'প্রস্তাবের অবস্থা বাছুন' : 'Filter offers by status'} value={status} onChange={(event) => setStatus(event.target.value)}><option value="active">{t('Active offers')}</option><option value="negotiating">{t('Negotiating')}</option><option value="accepted">{t('Accepted')}</option><option value="declined">{t('Declined')}</option><option value="all">{t('All statuses')}</option></Select><Badge tone="neutral">{bn ? offers.length.toLocaleString('bn-BD') : offers.length} {t('offers')}</Badge></div>
    {!offers.length ? <Card><Empty icon="🤝" title={t('No offers in this view')}>{t('Try another status or publish a buyer offer to test the marketplace.')}</Empty></Card> : <div className="offer-list">{offers.map((offer) => { const match = data.matches[offer.id] || { score: 0, reasons: [] }; const reliability = paymentReliability(offer); const isOpen = expanded === offer.id; return <Card padded={false} className={`buyer-offer-card ${isOpen ? 'expanded' : ''}`} key={offer.id}>
      <div className="offer-main-row"><div className="buyer-logo">{offer.buyerName.split(' ').map((word) => word[0]).slice(0,2).join('')}</div><div className="buyer-identity"><div><h2>{offer.buyerName}</h2>{offer.verified ? <Badge tone="neutral">{t('Buyer-submitted')}</Badge> : <Badge tone="amber">{t('Unverified')}</Badge>}</div><p>{display(offer.buyerType)}</p><span><MapPin size={13} /> {display(offer.collectionLocation)}</span><div className="buyer-reliability">{reliability.kind === 'new' ? <Badge tone="neutral">{t('New buyer — no history')}</Badge> : <><Badge tone={reliability.kind === 'late' ? 'amber' : 'green'}>{bn ? `সময়মতো পরিশোধ: ${reliability.paidOnTime.toLocaleString('bn-BD')} / ${reliability.totalSales.toLocaleString('bn-BD')}টি বিক্রি` : `Paid on time: ${reliability.paidOnTime} of ${reliability.totalSales} sales`}</Badge>{reliability.latePayments > 0 && <Badge tone="amber">{bn ? `বিলম্বিত পরিশোধ: ${reliability.latePayments.toLocaleString('bn-BD')}টি` : `Late payments: ${reliability.latePayments}`}</Badge>}<small>{t('Reference history; not independently verified')}</small></>}</div></div>
        <div className="match-ring" style={{ '--score': `${match.score * 3.6}deg` }}><div><strong>{match.score}%</strong><small>{t('match')}</small></div></div>
        <div className="offer-headline"><span>{t('Offered price')}</span><strong>{money(offer.pricePerKg)}<small>/{perKg}</small></strong><Badge tone={offer.status === 'active' ? 'green' : offer.status === 'accepted' ? 'blue' : offer.status === 'negotiating' ? 'amber' : 'neutral'}>{localizedStatus(offer.status, bn)}</Badge></div>
        <button className="expand-btn" onClick={() => setExpanded(isOpen ? '' : offer.id)} aria-label={t('Toggle offer terms')} aria-expanded={isOpen}><ChevronDown size={20} /></button>
      </div>
      <div className="offer-key-terms"><div><Package size={16} /><span><small>{t('Required quantity')}</small><strong>{kg(offer.minQuantityKg)}–{kg(offer.maxQuantityKg)}</strong></span></div><div><BadgeCheck size={16} /><span><small>{t('Crop & quality')}</small><strong>{display(offer.crop)} · {t('Grade')} {offer.grade}</strong></span></div><div><Truck size={16} /><span><small>{t('Transport')}</small><strong>{t(offer.transportBy === 'buyer' ? 'Buyer arranges' : 'Farmer arranges')}</strong></span></div><div><WalletCards size={16} /><span><small>{t('Payment')}</small><strong>{display(offer.paymentMethod)}</strong></span></div><div><CalendarDays size={16} /><span><small>{t('Valid until')}</small><strong>{localizedDate(offer.validUntil, bn)}</strong></span></div></div>
      {isOpen && <div className="offer-expanded"><div className="match-reasons"><div><Sparkles size={17} /><strong>{t('Why this buyer appears')}</strong></div><ul>{match.reasons.map((reason) => <li key={reason}><Check size={14} /> {localizedReason(localizeMessage(language, reason), bn)}</li>)}</ul></div><div className="full-terms"><div><span>{t('Payment timeline')}</span><strong>{display(offer.paymentTimeline)}</strong></div><div><span>{t('Collection / delivery')}</span><strong>{display(offer.collectionLocation)}</strong></div><div><span>{t('Additional conditions & deductions')}</span><p>{display(offer.conditions)}</p></div>{offer.negotiation && <Notice tone="warning" title={t('Negotiation awaiting buyer')}>{bn ? `আপনি ${money(offer.negotiation.proposedPrice)}/${perKg} প্রস্তাব করেছেন। ${offer.negotiation.message}` : `You proposed ${money(offer.negotiation.proposedPrice)}/${perKg}. ${offer.negotiation.message}`}</Notice>}</div>
        {offer.gradePhotoUrl && <div className="grade-reference offer-grade-reference"><img src={offer.gradePhotoUrl} alt="Buyer tomato grade reference" /><div><strong>{t('Buyer’s grade reference')}</strong><p>{offer.deductionRule || display(offer.conditions)}</p><small>{t('Use this as a reference; inspect the actual lot together before agreeing.')}</small></div></div>}
        <div className="offer-actions"><Button variant="ghost" icon={MessageSquareText} onClick={() => toast(t('Buyer contact details are unavailable here. Verify the buyer’s contact information before reaching out.'), 'info')}>{t('Contact buyer')}</Button><Button variant="secondary" onClick={() => setModal({ type: 'negotiate', offer })} disabled={!['active','negotiating'].includes(offer.status)}>{t('Negotiate')}</Button><Button variant="danger-ghost" icon={X} onClick={() => decline(offer)} disabled={offer.status === 'declined' || offer.status === 'accepted'}>{t('Decline')}</Button><Button icon={Handshake} onClick={() => reviewAccept(offer)} disabled={offer.status === 'accepted' || offer.status === 'declined'}>{t(offer.status === 'accepted' ? 'Offer accepted' : 'Review & accept')}</Button></div>
      </div>}
    </Card>; })}</div>}
    <p className="page-footnote"><ShieldCheck size={15} /> {t('No offer is a completed sale until both parties confirm the agreed terms. Buyer identities are not independently verified.')}</p>
  </div>;
}