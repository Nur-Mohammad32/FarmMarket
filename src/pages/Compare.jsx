import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BadgeCheck, Check, ChevronDown, CircleDollarSign, Info, PackageCheck, Scale, ShieldCheck, Truck, WalletCards, Handshake, Clock3, AlertCircle } from 'lucide-react';
import { useApp } from '../context';
import { api } from '../api';
import { Badge, Button, Card, Empty, Field, Input, Notice, PageHeader, Select, SectionTitle } from '../components/UI';
import { cropEmoji, kg, localizeMessage, money, relativeTime, shortDate, statusLabel } from '../utils';

const costLabels = { transport: 'Transport', loading: 'Loading / unloading', commission: 'Commission / fees', packaging: 'Packaging / handling', storage: 'Storage', other: 'Other costs' };
const bnCopy = {
  'Transport': 'পরিবহন',
  'Loading / unloading': 'লোডিং / আনলোডিং',
  'Commission / fees': 'কমিশন / ফি',
  'Packaging / handling': 'প্যাকেজিং / ব্যবস্থাপনা',
  'Storage': 'সংরক্ষণ',
  'Other costs': 'অন্যান্য খরচ',
  'Add a crop to start comparing': 'তুলনা শুরু করতে একটি ফসল যোগ করুন',
  'Your quantity and harvest date are needed to estimate selling options.': 'বিক্রির বিকল্পের আনুমানিক হিসাব করতে আপনার পরিমাণ ও ফসল সংগ্রহের তারিখ প্রয়োজন।',
  'Add crop listing': 'ফসলের তালিকা যোগ করুন',
  'Decision support': 'সিদ্ধান্ত সহায়তা',
  'Compare what you may actually keep': 'শেষ পর্যন্ত হাতে কত থাকতে পারে তা তুলনা করুন',
  'Sale value minus selling costs. Compare like with like, and confirm every term before agreeing.': 'বিক্রয়মূল্য থেকে বিক্রির খরচ বাদ দিন। একই ধরনের বিকল্প তুলনা করুন এবং সম্মতির আগে প্রতিটি শর্ত নিশ্চিত করুন।',
  'Estimates, not guarantees': 'আনুমানিক হিসাব, নিশ্চয়তা নয়',
  'Comparing selling options for': 'বিক্রির বিকল্প তুলনা হচ্ছে',
  'Crop listing': 'ফসলের তালিকা',
  'Farmer-controlled comparison': 'কৃষকের নিয়ন্ত্রণে তুলনা',
  'Accepting an offer requires your explicit review.': 'প্রস্তাব গ্রহণের আগে আপনার স্পষ্ট পর্যালোচনা প্রয়োজন।',
  'Calculating options…': 'বিকল্পের হিসাব করা হচ্ছে…',
  'Not enough comparable data yet': 'তুলনার জন্য এখনও পর্যাপ্ত তথ্য নেই',
  'Add a market price': 'বাজারদর যোগ করুন',
  'No price records or active buyer offers match this crop. Nothing has been invented to fill the gap.': 'এই ফসলের সঙ্গে মেলে এমন দামের তথ্য বা সক্রিয় ক্রেতা-প্রস্তাব নেই। ঘাটতি পূরণে কোনো তথ্য বানিয়ে দেখানো হয়নি।',
  'Options compared': 'তুলনা করা বিকল্প',
  'Highest headline price': 'সর্বোচ্চ উল্লেখিত দাম',
  'Highest estimated net': 'সর্বোচ্চ আনুমানিক নিট আয়',
  'Your listed quantity': 'আপনার তালিকাভুক্ত পরিমাণ',
  'Headline price is only one part of the decision': 'উল্লেখিত দাম সিদ্ধান্তের একটি অংশমাত্র',
  'These options include different price types, transport responsibilities and quality terms. Adjust the costs below to match your actual situation.': 'বিকল্পগুলোতে দামের ধরন, পরিবহনের দায়িত্ব ও মানের শর্ত আলাদা। আপনার বাস্তব পরিস্থিতির সঙ্গে মিলিয়ে নিচের খরচগুলো পরিবর্তন করুন।',
  'Ranked by estimated net': 'আনুমানিক নিট আয়ের ক্রমানুসারে',
  'Select an option to adjust its costs and review terms': 'খরচ বদলাতে ও শর্ত পর্যালোচনা করতে একটি বিকল্প বেছে নিন',
  Price: 'দাম',
  Costs: 'খরচ',
  'Est. net': 'আনুমানিক নিট',
  'Estimated net': 'আনুমানিক নিট আয়',
  'Highest est. net': 'সর্বোচ্চ আনুমানিক নিট',
  'Group quantity needed': 'দলের সম্মিলিত পরিমাণ প্রয়োজন',
  'Direct buyer': 'সরাসরি ক্রেতা',
  'Buyer responsible': 'ক্রেতার দায়িত্ব',
  'Farmer responsible': 'কৃষকের দায়িত্ব',
  'Sale value': 'বিক্রয়মূল্য',
  'Selling costs': 'বিক্রির খরচ',
  'Your editable estimate': 'আপনার পরিবর্তনযোগ্য আনুমানিক হিসাব',
  'Your cost estimate': 'আপনার খরচের আনুমানিক হিসাব',
  'Edit any amount': 'যেকোনো পরিমাণ পরিবর্তন করুন',
  Negotiate: 'দর-কষাকষি করুন',
  'Review & accept': 'পর্যালোচনা করে গ্রহণ করুন',
  'Check market source & update time': 'বাজারের উৎস ও হালনাগাদের সময় দেখুন',
  Payment: 'পরিশোধ',
  Quantity: 'পরিমাণ',
  Grade: 'গ্রেড',
  variety: 'জাত',
  'Exact offer terms': 'প্রস্তাবের সুনির্দিষ্ট শর্ত',
  'An offer is not a completed sale until both parties confirm the agreed terms': 'উভয় পক্ষ সম্মত শর্ত নিশ্চিত না করা পর্যন্ত প্রস্তাবটি সম্পন্ন বিক্রি নয়',
  'Buyer-submitted': 'ক্রেতার দেওয়া',
  'Unverified submission': 'যাচাই হয়নি এমন জমা',
  'Quality requirement': 'মানের শর্ত',
  Collection: 'সংগ্রহ',
  'Payment method': 'পরিশোধের পদ্ধতি',
  'Payment timeline': 'পরিশোধের সময়সীমা',
  'Offer valid until': 'প্রস্তাবের মেয়াদ',
  'Additional conditions': 'অতিরিক্ত শর্ত',
  'Buyer interest and match scores do not guarantee a purchase. Final weight, grade, deductions and payment should be recorded after the transaction.': 'ক্রেতার আগ্রহ বা ম্যাচ স্কোর কেনার নিশ্চয়তা নয়। লেনদেনের পর চূড়ান্ত ওজন, গ্রেড, কর্তন ও পরিশোধের তথ্য নথিভুক্ত করুন।',
  'Net proceeds at a glance': 'নিট প্রাপ্তির সংক্ষিপ্ত চিত্র',
  'Uses the default cost estimates, before your edits': 'আপনার পরিবর্তনের আগের ডিফল্ট খরচের আনুমানিক হিসাব',
  'Buyer / market': 'ক্রেতা / বাজার',
  'Paid when / how': 'কখন / কীভাবে পরিশোধ',
  'Not stated — confirm payment method and timing': 'উল্লেখ নেই — পরিশোধের পদ্ধতি ও সময় নিশ্চিত করুন',
  'Farm Gate': 'খামারদর',
  Wholesale: 'পাইকারি',
  Retail: 'খুচরা',
  'Unconfirmed': 'যাচাই হয়নি'
};

