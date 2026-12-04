import { AlertTriangle, ArrowRight, Sprout } from 'lucide-react';
import { useApp } from '../context';
import { Button, Card } from '../components/UI';
import { cropEmoji, daysUntil, kg, localizeMessage, money, relativeTime, shortDate } from '../utils';

export default function Dashboard() {
  const { data, language, navigate, setModal } = useApp();
  const bn = language === 'bn';
  const listing = data.listings[0];
  const bestOffer = (data.comparison || [])
    .filter((option) => option.kind === 'offer' && data.offers.some((offer) => offer.id === option.id && offer.status === 'active'))
    .sort((left, right) => right.net - left.net)[0];
  const alert = data.notifications.find((item) => item.type === 'glut')
    || data.notifications.find((item) => item.type === 'weather');
  const price = data.prices.find((item) => item.crop.toLowerCase() === listing?.crop.toLowerCase());

  if (!listing) {
    return <div className="page farmer-home farmer-home-empty">
      <Button className="farmer-home-primary" icon={Sprout} onClick={() => setModal({ type: 'listing' })}>{bn ? 'ফসল বিক্রি করুন' : 'Sell your crop'}</Button>
    </div>;
  }

  return <div className="page farmer-home">
    <header className="farmer-home-heading">
      <p>{bn ? 'আপনার পরের কাজ' : 'Your next step'}</p>
      <h1>{bn ? 'হোম' : 'Home'}</h1>
    </header>
    <div className="farmer-home-cards">
      <Card className="farmer-home-card crop-summary">
        <div className="farmer-home-card-heading"><span className="farmer-home-icon">{cropEmoji(listing.crop)}</span><div><h2>{bn ? 'আমার ফসল' : 'My crop'}</h2><p>{bn ? localizeMessage(language, listing.crop) : listing.crop}</p></div></div>
        <strong className="farmer-home-value">{kg(listing.quantityKg)}</strong>
        <p className="farmer-home-detail">{bn ? `${daysUntil(listing.availableDate).toLocaleString('bn-BD')} দিন পরে তোলা হবে` : `Harvest in ${daysUntil(listing.availableDate)} days`} · {shortDate(listing.availableDate)}</p>
        <span className="farmer-home-status">{bn ? `${data.offers.filter((offer) => offer.status === 'active' && offer.crop === listing.crop).length.toLocaleString('bn-BD')}টি অফার এসেছে` : `${data.offers.filter((offer) => offer.status === 'active' && offer.crop === listing.crop).length} offers received`}</span>
      </Card>

      <Card className="farmer-home-card best-offer-summary">
        <div className="farmer-home-card-heading"><span className="farmer-home-icon">🤝</span><div><h2>{bn ? 'সেরা অফার' : 'Best offer'}</h2><p>{bestOffer?.name || (bn ? 'সক্রিয় ক্রেতার প্রস্তাব' : 'Active buyer offer')}</p></div></div>
        {bestOffer ? <><strong className="farmer-home-value">{bn ? 'হাতে থাকবে ' : 'Net estimate '}{money(bestOffer.net)}</strong><p className="farmer-home-detail">{bn ? 'আনুমানিক খরচ বাদে' : 'after estimated costs'} · {bn ? localizeMessage(language, bestOffer.paymentTimeline) : bestOffer.paymentTimeline}</p></>
          : <><strong className="farmer-home-no-offer">{bn ? 'এখনো অফার আসেনি' : 'No offers yet'}</strong><p className="farmer-home-detail">{price ? `${money(price.price)}/${bn ? 'কেজি' : 'kg'} · ${price.source} · ${relativeTime(price.updatedAt)}` : (bn ? 'আজকের দাম পাওয়া যায়নি' : 'Today’s price is unavailable')}</p></>}
        <Button className="farmer-home-primary" onClick={() => navigate('buyers')}>{bn ? 'অফার দেখুন' : 'View offers'} <ArrowRight size={16} /></Button>
      </Card>

      {alert && <Card className="farmer-home-card farmer-home-alert">
        <div className="farmer-home-card-heading"><span className="farmer-home-icon"><AlertTriangle size={20} /></span><div><h2>{bn ? 'সতর্কতা' : 'Alert'}</h2><p>{bn ? alert.titleBn || localizeMessage(language, alert.title) : alert.title}</p></div></div>
        <p className="farmer-home-detail">{bn ? alert.bodyBn || localizeMessage(language, alert.body) : alert.body}</p>
      </Card>}
    </div>
  </div>;
}
