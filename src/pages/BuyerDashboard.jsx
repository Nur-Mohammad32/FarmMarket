import { useMemo, useState } from 'react';
import { MapPin, Search, Send } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Button, Empty, Input, Notice, PageHeader } from '../components/UI';
import { cropEmoji, kg, localizeMessage, money, shortDate, statusLabel } from '../utils';

export default function BuyerDashboard() {
  const { data, language, setModal, apiAction, refresh, toast } = useApp();
  const [query, setQuery] = useState('');
  const bn = language === 'bn';
  const listings = useMemo(() => data.listings.filter((listing) =>
    `${listing.crop} ${listing.variety} ${listing.grade} ${listing.location} ${listing.notes || ''}`.toLowerCase().includes(query.trim().toLowerCase())
  ), [data.listings, query]);
  const myOffers = useMemo(() => data.offers
    .filter((offer) => offer.createdByRole === 'buyer' && offer.createdById && offer.createdById === data.farmer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [data.offers, data.farmer.id]);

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
      title={bn ? 'কৃষিপণ্য খুঁজুন' : 'Find produce'}
      description={bn ? 'তালিকা দেখুন, শর্ত পর্যালোচনা করুন এবং কৃষকের কাছে প্রস্তাব পাঠান।' : 'Browse produce listings, review the details and send an offer to the farmer.'}
    />
    <Notice title={bn ? 'এই ব্রাউজারের স্থানীয় তথ্য' : 'Local listings'}>
      {bn
        ? 'এখানে দেখানো তালিকা ও প্রস্তাব এই ব্রাউজারেই সংরক্ষিত। অন্য ব্যবহারকারীর সঙ্গে তথ্য আদান-প্রদান হয় না। লেনদেনের আগে পরিচয় ও শর্ত সরাসরি যাচাই করুন।'
        : 'Listings and offers are stored in this browser and are not shared with other users. Verify identities and terms directly before trading.'}
    </Notice>

    <section className="buyer-section">
      <div className="section-title">
        <div><h2>{bn ? 'ফসলের তালিকা' : 'Produce listings'}</h2><p>{bn ? `${listings.length}টি তালিকা` : `${listings.length} listings`}</p></div>
        <label className="buyer-search"><Search size={16} /><Input aria-label={bn ? 'ফসল খুঁজুন' : 'Search listings'} placeholder={bn ? 'ফসল বা এলাকা খুঁজুন' : 'Search crop or location'} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      </div>
      {listings.length === 0
        ? <Empty icon="🔎" title={bn ? 'কোনো তালিকা পাওয়া যায়নি' : 'No listings found'}>{bn ? 'অন্য ফসল বা এলাকার নাম দিয়ে খুঁজুন।' : 'Try a different crop or location.'}</Empty>
        : <div className="buyer-listing-grid">{listings.map((listing) => <article className="card buyer-listing-card" key={listing.id}>
          <div className="buyer-listing-heading"><span className="buyer-crop-emoji">{cropEmoji(listing.crop)}</span><div><h3>{bn ? localizeMessage(language, listing.crop) : listing.crop}</h3><p>{listing.variety} · {listing.grade} {bn ? 'মান' : 'grade'}</p></div><Badge tone={listing.status === 'available' ? 'green' : 'amber'}>{statusLabel(listing.status)}</Badge></div>
          <div className="buyer-listing-facts">
            <div><span>{bn ? 'পরিমাণ' : 'Quantity'}</span><strong>{kg(listing.quantityKg)}</strong></div>
            <div><span>{bn ? 'প্রাপ্যতার তারিখ' : 'Available'}</span><strong>{shortDate(listing.availableDate)}</strong></div>
            <div><span>{bn ? 'অবস্থান' : 'Location'}</span><strong><MapPin size={13} />{listing.location}</strong></div>
          </div>
          {listing.notes && <p className="buyer-listing-notes">{listing.notes}</p>}
          <Button icon={Send} onClick={() => setModal({ type: 'offer', listing })}>{bn ? 'প্রস্তাব পাঠান' : 'Make an offer'}</Button>
        </article>)}</div>}
    </section>

    <section className="buyer-section">
      <div className="section-title"><div><h2>{bn ? 'আমার প্রস্তাব' : 'My offers'}</h2><p>{bn ? 'এই প্রোফাইল থেকে পাঠানো প্রস্তাব' : 'Offers sent from this profile'}</p></div></div>
      {myOffers.length === 0
        ? <Empty icon="🤝" title={bn ? 'এখনো কোনো প্রস্তাব পাঠানো হয়নি' : 'No offers sent yet'}>{bn ? 'তালিকা থেকে কৃষকের কাছে প্রস্তাব পাঠালে এখানে দেখা যাবে।' : 'Offers you send from a listing will appear here.'}</Empty>
        : <div className="buyer-offer-list">{myOffers.map((offer) => {
          const targetListing = data.listings.find((listing) => listing.id === offer.sellerListingId);
          const canWithdraw = ['active', 'negotiating'].includes(offer.status);
          return <article className="card buyer-offer-card" key={offer.id}>
            <div className="buyer-offer-summary"><span className="buyer-crop-emoji">{cropEmoji(offer.crop)}</span><div><h3>{offer.crop} · {money(offer.pricePerKg)}/{bn ? 'কেজি' : 'kg'}</h3><p>{kg(offer.minQuantityKg)}–{kg(offer.maxQuantityKg)}{targetListing ? ` · ${targetListing.location}` : ''}</p></div><Badge tone={offer.status === 'active' ? 'green' : 'neutral'}>{statusLabel(offer.status)}</Badge></div>
            <p>{bn ? 'প্রস্তাবের মেয়াদ' : 'Valid until'}: {shortDate(offer.validUntil)}</p>
            {canWithdraw && <Button variant="secondary" onClick={() => withdrawOffer(offer)}>{bn ? 'প্রত্যাহার করুন' : 'Withdraw offer'}</Button>}
          </article>;
        })}</div>}
    </section>
  </div>;
}
