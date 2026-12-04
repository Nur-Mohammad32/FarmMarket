import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, MapPin, Search, Send } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Button, Empty, Input, Modal, Notice, PageHeader } from '../components/UI';
import { cropEmoji, kg, localizeMessage, shortDate, statusLabel } from '../utils';

export default function BuyerDashboard() {
  const { data, language, setModal, pageParams } = useApp();
  const [query, setQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState(null);
  const bn = language === 'bn';
  const listings = useMemo(() => data.listings.filter((listing) =>
    `${listing.crop} ${listing.variety} ${listing.grade} ${listing.location} ${listing.notes || ''}`.toLowerCase().includes(query.trim().toLowerCase())
  ), [data.listings, query]);
  const feeRate = (crop) => /potato|sweet pumpkin|pumpkin/i.test(crop) ? 1 : /chilli|specialty/i.test(crop) ? 2 : 1.5;
  useEffect(() => {
    if (!pageParams.listingId) return;
    const listing = data.listings.find((item) => item.id === pageParams.listingId);
    if (listing) setSelectedListing(listing);
  }, [data.listings, pageParams.listingId]);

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
        <div><h2>{bn ? 'আসন্ন ফসলের লট' : 'Upcoming produce lots'}</h2><p>{bn ? `${listings.length}টি তালিকা` : `${listings.length} listings`}</p></div>
        <label className="buyer-search"><Search size={16} /><Input aria-label={bn ? 'ফসল খুঁজুন' : 'Search listings'} placeholder={bn ? 'ফসল বা এলাকা খুঁজুন' : 'Search crop or location'} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      </div>
      {listings.length === 0
        ? <Empty icon="🔎" title={bn ? 'কোনো তালিকা পাওয়া যায়নি' : 'No listings found'}>{bn ? 'অন্য ফসল বা এলাকার নাম দিয়ে খুঁজুন।' : 'Try a different crop or location.'}</Empty>
        : <div className="buyer-listing-grid">{listings.map((listing) => <article className="card buyer-listing-card" key={listing.id}>
          <div className="buyer-listing-heading"><span className="buyer-crop-emoji">{cropEmoji(listing.crop)}</span><div><h3>{bn ? localizeMessage(language, listing.crop) : listing.crop}</h3><p>{bn ? localizeMessage(language, listing.variety) : listing.variety} · {listing.grade} {bn ? 'মান' : 'grade'}</p></div><Badge tone={listing.status === 'available' ? 'green' : 'amber'}>{statusLabel(listing.status)}</Badge></div>
          <div className="buyer-listing-facts">
            <div><span>{bn ? 'পরিমাণ' : 'Quantity'}</span><strong>{kg(listing.quantityKg)}</strong></div>
            <div><span>{bn ? 'প্রাপ্যতার তারিখ' : 'Available'}</span><strong>{shortDate(listing.availableDate)}</strong></div>
            <div><span>{bn ? 'অবস্থান' : 'Location'}</span><strong><MapPin size={13} />{bn ? localizeMessage(language, listing.location) : listing.location}</strong></div>
          </div>
          {listing.notes && <p className="buyer-listing-notes">{bn ? localizeMessage(language, listing.notes) : listing.notes}</p>}
          <Button variant="secondary" onClick={() => setSelectedListing(listing)}>{bn ? 'লটের বিবরণ' : 'View lot details'} <ArrowRight size={15} /></Button>
        </article>)}</div>}
    </section>

    {selectedListing && <Modal open onClose={() => setSelectedListing(null)} title={bn ? 'লটের বিবরণ' : 'Lot details'} subtitle={`${bn ? localizeMessage(language, selectedListing.crop) : selectedListing.crop} · ${kg(selectedListing.quantityKg)}`} footer={<><Button variant="secondary" onClick={() => setSelectedListing(null)}>{bn ? 'বন্ধ করুন' : 'Close'}</Button><Button icon={Send} onClick={() => { setSelectedListing(null); setModal({ type: 'offer', listing: selectedListing }); }}>{bn ? 'প্রস্তাব পাঠান' : 'Make an offer'}</Button></>}>
      <div className="buyer-lot-detail-card">
        <div className="buyer-lot-detail-heading"><span className="buyer-crop-emoji">{cropEmoji(selectedListing.crop)}</span><div><h3>{bn ? localizeMessage(language, selectedListing.crop) : selectedListing.crop} · {bn ? localizeMessage(language, selectedListing.variety) : selectedListing.variety}</h3><p>{selectedListing.grade} {bn ? 'মান' : 'grade'} · {shortDate(selectedListing.availableDate)} · {bn ? localizeMessage(language, selectedListing.location) : selectedListing.location}</p></div></div>
        <p>{selectedListing.notes ? (bn ? localizeMessage(language, selectedListing.notes) : selectedListing.notes) : (bn ? 'কৃষক অতিরিক্ত বিবরণ দেননি।' : 'No additional lot notes were provided.')}</p>
        <Notice title={bn ? 'সম্পন্ন বিক্রিতে সার্ভিস ফি' : 'Completed-sale service fee'}>{bn ? `${localizeMessage(language, selectedListing.crop)}: ${feeRate(selectedListing.crop).toLocaleString('bn-BD')}%। বিক্রি সম্পন্ন না হলে কোনো ফি নেই।` : `${selectedListing.crop}: ${feeRate(selectedListing.crop)}% of a completed sale. No sale, no fee.`}</Notice>
      </div>
    </Modal>}

  </div>;
}
