import { useApp } from '../context';
import { Button, Empty, Notice, PageHeader } from '../components/UI';

export default function BuyerOrders() {
  const { language, navigate } = useApp();
  const bn = language === 'bn';
  return <div className="page buyer-dashboard">
    <PageHeader
      eyebrow={bn ? 'ক্রেতার কর্মক্ষেত্র' : 'Buyer workspace'}
      title={bn ? 'অর্ডার ও পেমেন্ট' : 'Orders & payments'}
      description={bn ? 'পিকআপ, ওজন, কর্তন ও পেমেন্টের রেকর্ড এখানে থাকবে।' : 'Pickup, final weight, deductions and payment records will appear here.'}
    />
    <Notice title={bn ? 'এই ডেমোতে চালু নয়' : 'Not available in this demo'}>
      {bn
        ? 'অর্ডার সম্পন্ন করা, পিকআপ নিশ্চিত করা বা পেমেন্ট রেকর্ড করার ব্যবস্থা এখনো নেই। সরাসরি লেনদেনের আগে কৃষকের সঙ্গে সব শর্ত নিশ্চিত করুন।'
        : 'Completing orders, confirming pickups and recording payments are not implemented yet. Confirm all terms directly with the farmer before trading.'}
    </Notice>
    <Empty icon="🧾" title={bn ? 'এখনো কোনো অর্ডার রেকর্ড নেই' : 'No order records yet'} action={<Button variant="secondary" onClick={() => navigate('buyer-dashboard')}>{bn ? 'লট খুঁজুন' : 'Find lots'}</Button>}>
      {bn ? 'এই প্রোটোটাইপে কোনো ক্রয় বা পেমেন্ট সম্পন্ন হয়েছে বলে দেখানো হয় না।' : 'This prototype does not represent any completed purchases or payments.'}
    </Empty>
  </div>;
}
