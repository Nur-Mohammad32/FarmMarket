import { useMemo } from 'react';
import { ArrowRight, CalendarDays, Clock3, Handshake, MapPin, Package, Search, Sparkles, WalletCards } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Button, Card, Empty, Notice, PageHeader, SectionTitle } from '../components/UI';
import { cropEmoji, daysUntil, kg, localizeMessage, money, shortDate } from '../utils';

function listingReason(listing, interests, bn) {
  if (interests.some((crop) => crop.toLowerCase() === listing.crop.toLowerCase())) {
    return bn ? 'আপনার পছন্দের ফসলের সঙ্গে মিলেছে' : 'Matches a crop you are interested in';
  }
  const days = daysUntil(listing.availableDate);
  return bn
    ? `${days.toLocaleString('bn-BD')} দিনের মধ্যে সংগ্রহের জন্য প্রস্তুত`
    : `Expected to be ready in ${days} days`;
}

export default function BuyerHome() {
  const { data, language, navigate } = useApp();
  const bn = language === 'bn';
  const interests = useMemo(() => data.farmer.mainCrops || [], [data.farmer.mainCrops]);
  const myOffers = useMemo(() => data.offers
    .filter((offer) => offer.createdByRole === 'buyer' && offer.createdById === data.farmer.id)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt)), [data.offers, data.farmer.id]);
  const pendingCounterOffers = myOffers.filter((offer) => offer.status === 'negotiating');
  const acceptedOffers = myOffers.filter((offer) => offer.status === 'accepted');
  const recommendedLots = useMemo(() => [...data.listings]
    .filter((listing) => daysUntil(listing.availableDate) >= 0)
    .sort((left, right) => {
      const leftMatch = interests.some((crop) => crop.toLowerCase() === left.crop.toLowerCase()) ? 1 : 0;
      const rightMatch = interests.some((crop) => crop.toLowerCase() === right.crop.toLowerCase()) ? 1 : 0;
      return rightMatch - leftMatch || left.availableDate.localeCompare(right.availableDate);
    })
    .slice(0, 3), [data.listings, interests]);
  const incompleteTransactionData = bn
    ? 'এই ডেমোতে ক্রেতার সম্পন্ন অর্ডার বা পেমেন্টের তথ্য নেই। কোনো লেনদেন সম্পন্ন হয়েছে বলে দেখানো হচ্ছে না।'
    : 'This demo has no completed buyer orders or payment records. It does not imply that a transaction has completed.';

  const openLot = (listingId) => navigate('buyer-dashboard', { listingId });

  return <div className="page buyer-home">
    <PageHeader
      eyebrow={bn ? 'ক্রেতার কর্মক্ষেত্র' : 'Buyer workspace'}
      title={bn ? 'আপনার ক্রয় ড্যাশবোর্ড' : 'Your buying dashboard'}
      description={bn ? 'করণীয়, প্রাসঙ্গিক ফসলের লট ও প্রস্তাবের অবস্থা এক জায়গায় দেখুন।' : 'Review your next steps, relevant produce lots and offer activity in one place.'}
      actions={<><Button variant="secondary" disabled title={bn ? 'ডেমোতে এখনো চালু নয়' : 'Not available in this demo'}>{bn ? 'চাহিদা পোস্ট করুন · শিগগিরই' : 'Post demand · Coming soon'}</Button><Button icon={Search} onClick={() => navigate('buyer-dashboard')}>{bn ? 'লট খুঁজুন' : 'Find lots'}</Button></>}
    />

    <Notice title={bn ? 'স্থানীয় ডেমো তথ্য' : 'Local demo data'}>
      {bn
        ? 'তালিকা ও প্রস্তাব শুধু এই ব্রাউজারে থাকে; অন্য ব্যবহারকারী এগুলো দেখেন না।'
        : 'Listings and offers stay in this browser and are not shared with other users.'}
    </Notice>

    <div className="buyer-home-grid">
      <Card className="buyer-home-card buyer-home-actions">
        <SectionTitle title={bn ? 'এখনই করণীয়' : 'Needs action'} subtitle={bn ? 'আপনার প্রস্তাবের অপেক্ষমাণ ধাপ' : 'Pending steps for your offers'} />
        {pendingCounterOffers.length || acceptedOffers.length
          ? <div className="buyer-action-list">
            {pendingCounterOffers.slice(0, 2).map((offer) => <div className="buyer-action-item" key={offer.id}>
              <span className="buyer-home-icon amber"><Handshake size={18} /></span>
              <div><strong>{bn ? `${localizeMessage(language, offer.crop)} প্রস্তাবে পাল্টা দাম এসেছে` : `A counter-offer arrived for ${offer.crop}`}</strong><small>{bn ? 'পাল্টা দাম' : 'Counter price'}: {money(offer.negotiation?.proposedPrice || offer.pricePerKg)}/{bn ? 'কেজি' : 'kg'}</small></div>
              <Button size="sm" variant="secondary" onClick={() => navigate('buyer-offers')}>{bn ? 'দেখুন' : 'Review'}</Button>
            </div>)}
            {acceptedOffers.slice(0, 2).map((offer) => <div className="buyer-action-item" key={offer.id}>
              <span className="buyer-home-icon green"><CalendarDays size={18} /></span>
              <div><strong>{bn ? `${localizeMessage(language, offer.crop)} প্রস্তাব গৃহীত হয়েছে` : `Your ${offer.crop} offer was accepted`}</strong><small>{bn ? 'অর্ডার ও পিকআপের পরবর্তী ধাপ এখনো এই ডেমোতে নেই' : 'Order and pickup steps are not wired into this demo yet'}</small></div>
              <Button size="sm" variant="secondary" onClick={() => navigate('buyer-orders')}>{bn ? 'অবস্থা' : 'Status'}</Button>
            </div>)}
          </div>
          : <Empty icon="✓" title={bn ? 'এখন কোনো করণীয় নেই' : 'Nothing needs your attention'}>{bn ? 'আপনার প্রস্তাবের অবস্থা বদলালে এখানে দেখা যাবে।' : 'Updates to your offers will appear here.'}</Empty>}
      </Card>

      <Card className="buyer-home-card buyer-recommended">
        <SectionTitle
          title={bn ? 'আপনার জন্য সুপারিশ' : 'Recommended for you'}
          subtitle={bn ? 'ফসলের পছন্দ ও সংগ্রহের তারিখ অনুযায়ী সাজানো' : 'Ranked by crop interests and harvest date'}
          action={<Badge tone="lime"><Sparkles size={13} />{bn ? 'নিয়মভিত্তিক ডেমো' : 'Rule-based demo'}</Badge>}
        />
        {recommendedLots.length
          ? <div className="buyer-recommendation-list">{recommendedLots.map((listing) => <article className="buyer-recommendation" key={listing.id}>
            <span className="buyer-crop-emoji">{cropEmoji(listing.crop)}</span>
            <div className="buyer-recommendation-copy">
              <strong>{bn ? localizeMessage(language, listing.crop) : listing.crop} · {kg(listing.quantityKg)}</strong>
              <span><MapPin size={13} />{bn ? localizeMessage(language, listing.location) : listing.location} · {shortDate(listing.availableDate)}</span>
              <small>{listingReason(listing, interests, bn)}</small>
            </div>
            <Button size="sm" onClick={() => openLot(listing.id)}>{bn ? 'অফার দিন' : 'Make offer'}<ArrowRight size={14} /></Button>
          </article>)}</div>
          : <Empty icon="🌱" title={bn ? 'এখন কোনো আসন্ন লট নেই' : 'No upcoming lots yet'}>{bn ? 'নতুন ফসলের তালিকা এলে এখানে দেখা যাবে।' : 'New produce listings will appear here.'}</Empty>}
      </Card>

      <Card className="buyer-home-card">
        <SectionTitle title={bn ? 'এই মাস' : 'This month'} subtitle={bn ? 'সম্পন্ন অর্ডারের সারাংশ' : 'Completed order summary'} />
        <div className="buyer-month-stats">
          <div><span>{bn ? 'সম্পন্ন অর্ডার' : 'Completed orders'}</span><strong>{bn ? '০' : '0'}</strong></div>
          <div><span>{bn ? 'কেনা পণ্যের পরিমাণ' : 'Quantity purchased'}</span><strong>{kg(0)}</strong></div>
          <div><span>{bn ? 'প্ল্যাটফর্ম ফি' : 'Platform fees'}</span><strong>{money(0)}</strong></div>
        </div>
        <p className="buyer-home-footnote"><Package size={14} />{incompleteTransactionData}</p>
      </Card>

      <Card className="buyer-home-card">
        <SectionTitle title={bn ? 'আপনার পেমেন্ট রেকর্ড' : 'Your payment record'} subtitle={bn ? 'কৃষকদের কাছে সরাসরি পরিশোধ' : 'Payments are made directly to farmers'} />
        <div className="buyer-payment-summary">
          <span className="buyer-home-icon blue"><WalletCards size={19} /></span>
          <div><strong>{bn ? 'এখনো পেমেন্টের ইতিহাস নেই' : 'No payment history yet'}</strong><p>{bn ? 'অর্ডার ও পেমেন্ট রেকর্ড এই ডেমোতে এখনো চালু নয়।' : 'Order and payment tracking is not available in this demo yet.'}</p></div>
        </div>
        <p className="buyer-home-footnote"><Clock3 size={14} />{incompleteTransactionData}</p>
        <Button variant="secondary" onClick={() => navigate('buyer-orders')}>{bn ? 'অর্ডার ও পেমেন্ট দেখুন' : 'View orders & payments'}</Button>
      </Card>
    </div>
  </div>;
}
