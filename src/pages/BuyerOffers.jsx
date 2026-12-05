import { useMemo } from 'react';
import { useApp } from '../context';
import { Badge, Button, Notice, PageHeader } from '../components/UI';
import { cropEmoji, kg, localizeMessage, money, shortDate, statusLabel } from '../utils';

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const sampleOffers = [
  { id: 'sample-tomato-offer-1', crop: 'Tomato', pricePerKg: 30, minQuantityKg: 200, maxQuantityKg: 500, sellerListingId: 'listing-tomato', validUntil: daysFromNow(4), status: 'active', isSample: true },
  { id: 'sample-potato-offer', crop: 'Potato', pricePerKg: 24, minQuantityKg: 300, maxQuantityKg: 800, sellerListingId: 'listing-potato', validUntil: daysFromNow(6), status: 'active', isSample: true },
  { id: 'sample-tomato-offer-2', crop: 'Tomato', pricePerKg: 32, minQuantityKg: 100, maxQuantityKg: 300, sellerListingId: 'listing-tomato', validUntil: daysFromNow(3), status: 'active', isSample: true }
];

export default function BuyerOffers() {
  const { data, language, apiAction, refresh, toast, navigate } = useApp();
  const bn = language === 'bn';
  const myOffers = useMemo(() => data.offers
    .filter((offer) => offer.createdByRole === 'buyer' && offer.createdById === data.farmer.id)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt)), [data.offers, data.farmer.id]);
  const showingSamples = myOffers.length === 0;
  const offersToShow = showingSamples ? sampleOffers : myOffers;

  const withdrawOffer = async (offer) => {
    if (!confirm(bn ? 'এই প্রস্তাবটি প্রত্যাহার করবেন?' : 'Withdraw this offer?')) return;
    try {
      await apiAction('offer:withdraw', offer.id);
      await refresh();
      toast(bn ? 'প্রস্তাব প্রত্যাহার করা হয়েছে' : 'Offer withdrawn', 'success');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  return <div className="page buyer-dashboard">
    <PageHeader
      eyebrow={bn ? 'ক্রেতার কর্মক্ষেত্র' : 'Buyer workspace'}
      title={bn ? 'আমার অফার' : 'My offers'}
      description={bn ? 'এই প্রোফাইল থেকে পাঠানো প্রস্তাবের অবস্থা দেখুন।' : 'Track offers sent from this profile.'}
      actions={<Button variant="secondary" onClick={() => navigate('buyer-dashboard')}>{bn ? 'লট খুঁজুন' : 'Find lots'}</Button>}
    />
    <Notice title={bn ? 'স্থানীয় ডেমো তথ্য' : 'Local demo data'}>
      {showingSamples
        ? (bn
          ? 'নিচের নমুনা প্রস্তাবগুলো শুধু প্রদর্শনের জন্য; কোনো কৃষকের কাছে পাঠানো হয়নি। আসল প্রস্তাব পাঠাতে লট খুঁজুন।'
          : 'These sample offers are for display only and have not been sent to any farmer. Find lots to send a real offer.')
        : bn
        ? 'প্রস্তাব ও অবস্থা এই ব্রাউজারেই থাকে; অন্য ব্যবহারকারীর সঙ্গে শেয়ার হয় না। পাল্টা প্রস্তাবে উত্তর ও ধাপভিত্তিক অবস্থা এখনো চালু নয়।'
        : 'Offers and statuses stay in this browser and are not shared with other users. Counter-offer replies and status steps are not available yet.'}
    </Notice>
    <section className="buyer-section">
      <div className="buyer-offer-list">{offersToShow.map((offer) => {
          const targetListing = data.listings.find((listing) => listing.id === offer.sellerListingId);
          const canWithdraw = !offer.isSample && ['active', 'negotiating'].includes(offer.status);
          return <article className="card buyer-offer-card" key={offer.id}>
            <div className="buyer-offer-summary">
              <span className="buyer-crop-emoji">{cropEmoji(offer.crop)}</span>
              <div><h3>{bn ? localizeMessage(language, offer.crop) : offer.crop} · {money(offer.pricePerKg)}/{bn ? 'কেজি' : 'kg'}</h3><p>{kg(offer.minQuantityKg)}–{kg(offer.maxQuantityKg)}{targetListing ? ` · ${bn ? localizeMessage(language, targetListing.location) : targetListing.location}` : ''}</p></div>
              <Badge tone={offer.isSample ? 'amber' : offer.status === 'active' ? 'green' : 'neutral'}>{offer.isSample ? (bn ? 'নমুনা · পাঠানো হয়নি' : 'Sample · not sent') : statusLabel(offer.status)}</Badge>
            </div>
            <p>{bn ? 'প্রস্তাবের মেয়াদ' : 'Valid until'}: {shortDate(offer.validUntil)}</p>
            {canWithdraw && <Button variant="secondary" onClick={() => withdrawOffer(offer)}>{bn ? 'প্রত্যাহার করুন' : 'Withdraw offer'}</Button>}
      </article>;
      })}</div>
    </section>
  </div>;
}
