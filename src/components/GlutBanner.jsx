import { AlertTriangle } from 'lucide-react';
import { Badge, Button, Card } from './UI';

const copy = {
  en: {
    label: 'Based on platform listings',
    title: 'Tomato listings near you for the week of 15 Jan are about 3× usual',
    description: 'Listings can be incomplete; this is not a market-wide forecast.',
    buyers: 'Find a buyer early',
    stagger: 'Stagger the harvest',
    storage: 'Check storage'
  },
  bn: {
    label: 'প্ল্যাটফর্মের তালিকার ভিত্তিতে',
    title: '১৫ জানুয়ারির সপ্তাহে আপনার কাছাকাছি টমেটোর তালিকা স্বাভাবিকের প্রায় ৩ গুণ',
    description: 'তালিকার তথ্য অসম্পূর্ণ হতে পারে; এটি পুরো বাজারের পূর্বাভাস নয়।',
    buyers: 'আগে থেকেই ক্রেতা খুঁজুন',
    stagger: 'ধাপে ধাপে ফসল তুলুন',
    storage: 'সংরক্ষণের ব্যবস্থা দেখুন'
  }
};

export default function GlutBanner({ language, navigate }) {
  const text = copy[language === 'bn' ? 'bn' : 'en'];
  return (
    <Card className="glut-banner">
      <div className="glut-copy">
        <Badge tone="amber"><AlertTriangle size={13} /> {text.label}</Badge>
        <h2>{text.title}</h2>
        <p>{text.description}</p>
      </div>
      <div className="glut-actions">
        <Button size="sm" onClick={() => navigate('buyers')}>{text.buyers}</Button>
        <Button size="sm" variant="secondary" onClick={() => navigate('planner')}>{text.stagger}</Button>
        <Button size="sm" variant="secondary" onClick={() => navigate('storage')}>{text.storage}</Button>
      </div>
    </Card>
  );
}