const localizedStatus = (value, bn) => {
  const label = statusLabel(value);
  return bn ? (bnCopy[label] || label) : label;
};
const localizedDate = (value, bn) => value
  ? new Date(`${String(value).slice(0, 10)}T12:00:00`).toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  : (bn ? 'নির্ধারণ করা হয়নি' : shortDate(value));
const localizedSubtitle = (option, bn) => {
  if (!bn) return option.subtitle;
  if (option.kind === 'offer') return localizeMessage('bn', option.subtitle);
  const location = option.subtitle.split('•').slice(1).join('•').trim();
  return `${localizedStatus(option.priceType, bn)} • ${localizeMessage('bn', location)}`;
};
const localizedNote = (note, bn) => {
  if (!bn || !note) return note;
  const minQuantity = note.match(/below the ([\d,]+) kg minimum/);
  if (minQuantity) return `আপনার বর্তমান লটের পরিমাণ ন্যূনতম ${minQuantity[1]} কেজির কম।`;
  if (note.includes('long-distance transport estimate')) return 'এতে দীর্ঘ দূরত্বের পরিবহনের একটি উদাহরণমূলক খরচ ধরা হয়েছে।';
  if (note.includes('local transport estimate')) return 'এতে স্থানীয় পরিবহনের একটি উদাহরণমূলক খরচ ধরা হয়েছে।';
  if (note.includes('full listed quantity meets the buyer')) return 'হিসাবে ধরা হয়েছে যে আপনার সম্পূর্ণ তালিকাভুক্ত পরিমাণ ক্রেতার চূড়ান্ত মান যাচাইয়ে উত্তীর্ণ হবে।';
  return note;
};

