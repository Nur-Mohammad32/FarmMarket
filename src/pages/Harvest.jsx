import { Plus, MapPin, CalendarDays, Package, Sprout, Pencil, Trash2, Scale, Handshake, MoreHorizontal, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Button, Card, Empty, Notice, PageHeader, Progress, SectionTitle } from '../components/UI';
import GlutBanner from '../components/GlutBanner';
import { api } from '../api';
import { cropEmoji, daysUntil, kg, localizeMessage, shortDate, statusLabel } from '../utils';

const bnCopy = {
  'My farm': 'আমার খামার',
  'Crop listings': 'ফসলের তালিকা',
  'Keep your crop, quantity, grade and availability current. Buyers see the terms you choose to share.': 'ফসল, পরিমাণ, গ্রেড ও প্রাপ্যতার তথ্য হালনাগাদ রাখুন। ক্রেতারা আপনার শেয়ার করা শর্তগুলো দেখতে পাবেন।',
  'Add crop listing': 'ফসলের তালিকা যোগ করুন',
  'Active listings': 'সক্রিয় তালিকা',
  'Total listed volume': 'তালিকাভুক্ত মোট পরিমাণ',
  'Next availability': 'পরবর্তী প্রাপ্যতার তারিখ',
  'Open buyer offers': 'ক্রেতার সক্রিয় প্রস্তাব',
  'Not set': 'নির্ধারণ করা হয়নি',
  'No crop listings yet': 'এখনও কোনো ফসলের তালিকা নেই',
  'Create your first listing': 'আপনার প্রথম তালিকা তৈরি করুন',
  'Add your crop and expected harvest date to start comparing selling options.': 'বিক্রির বিকল্প তুলনা শুরু করতে ফসল ও সম্ভাব্য সংগ্রহের তারিখ যোগ করুন।',
  'Estimated quantity': 'আনুমানিক পরিমাণ',
  'Expected availability': 'সম্ভাব্য প্রাপ্যতার তারিখ',
  Location: 'অবস্থান',
  Grade: 'গ্রেড',
  condition: 'অবস্থা',
  'days until expected harvest': 'দিন পর ফসল সংগ্রহের সম্ভাব্য তারিখ',
  'Availability date has passed': 'প্রাপ্যতার তারিখ পেরিয়ে গেছে',
  'potential buyer': 'জন সম্ভাব্য ক্রেতা',
  'potential buyers': 'জন সম্ভাব্য ক্রেতা',
  'Relevance does not guarantee purchase': 'প্রাসঙ্গিকতা কেনার নিশ্চয়তা নয়',
  Edit: 'সম্পাদনা',
  'Compare options': 'বিকল্প তুলনা করুন',
  'Before collection': 'ফসল সংগ্রহের আগে',
  'A simple readiness checklist': 'প্রস্তুতির সহজ তালিকা',
  'Confirm crop condition': 'ফসলের অবস্থা নিশ্চিত করুন',
  'Update grade or quantity if anything changes.': 'কোনো পরিবর্তন হলে গ্রেড বা পরিমাণ হালনাগাদ করুন।',
  'Compare net proceeds': 'নিট প্রাপ্তি তুলনা করুন',
  'Include transport, fees and packaging.': 'পরিবহন, ফি ও প্যাকেজিংয়ের খরচ ধরুন।',
  'Review exact buyer terms': 'ক্রেতার সুনির্দিষ্ট শর্ত পর্যালোচনা করুন',
  'Check quality, deductions and payment time.': 'মান, কর্তন ও পরিশোধের সময় যাচাই করুন।',
  'Confirm collection plan': 'সংগ্রহের পরিকল্পনা নিশ্চিত করুন',
  'Recheck weather and transport before harvest.': 'ফসল সংগ্রহের আগে আবহাওয়া ও পরিবহন আবার যাচাই করুন।',
  'You stay in control': 'সিদ্ধান্ত আপনার হাতেই',
  'The app never forces a sale or harvest. An accepted offer is only an agreement until both parties confirm the final transaction.': 'ফার্মমার্কেট কখনো বিক্রি বা ফসল সংগ্রহে বাধ্য করে না। উভয় পক্ষ চূড়ান্ত লেনদেন নিশ্চিত না করা পর্যন্ত গৃহীত প্রস্তাবটি কেবল একটি সমঝোতা।',
  Delete: 'মুছে ফেলুন',
  Upcoming: 'আসন্ন',
  Available: 'প্রাপ্য',
  Active: 'সক্রিয়',
  'Crop listing deleted': 'ফসলের তালিকা মুছে ফেলা হয়েছে'
};

