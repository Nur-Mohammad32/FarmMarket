import { BadgeCheck, CircleDollarSign, FileText, ShieldCheck, UsersRound } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Card, Notice, PageHeader, SectionTitle } from '../components/UI';
import { localizeMessage, money } from '../utils';

const illustrativeBuyers = [
  { name: 'FreshMart Sourcing', type: 'Supershop sourcing team', status: 'Pending review' },
  { name: 'Green Basket Foods', type: 'Restaurant supplier', status: 'Verified' },
  { name: 'Bengal Food Processing', type: 'Food processor', status: 'Pending review' }
];

const illustrativeInvoices = [
  { buyer: 'Green Basket Foods', month: 'November 2026', sales: 12, amount: 3240, status: 'Due 7 Dec' },
  { buyer: 'FreshMart Sourcing', month: 'November 2026', sales: 8, amount: 2160, status: 'Paid' },
  { buyer: 'Bengal Food Processing', month: 'November 2026', sales: 5, amount: 1350, status: 'Overdue' }
];

export default function Admin() {
  const { language } = useApp();
  const bn = language === 'bn';
  return <div className="page admin-page">
    <PageHeader eyebrow={bn ? 'প্ল্যাটফর্ম পরিচালনা' : 'Platform operations'} title={bn ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Admin dashboard'} description={bn ? 'পাইলট বাজারের সারসংক্ষেপ দেখুন।' : 'Review the pilot marketplace at a glance.'} />
    <Notice title={bn ? 'উদাহরণভিত্তিক ডেমো তথ্য' : 'Illustrative demo data'}>{bn ? 'এই সংখ্যা ও রেকর্ডগুলো উদাহরণ মাত্র। এই ড্যাশবোর্ড পরিচয় যাচাই, বিলিং বা পেমেন্ট ব্যবস্থার সঙ্গে সংযুক্ত নয়।' : 'These figures and records are examples only. This dashboard is not connected to verification, billing, or payment systems.'}</Notice>
    <div className="admin-kpis">
      <Card><span><UsersRound size={19} /></span><div><small>{bn ? 'কৃষক' : 'Farmers'}</small><strong>{bn ? '২,৫০০' : '2,500'}</strong></div></Card>
      <Card><span><BadgeCheck size={19} /></span><div><small>{bn ? 'যাচাইকৃত ক্রেতা' : 'Verified buyers'}</small><strong>{bn ? '১৮' : '18'}</strong></div></Card>
      <Card><span><CircleDollarSign size={19} /></span><div><small>{bn ? 'এই মাসের মোট বিক্রয়মূল্য' : 'GMV this month'}</small><strong>{money(1080000)}</strong></div></Card>
      <Card><span><FileText size={19} /></span><div><small>{bn ? 'এই মাসের ফি' : 'Fees this month'}</small><strong>{money(16200)}</strong></div></Card>
    </div>
    <div className="admin-sections">
      <Card className="admin-list-card">
        <SectionTitle title={bn ? 'ক্রেতা যাচাই' : 'Buyer verification'} subtitle={bn ? 'উদাহরণভিত্তিক পর্যালোচনা তালিকা' : 'Illustrative review queue'} />
        <div className="admin-list">{illustrativeBuyers.map((buyer) => <div className="admin-list-row" key={buyer.name}><span className="admin-list-icon"><ShieldCheck size={17} /></span><span className="admin-list-copy"><strong>{buyer.name}</strong><small>{bn ? localizeMessage(language, buyer.type) : buyer.type}</small></span><Badge tone={buyer.status === 'Verified' ? 'green' : 'amber'}>{bn ? (buyer.status === 'Verified' ? 'যাচাইকৃত' : 'পর্যালোচনা বাকি') : buyer.status}</Badge></div>)}</div>
      </Card>
      <Card className="admin-list-card">
        <SectionTitle title={bn ? 'ক্রেতার চালান' : 'Buyer invoices'} subtitle={bn ? 'উদাহরণভিত্তিক মাসিক ফি-রেকর্ড' : 'Illustrative monthly fee records'} />
        <div className="admin-list">{illustrativeInvoices.map((invoice) => <div className="admin-list-row" key={invoice.buyer}><span className="admin-list-icon"><FileText size={17} /></span><span className="admin-list-copy"><strong>{invoice.buyer}</strong><small>{bn ? 'নভেম্বর ২০২৬' : invoice.month} · {bn ? `${invoice.sales.toLocaleString('bn-BD')}টি সম্পন্ন বিক্রি` : `${invoice.sales} completed sales`}</small></span><span className="admin-invoice-total"><strong>{money(invoice.amount)}</strong><small>{bn ? ({ 'Due 7 Dec': '৭ ডিসেম্বরের মধ্যে বাকি', Paid: 'পরিশোধিত', Overdue: 'মেয়াদোত্তীর্ণ' })[invoice.status] : invoice.status}</small></span></div>)}</div>
      </Card>
    </div>
  </div>;
}
