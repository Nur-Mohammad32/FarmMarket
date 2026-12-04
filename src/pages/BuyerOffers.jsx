import { useMemo } from 'react';
import { useApp } from '../context';
import { Badge, Button, Empty, Notice, PageHeader } from '../components/UI';
import { cropEmoji, kg, localizeMessage, money, shortDate, statusLabel } from '../utils';

export default function BuyerOffers() {
  const { data, language, apiAction, refresh, toast, navigate } = useApp();
  const bn = language === 'bn';
  const myOffers = useMemo(() => data.offers
    .filter((offer) => offer.createdByRole === 'buyer' && offer.createdById === data.farmer.id)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt)), [data.offers, data.farmer.id]);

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
    />
    <Notice title={bn ? 'স্থানীয় ডেমো তথ্য' : 'Local demo data'}>
      {bn
        ? 'প্রস্তাব ও অবস্থা এই ব্রাউজারেই থাকে; অন্য ব্যবহারকারীর সঙ্গে শেয়ার হয় না। পাল্টা প্রস্তাবে উত্তর ও ধাপভিত্তিক অবস্থা এখনো চালু নয়।'
        : 'Offers and statuses stay in this browser and are not shared with other users. Counter-offer replies and status steps are not available yet.'}
    </Notice>
    <section className="buyer-section">
      {myOffers.length === 0
        ? <Empty icon="🤝" title={bn ? 'এখনো কোনো প্রস্তাব পাঠানো হয়নি' : 'No offers sent yet'} action={<Button variant="secondary" onClick={() => navigate('buyer-dashboard')}>{bn ? 'লট খুঁজুন' : 'Find lots'}</Button>}>
          {bn ? 'লট থেকে কৃষকের কাছে প্রস্তাব পাঠালে এখানে দেখা যাবে।' : 'Offers you send from a lot will appear here.'}
        </Empty>
        : <div className="buyer-offer-list">{myOffers.map((offer) => {
          const targetListing = data.listings.find((listing) => listing.id === offer.sellerListingId);
          const canWithdraw = ['active', 'negotiating'].includes(offer.status);
          return <article className="card buyer-offer-card" key={offer.id}>
            <div className="buyer-offer-summary">
              <span className="buyer-crop-emoji">{cropEmoji(offer.crop)}</span>
              <div><h3>{bn ? localizeMessage(language, offer.crop) : offer.crop} · {money(offer.pricePerKg)}/{bn ? 'কেজি' : 'kg'}</h3><p>{kg(offer.minQuantityKg)}–{kg(offer.maxQuantityKg)}{targetListing ? ` · ${bn ? localizeMessage(language, targetListing.location) : targetListing.location}` : ''}</p></div>
              <Badge tone={offer.status === 'active' ? 'green' : 'neutral'}>{statusLabel(offer.status)}</Badge>
            </div>
            <p>{bn ? 'প্রস্তাবের মেয়াদ' : 'Valid until'}: {shortDate(offer.validUntil)}</p>
            {canWithdraw && <Button variant="secondary" onClick={() => withdrawOffer(offer)}>{bn ? 'প্রত্যাহার করুন' : 'Withdraw offer'}</Button>}
          </article>;
        })}</div>}
    </section>
  </div>;
}