export default function Compare() {
  const { data, language, pageParams, navigate, setModal, refresh, toast } = useApp();
  const bn = language === 'bn';
  const t = (value) => bn ? (bnCopy[value] || value) : value;
  const display = (value) => bn ? localizeMessage(language, value) : value;
  const initialId = pageParams?.listingId || data.listings[0]?.id || '';
  const [listingId, setListingId] = useState(initialId);
  const [options, setOptions] = useState(data.comparison || []);
  const [selectedId, setSelectedId] = useState('');
  const [costs, setCosts] = useState(null);
  const [loading, setLoading] = useState(false);
  const listing = data.listings.find((item) => item.id === listingId);

  useEffect(() => { if (pageParams?.listingId) setListingId(pageParams.listingId); }, [pageParams]);
  useEffect(() => {
    if (!listingId) return;
    setLoading(true);
    api.compare(listingId).then((result) => {
      setOptions(result.options);
      const first = result.options[0];
      setSelectedId(first?.id || '');
      setCosts(first?.costBreakdown || null);
    }).catch((error) => toast(localizeMessage(language, error.message), 'error')).finally(() => setLoading(false));
  }, [listingId, language, toast]);

  const selected = options.find((option) => option.id === selectedId) || options[0];
  const calculation = useMemo(() => {
    if (!selected || !listing || !costs) return null;
    const saleValue = Math.round(selected.pricePerKg * listing.quantityKg);
    const totalCosts = Object.values(costs).reduce((sum, value) => sum + Number(value || 0), 0);
    return { saleValue, totalCosts, net: saleValue - totalCosts };
  }, [selected, listing, costs]);

  const choose = (option) => { setSelectedId(option.id); setCosts({ ...option.costBreakdown }); };
  const updateCost = (key, value) => setCosts((current) => ({ ...current, [key]: Math.max(0, Number(value) || 0) }));
  const selectedOffer = selected?.kind === 'offer' ? data.offers.find((offer) => offer.id === selected.id) : null;
  const bestNet = Math.max(...options.map((option) => option.net));
  const selectedSource = selected ? localizeMessage(language, selected.source) : '';

  if (!listing) return <div className="page"><Card><div className="empty"><span>⚖️</span><h2>{t('Add a crop to start comparing')}</h2><p>{t('Your quantity and harvest date are needed to estimate selling options.')}</p><Button onClick={() => navigate('harvest')}>{t('Add crop listing')}</Button></div></Card></div>;

  return (
    <div className="page compare-page">
      <PageHeader eyebrow={t('Decision support')} title={t('Compare what you may actually keep')} description={t('Sale value minus selling costs. Compare like with like, and confirm every term before agreeing.')} actions={<Badge tone="amber" className="large-badge">{t('Estimates, not guarantees')}</Badge>} />
      <Card className="compare-selector">
        <div className="selector-crop"><span>{cropEmoji(listing.crop)}</span><div><small>{t('Comparing selling options for')}</small><strong>{display(listing.crop)} · {kg(listing.quantityKg)}</strong><span>{t('Grade')} {listing.grade} · {bn ? 'প্রাপ্য' : 'Available'} {localizedDate(listing.availableDate, bn)}</span></div></div>
        <Field label={t('Crop listing')}><Select value={listingId} onChange={(event) => setListingId(event.target.value)}>{data.listings.map((item) => <option value={item.id} key={item.id}>{display(item.crop)} — {kg(item.quantityKg)} — {display(item.location)}</option>)}</Select></Field>
        <div className="selector-note"><ShieldCheck size={20} /><span><strong>{t('Farmer-controlled comparison')}</strong><small>{t('Accepting an offer requires your explicit review.')}</small></span></div>
      </Card>

      {loading ? <div className="loading-block"><span className="spinner" /> {t('Calculating options…')}</div> : !options.length ? <Card><Empty icon="⚖️" title={t('Not enough comparable data yet')} action={<Button onClick={() => navigate('prices')}>{t('Add a market price')}</Button>}>{t('No price records or active buyer offers match this crop. Nothing has been invented to fill the gap.')}</Empty></Card> : <>
        <div className="compare-summary"><div><span>{t('Options compared')}</span><strong>{options.length}</strong></div><div><span>{t('Highest headline price')}</span><strong>{money(Math.max(...options.map((option) => option.pricePerKg)))}/{bn ? 'কেজি' : 'kg'}</strong></div><div className="best-summary"><span>{t('Highest estimated net')}</span><strong>{money(bestNet)}</strong></div><div><span>{t('Your listed quantity')}</span><strong>{kg(listing.quantityKg)}</strong></div></div>
        <Notice tone="warning" title={t('Headline price is only one part of the decision')}>{t('These options include different price types, transport responsibilities and quality terms. Adjust the costs below to match your actual situation.')}</Notice>

        <div className="comparison-layout">
          <Card padded={false} className="ranked-options">
            <div className="ranked-header"><SectionTitle title={t('Ranked by estimated net')} subtitle={t('Select an option to adjust its costs and review terms')} /></div>
            <div className="ranked-list">{options.map((option, index) => <button key={option.id} className={`ranked-option ${selected?.id === option.id ? 'selected' : ''}`} onClick={() => choose(option)}>
              <span className="ranked-check">{selected?.id === option.id ? <Check size={15} /> : index + 1}</span>
              <span className="ranked-name"><span>{option.kind === 'offer' ? '🤝' : '🏪'}</span><span><strong>{option.kind === 'offer' ? option.name : display(option.name)}</strong><small>{localizedSubtitle(option, bn)}</small></span></span>
              <span className="ranked-values"><span><small>{t('Price')}</small><strong>{money(option.pricePerKg)}/{bn ? 'কেজি' : 'kg'}</strong></span><span><small>{t('Costs')}</small><strong>{money(option.costs)}</strong></span><span className="ranked-net"><small>{t('Est. net')}</small><strong>{money(option.net)}</strong></span></span>
              {index === 0 && <Badge tone="lime" className="best-tag">{t('Highest est. net')}</Badge>}
              {option.eligible === false && <Badge tone="amber" className="quantity-tag">{t('Group quantity needed')}</Badge>}
            </button>)}</div>
          </Card>

          {selected && calculation && <Card className="calculator-card">
            <div className="calculator-heading"><div><Badge tone={selected.kind === 'offer' ? 'blue' : 'green'}>{selected.kind === 'offer' ? t('Direct buyer') : localizedStatus(selected.priceType, bn)}</Badge><h2>{selected.name}</h2><p>{selectedSource}</p></div><WalletCards size={24} /></div>
            <div className="calc-equation"><div><span>{t('Sale value')}</span><strong>{money(calculation.saleValue)}</strong><small>{kg(listing.quantityKg)} × {money(selected.pricePerKg)}</small></div><b>−</b><div><span>{t('Selling costs')}</span><strong>{money(calculation.totalCosts)}</strong><small>{t('Your editable estimate')}</small></div><b>=</b><div className="net-result"><span>{t('Estimated net')}</span><strong>{money(calculation.net)}</strong><small>{money(calculation.net / listing.quantityKg)}/{bn ? 'কেজি কার্যকর' : 'kg effective'}</small></div></div>
            <div className="cost-editor"><div className="cost-title"><h3>{t('Your cost estimate')}</h3><span>{t('Edit any amount')}</span></div><div className="cost-grid">{Object.entries(costLabels).map(([key, label]) => <Field label={t(label)} key={key}><div className="money-input"><span>{bn ? '৳' : 'Tk'}</span><Input type="number" min="0" value={costs[key] ?? 0} onChange={(event) => updateCost(key, event.target.value)} /></div></Field>)}</div></div>
            <p className="calculator-note"><Info size={14} /> {localizedNote(localizeMessage(language, selected.note), bn)}</p>
            {selectedOffer &&             <div className="offer-quick-terms"><div><Truck size={16} /><span><small>{t('Transport')}</small><strong>{t(selectedOffer.transportBy === 'buyer' ? 'Buyer responsible' : 'Farmer responsible')}</strong></span></div><div><Clock3 size={16} /><span><small>{t('Payment')}</small><strong>{display(selectedOffer.paymentTimeline)}</strong></span></div><div><PackageCheck size={16} /><span><small>{t('Quantity')}</small><strong>{kg(selectedOffer.minQuantityKg)}–{kg(selectedOffer.maxQuantityKg)}</strong></span></div></div>}
            {selectedOffer ? <div className="calc-actions"><Button variant="secondary" onClick={() => setModal({ type: 'negotiate', offer: selectedOffer })}>{t('Negotiate')}</Button><Button icon={Handshake} onClick={() => setModal({ type: 'accept', offer: selectedOffer, listing, costs, calculation })}>{t('Review & accept')}</Button></div> : <Button variant="secondary" className="full-width" onClick={() => navigate('prices')}>{t('Check market source & update time')}</Button>}
          </Card>}
        </div>

        {selectedOffer && <Card className="terms-card"><SectionTitle title={t('Exact offer terms')} subtitle={t('An offer is not a completed sale until both parties confirm the agreed terms')} action={<Badge tone="amber" dot>{t('Unverified submission')}</Badge>} />
          <div className="terms-grid"><div><span>{t('Quality requirement')}</span><strong>{t('Grade')} {selectedOffer.grade} · {display(selectedOffer.variety)} {t('variety')}</strong></div><div><span>{t('Collection')}</span><strong>{display(selectedOffer.collectionLocation)}</strong></div><div><span>{t('Payment method')}</span><strong>{display(selectedOffer.paymentMethod)}</strong></div><div><span>{t('Payment timeline')}</span><strong>{display(selectedOffer.paymentTimeline)}</strong></div><div><span>{t('Offer valid until')}</span><strong>{localizedDate(selectedOffer.validUntil, bn)}</strong></div><div><span>{t('Additional conditions')}</span><strong>{display(selectedOffer.conditions)}</strong></div></div>
          <Notice tone="info">{t('Buyer interest and match scores do not guarantee a purchase. Final weight, grade, deductions and payment should be recorded after the transaction.')}</Notice>
        </Card>}

        <Card><SectionTitle title={t('Net proceeds at a glance')} subtitle={t('Uses the default cost estimates, before your edits')} /><div className="table-scroll"><table className="payout-table"><thead><tr><th>{t('Buyer / market')}</th><th>{t('Paid when / how')}</th><th>{t('Estimated net')}</th></tr></thead><tbody>{options.slice(0, 4).map((option) => <tr key={option.id}><td><strong>{option.name}</strong></td><td>{option.kind === 'offer' ? `${display(option.paymentTimeline)} · ${display(option.paymentMethod)}` : t('Not stated — confirm payment method and timing')}</td><td><strong>{money(option.net)}</strong></td></tr>)}</tbody></table></div></Card>
      </>}
    </div>
  );
}