const localizedStatus = (value, bn) => {
  const label = statusLabel(value);
  return bn ? (bnCopy[label] || label) : label;
};
const localizedDate = (value, bn) => value
  ? new Date(`${String(value).slice(0, 10)}T12:00:00`).toLocaleDateString(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  : (bn ? bnCopy['Not set'] : shortDate(value));

export default function Harvest() {
  const { data, language, setModal, refresh, toast, navigate } = useApp();
  const bn = language === 'bn';
  const t = (value) => bn ? (bnCopy[value] || value) : value;
  const display = (value) => bn ? localizeMessage(language, value) : value;
  const totalQuantity = data.listings.reduce((sum, listing) => sum + Number(listing.quantityKg || 0), 0);
  const remove = async (listing) => {
    if (!confirm(bn ? `${listing.crop} ফসলের তালিকা মুছে ফেলবেন? এটি আর ফিরিয়ে আনা যাবে না।` : `Delete the ${listing.crop} listing? This cannot be undone.`)) return;
    try { await api.deleteListing(listing.id); await refresh(); toast(t('Crop listing deleted'), 'success'); } catch (error) { toast(localizeMessage(language, error.message), 'error'); }
  };
  return (
    <div className="page">
      <PageHeader eyebrow={t('My farm')} title={t('Crop listings')} description={t('Keep your crop, quantity, grade and availability current. Buyers see the terms you choose to share.')} actions={<Button icon={Plus} onClick={() => setModal({ type: 'listing' })}>{t('Add crop listing')}</Button>} />
      <GlutBanner language={language} navigate={navigate} />
      <div className="summary-strip"><div><span>{t('Active listings')}</span><strong>{data.listings.length}</strong></div><div><span>{t('Total listed volume')}</span><strong>{kg(totalQuantity)}</strong></div><div><span>{t('Next availability')}</span><strong>{data.listings.length ? localizedDate([...data.listings].sort((a,b) => a.availableDate.localeCompare(b.availableDate))[0].availableDate, bn) : t('Not set')}</strong></div><div><span>{t('Open buyer offers')}</span><strong>{data.offers.filter((offer) => offer.status === 'active').length}</strong></div></div>
      {!data.listings.length ? <Card><Empty icon="🌱" title={t('No crop listings yet')} action={<Button icon={Plus} onClick={() => setModal({ type: 'listing' })}>{t('Create your first listing')}</Button>}>{t('Add your crop and expected harvest date to start comparing selling options.')}</Empty></Card> : <div className="listing-layout">
        <div className="listing-cards">{data.listings.map((listing) => {
          const offers = data.offers.filter((offer) => offer.crop.toLowerCase() === listing.crop.toLowerCase() && offer.status === 'active');
          const days = daysUntil(listing.availableDate);
          return <Card className="listing-card" key={listing.id}>
            <div className="listing-top"><div className="crop-avatar">{cropEmoji(listing.crop)}</div><div className="listing-title"><div><Badge tone={listing.status === 'upcoming' ? 'green' : 'blue'} dot>{localizedStatus(listing.status, bn)}</Badge><button className="icon-btn" onClick={() => setModal({ type: 'listing', listing })} aria-label={bn ? `${display(listing.crop)} তালিকা সম্পাদনা করুন` : `Edit ${listing.crop} listing`}><MoreHorizontal size={19} /></button></div><h2>{display(listing.crop)}</h2><p>{display(listing.variety)} · {t('Grade')} {listing.grade}</p></div></div>
            <div className="listing-facts"><div><Package size={17} /><span><small>{t('Estimated quantity')}</small><strong>{kg(listing.quantityKg)}</strong></span></div><div><CalendarDays size={17} /><span><small>{t('Expected availability')}</small><strong>{localizedDate(listing.availableDate, bn)}</strong></span></div><div><MapPin size={17} /><span><small>{t('Location')}</small><strong>{listing.location}</strong></span></div></div>
            <div className="harvest-countdown"><div><span>{days >= 0 ? `${bn ? days.toLocaleString('bn-BD') : days} ${t('days until expected harvest')}` : t('Availability date has passed')}</span><strong>{display(listing.condition)} {t('condition')}</strong></div><Progress value={Math.max(4, 100 - Math.max(0, days) * 7)} /></div>
            {listing.notes && <p className="listing-notes">{display(listing.notes)}</p>}
            <div className="listing-interest"><div className="avatar-stack"><span>FM</span><span>GB</span><span>BJ</span></div><p><strong>{bn ? offers.length.toLocaleString('bn-BD') : offers.length} {t(offers.length === 1 ? 'potential buyer' : 'potential buyers')}</strong><small>{t('Relevance does not guarantee purchase')}</small></p></div>
            <div className="listing-actions"><Button variant="secondary" icon={Pencil} onClick={() => setModal({ type: 'listing', listing })}>{t('Edit')}</Button><Button icon={Scale} onClick={() => navigate('compare', { listingId: listing.id })}>{t('Compare options')}</Button><button className="delete-btn" onClick={() => remove(listing)} aria-label={bn ? `${listing.crop} তালিকা মুছে ফেলুন` : `Delete ${listing.crop}`} title={t('Delete')}><Trash2 size={17} /></button></div>
          </Card>;
        })}</div>
        <aside className="listing-sidebar"><Card className="next-steps"><SectionTitle title={t('Before collection')} subtitle={t('A simple readiness checklist')} /><ul><li><CheckCircle2 size={18} /><div><strong>{t('Confirm crop condition')}</strong><span>{t('Update grade or quantity if anything changes.')}</span></div></li><li><span className="step-number">2</span><div><strong>{t('Compare net proceeds')}</strong><span>{t('Include transport, fees and packaging.')}</span></div></li><li><span className="step-number">3</span><div><strong>{t('Review exact buyer terms')}</strong><span>{t('Check quality, deductions and payment time.')}</span></div></li><li><span className="step-number">4</span><div><strong>{t('Confirm collection plan')}</strong><span>{t('Recheck weather and transport before harvest.')}</span></div></li></ul></Card><Notice title={t('You stay in control')}>{t('The app never forces a sale or harvest. An accepted offer is only an agreement until both parties confirm the final transaction.')}</Notice></aside>
      </div>}
    </div>
  );
}