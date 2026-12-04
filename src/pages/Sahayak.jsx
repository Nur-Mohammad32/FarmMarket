import { useState } from 'react';
import { CheckCircle2, ClipboardList, UserPlus } from 'lucide-react';
import { useApp } from '../context';
import { Badge, Button, Card, Field, Input, Notice, PageHeader, Select } from '../components/UI';
import { kg, localizeMessage, shortDate } from '../utils';

const initialFarmers = [
  { id: 'farmer-rahima', name: 'Rahima Begum', phone: '017•• ••• 219', location: 'Narendrapur, Jashore' },
  { id: 'farmer-karim', name: 'Abdul Karim', phone: '017•• ••• 408', location: 'Jashore Sadar' }
];

const initialPickups = [
  { id: 'pickup-1', farmerName: 'Rahima Begum', crop: 'Tomato', pickupDate: '2026-12-12', weightKg: 480, grade: 'A', enteredBy: 'Amina Begum' },
  { id: 'pickup-2', farmerName: 'Abdul Karim', crop: 'Potato', pickupDate: '2026-12-15', weightKg: 720, grade: 'B', enteredBy: 'Amina Begum' }
];

export default function Sahayak() {
  const { language } = useApp();
  const bn = language === 'bn';
  const [farmers, setFarmers] = useState(initialFarmers);
  const [pickups, setPickups] = useState(initialPickups);
  const [sahayakName, setSahayakName] = useState('Amina Begum');
  const [farmerForm, setFarmerForm] = useState({ name: '', phone: '', location: '' });
  const [pickupForm, setPickupForm] = useState({
    farmerId: initialFarmers[0].id,
    crop: 'Tomato',
    pickupDate: '2026-12-12',
    weightKg: '',
    grade: 'A'
  });

  const registerFarmer = (event) => {
    event.preventDefault();
    const farmer = { ...farmerForm, id: `farmer-${Date.now()}` };
    setFarmers((current) => [...current, farmer]);
    setFarmerForm({ name: '', phone: '', location: '' });
  };

  const recordPickup = (event) => {
    event.preventDefault();
    const farmer = farmers.find((item) => item.id === pickupForm.farmerId);
    if (!farmer) return;
    setPickups((current) => [{
      ...pickupForm,
      id: `pickup-${Date.now()}`,
      farmerName: farmer.name,
      weightKg: Number(pickupForm.weightKg),
      enteredBy: sahayakName || (bn ? 'মাঠ সহায়ক' : 'Field agent')
    }, ...current]);
    setPickupForm((current) => ({ ...current, weightKg: '' }));
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow={bn ? 'মাঠ সহায়তা' : 'Field operations'}
        title={bn ? 'সহায়ক মোড' : 'Sahayak (field agent) mode'}
        description={bn ? 'কৃষকের হয়ে তথ্য লিখুন; কৃষকের নিশ্চিতকরণ ছাড়া কোনো সংগ্রহ রেকর্ড চূড়ান্ত নয়।' : 'Enter information on a farmer’s behalf; pickup records remain pending until the farmer confirms.'}
      />
      <Notice tone="info" title={bn ? 'তথ্য সংরক্ষণ' : 'Data handling'}>
        {bn ? 'এখানে যোগ করা কৃষক ও সংগ্রহের তথ্য শুধু এই স্ক্রিনে থাকে; স্ক্রিন ছাড়লে তথ্য মুছে যাবে।' : 'Farmer and pickup entries stay on this screen only and are cleared when you leave it.'}
      </Notice>
      <div className="sahayak-grid">
        <Card>
          <div className="sahayak-section-heading"><UserPlus size={19} /><div><h2>{bn ? 'কৃষক নিবন্ধন করুন' : 'Register a farmer'}</h2><p>{bn ? 'কৃষকের অনুমতি নিয়ে তাঁর হয়ে প্রোফাইলের তথ্য লিখুন।' : 'Enter a profile on a farmer’s behalf with their permission.'}</p></div></div>
          <form className="sahayak-form" onSubmit={registerFarmer}>
            <Field label={bn ? 'কৃষকের নাম' : 'Farmer name'} required><Input required value={farmerForm.name} onChange={(event) => setFarmerForm((current) => ({ ...current, name: event.target.value }))} /></Field>
            <Field label={bn ? 'মোবাইল নম্বর' : 'Mobile number'} required><Input required value={farmerForm.phone} onChange={(event) => setFarmerForm((current) => ({ ...current, phone: event.target.value }))} /></Field>
            <Field label={bn ? 'গ্রাম / এলাকা' : 'Village / area'} required><Input required value={farmerForm.location} onChange={(event) => setFarmerForm((current) => ({ ...current, location: event.target.value }))} /></Field>
            <Button type="submit" icon={UserPlus}>{bn ? 'কৃষকের প্রোফাইল যোগ করুন' : 'Add farmer profile'}</Button>
          </form>
          <div className="sahayak-farmer-list">
            <strong>{bn ? 'কৃষক তালিকা' : 'Farmer roster'}</strong>
            {farmers.map((farmer) => <div key={farmer.id}><span>{farmer.name}<small>{bn ? localizeMessage(language, farmer.location) : farmer.location}</small></span><small>{farmer.phone}</small></div>)}
          </div>
        </Card>

        <Card>
          <div className="sahayak-section-heading"><ClipboardList size={19} /><div><h2>{bn ? 'সংগ্রহের ওজন ও গ্রেড লিখুন' : 'Record pickup weight and grade'}</h2><p>{bn ? 'প্রতিটি এন্ট্রি কৃষককে দেখিয়ে নিশ্চিত করতে হবে।' : 'Show each entry to the farmer for confirmation.'}</p></div></div>
          <form className="sahayak-form" onSubmit={recordPickup}>
            <Field label={bn ? 'সহায়কের নাম' : 'Sahayak name'} required><Input required value={sahayakName} onChange={(event) => setSahayakName(event.target.value)} /></Field>
            <Field label={bn ? 'কৃষক' : 'Farmer'}><Select value={pickupForm.farmerId} onChange={(event) => setPickupForm((current) => ({ ...current, farmerId: event.target.value }))}>{farmers.map((farmer) => <option value={farmer.id} key={farmer.id}>{farmer.name}</option>)}</Select></Field>
            <Field label={bn ? 'ফসল' : 'Crop'} required><Input required value={bn ? localizeMessage(language, pickupForm.crop) : pickupForm.crop} onChange={(event) => setPickupForm((current) => ({ ...current, crop: event.target.value }))} /></Field>
            <Field label={bn ? 'সংগ্রহের তারিখ' : 'Pickup date'} required><Input required type="date" value={pickupForm.pickupDate} onChange={(event) => setPickupForm((current) => ({ ...current, pickupDate: event.target.value }))} /></Field>
            <Field label={bn ? 'ওজন (কেজি)' : 'Weight (kg)'} required><Input required type="number" min="1" value={pickupForm.weightKg} onChange={(event) => setPickupForm((current) => ({ ...current, weightKg: event.target.value }))} /></Field>
            <Field label={bn ? 'গ্রেড' : 'Grade'}><Select value={pickupForm.grade} onChange={(event) => setPickupForm((current) => ({ ...current, grade: event.target.value }))}><option value="A">A</option><option value="B">B</option><option value="Standard">{bn ? 'সাধারণ' : 'Standard'}</option><option value="Mixed">{bn ? 'মিশ্র' : 'Mixed'}</option></Select></Field>
            <Button type="submit" icon={ClipboardList}>{bn ? 'নিশ্চিতকরণের জন্য রেকর্ড করুন' : 'Record for farmer confirmation'}</Button>
          </form>
        </Card>
      </div>

      <Card className="sahayak-pickups">
        <div className="sahayak-section-heading"><ClipboardList size={19} /><div><h2>{bn ? 'নির্ধারিত সংগ্রহ' : 'Assigned pickups'}</h2><p>{bn ? 'সহায়কের দেওয়া সব তথ্য কৃষকের নিশ্চিতকরণ না হওয়া পর্যন্ত খসড়া।' : 'Entries remain drafts until confirmed by each farmer.'}</p></div></div>
        <div className="sahayak-pickup-list">
          {pickups.map((pickup) => <article key={pickup.id}>
            <div><strong>{pickup.farmerName} · {bn ? localizeMessage(language, pickup.crop) : pickup.crop}</strong><small>{shortDate(pickup.pickupDate)} · {kg(pickup.weightKg)} · {bn ? 'গ্রেড' : 'Grade'} {pickup.grade}</small></div>
            <div className="sahayak-record-meta"><small>{bn ? `সহায়ক ${pickup.enteredBy} লিখেছেন` : `Entered by Sahayak ${pickup.enteredBy}`}</small><Badge tone="amber"><CheckCircle2 size={12} /> {bn ? 'কৃষকের নিশ্চিতকরণ বাকি' : 'Needs farmer confirmation'}</Badge></div>
          </article>)}
        </div>
      </Card>
    </div>
  );
}
