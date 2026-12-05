import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, MapPin, Sprout, UserRound } from 'lucide-react';
import { api } from '../api';
import locations from '../data/locations.json';
import { Logo } from '../components/Layout';
import { Button, Field, Input, Select } from '../components/UI';
import { localizeMessage } from '../utils';

const cropChoices = ['Rice', 'Tomato', 'Potato', 'Onion', 'Maize', 'Jute', 'Other'];

export default function Onboarding({ language, setLanguage, onComplete }) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    pin: '',
    pinConfirm: '',
    role: 'farmer',
    divisionId: '',
    districtId: '',
    upazilaId: '',
    union: '',
    village: '',
    postalCode: '',
    farmSize: '',
    farmSizeUnit: 'acre',
    mainCrops: [],
    otherCrop: ''
  });
  const bn = language === 'bn';
  const division = locations.data.find((item) => item.id === form.divisionId);
  const districts = division?.district || [];
  const district = districts.find((item) => item.id === form.districtId);
  const upazilas = district?.upazila || [];
  const upazila = upazilas.find((item) => item.id === form.upazilaId);
  const labels = useMemo(() => bn ? {
    tagline: 'ফসল থেকে ন্যায্য দামে',
    heading: 'আপনার প্রোফাইল, আপনার বাজার',
    intro: 'শুরু করতে আপনার প্রোফাইল তৈরি করুন। আপনার তথ্য এই ব্রাউজারেই থাকবে।',
    step: 'ধাপ',
    account: 'আপনার পরিচয়',
    roleType: 'আপনি কীভাবে ব্যবহার করবেন?',
    farmerRole: 'কৃষক',
    buyerRole: 'ক্রেতা',
    location: 'আপনার অবস্থান',
    farm: form.role === 'buyer' ? 'আপনার পছন্দ' : 'আপনার খামার',
    name: 'আপনার পুরো নাম',
    phone: 'মোবাইল নম্বর',
    phoneHint: 'বাংলাদেশি নম্বর লিখুন, যেমন 01712345678। কোনো OTP পাঠানো হবে না।',
    pin: '৪ সংখ্যার পিন',
    pinConfirm: 'পিন নিশ্চিত করুন',
    pinHint: 'এই পিন দিয়ে পরে এই ব্রাউজারে সাইন ইন করবেন।',
    next: 'পরবর্তী ধাপ',
    back: 'পেছনে',
    division: 'বিভাগ',
    district: 'জেলা',
    upazila: 'উপজেলা / থানা',
    union: 'ইউনিয়ন / ওয়ার্ড',
    village: 'গ্রাম / এলাকা',
    postal: 'পোস্টকোড (ঐচ্ছিক)',
    choose: 'নির্বাচন করুন',
    locationHint: form.role === 'buyer' ? 'আপনার কাছাকাছি ফসলের তালিকা দেখাতে অবস্থান ব্যবহার হবে।' : 'আপনার বাজার, আবহাওয়া ও পরিবহন তথ্যের জন্য অবস্থান ব্যবহার হবে।',
    farmSize: 'জমির পরিমাণ (ঐচ্ছিক)',
    crops: form.role === 'buyer' ? 'কোন ফসল খুঁজছেন? (ঐচ্ছিক)' : 'আপনি কী কী ফসল চাষ করেন? (ঐচ্ছিক)',
    otherCrop: 'অন্য ফসলের নাম',
    finish: 'প্রোফাইল তৈরি করুন',
    skip: 'এখন এড়িয়ে যান',
    localOnly: 'স্থানীয় প্রোফাইল · পিন এই ব্রাউজারে সংরক্ষিত',
    security: 'প্রোফাইল ও পিন এই ব্রাউজারেই থাকবে। পিন কোনো সার্ভারে পাঠানো বা যাচাই করা হয় না; এটি সার্ভারভিত্তিক অ্যাকাউন্ট সুরক্ষা নয়।',
    progress: ['অ্যাকাউন্ট', 'অবস্থান', form.role === 'buyer' ? 'পছন্দ' : 'খামারের তথ্য']
  } : {
    tagline: 'From harvest to fair price',
    heading: 'Your profile, your marketplace',
    intro: 'Create a local profile to get started. Your details stay in this browser.',
    step: 'STEP',
    account: 'Your details',
    roleType: 'How will you use FarmMarket?',
    farmerRole: 'Farmer',
    buyerRole: 'Buyer',
    location: 'Your location',
    farm: form.role === 'buyer' ? 'Your preferences' : 'Your farm',
    name: 'Full name',
    phone: 'Mobile number',
    phoneHint: 'Enter a Bangladesh number, e.g. 01712345678. No OTP will be sent.',
    pin: '4-digit PIN',
    pinConfirm: 'Confirm PIN',
    pinHint: 'Use this PIN to sign in to this browser profile later.',
    next: 'Continue',
    back: 'Back',
    division: 'Division',
    district: 'District',
    upazila: 'Upazila / Thana',
    union: 'Union / Ward',
    village: 'Village / Area',
    postal: 'Postcode (optional)',
    choose: 'Choose one',
    locationHint: form.role === 'buyer' ? 'Your location helps show nearby produce listings.' : 'Your location helps show relevant market, weather and transport information.',
    farmSize: 'Farm size (optional)',
    crops: form.role === 'buyer' ? 'Which crops are you looking for? (optional)' : 'What do you grow? (optional)',
    otherCrop: 'Name another crop',
    finish: 'Create my profile',
    skip: 'Skip for now',
    localOnly: 'LOCAL PROFILE · PIN STORED IN THIS BROWSER',
    security: 'Your profile and PIN stay in this browser. The PIN is not sent to or verified by a server; this is not server-based account security.',
    progress: ['Account', 'Location', form.role === 'buyer' ? 'Preferences' : 'Farm profile']
  }, [bn, form.role]);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const next = (event) => {
    event.preventDefault();
    setError('');
    setStep((current) => Math.min(current + 1, 2));
  };
  const toggleCrop = (crop) => {
    setForm((current) => ({
      ...current,
      mainCrops: current.mainCrops.includes(crop)
        ? current.mainCrops.filter((item) => item !== crop)
        : [...current.mainCrops, crop]
    }));
  };
  const finish = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const profile = {
        ...form,
        division: division?.name.en,
        divisionBn: division?.name.local,
        district: district?.name.en,
        districtBn: district?.name.local,
        upazila: upazila?.name.en,
        upazilaBn: upazila?.name.local,
        mainCrops: [
          ...form.mainCrops.filter((crop) => crop !== 'Other'),
          ...(form.mainCrops.includes('Other') && form.otherCrop.trim() ? [form.otherCrop.trim()] : [])
        ]
      };
      onComplete(await api.register(profile));
    } catch (submitError) {
      setError(localizeMessage(language, submitError.message));
    } finally {
      setSaving(false);
    }
  };
  const name = (entry) => bn ? `${entry.name.local} (${entry.name.en})` : `${entry.name.en} — ${entry.name.local}`;

  return <main className="onboarding-shell" lang={language}>
    <aside className="onboarding-intro">
      <Logo />
      <div className="onboarding-intro-copy">
        <span className="onboarding-eyebrow">{labels.tagline}</span>
        <h1>{labels.heading}</h1>
        <p>{labels.intro}</p>
        <div className="onboarding-benefit"><span><MapPin size={19} /></span><div><strong>{bn ? 'আপনার এলাকার বাজার' : 'Markets near you'}</strong><small>{bn ? 'আপনার উপজেলা ও জেলার জন্য' : 'Matched to your upazila and district'}</small></div></div>
        <div className="onboarding-benefit"><span><Sprout size={19} /></span><div><strong>{form.role === 'buyer' ? (bn ? 'আপনার ফসলের পছন্দ' : 'Your crop interests') : (bn ? 'আপনার ফসলের পরিকল্পনা' : 'Your crop plan')}</strong><small>{form.role === 'buyer' ? (bn ? 'আপনি যে ফসল খুঁজছেন তা যোগ করুন' : 'Add crops you are looking to source') : (bn ? 'ফসলের ধরন ও জমি যোগ করুন' : 'Add crops and farm details when ready')}</small></div></div>
      </div>
      <p className="onboarding-local-note">{labels.security}</p>
    </aside>

    <section className="onboarding-panel">
      <div className="onboarding-panel-top"><span>{labels.localOnly}</span><button type="button" className="language-toggle" onClick={() => setLanguage(bn ? 'en' : 'bn')} aria-label={bn ? 'Switch language to English' : 'ভাষা বাংলায় পরিবর্তন করুন'}>{bn ? 'English' : 'বাংলা'}</button></div>
      <div className="onboarding-card">
        <div className="onboarding-progress" aria-label={`${labels.step} ${step + 1} of 3`}>
          {[UserRound, MapPin, Sprout].map((Icon, index) => <div className={`onboarding-progress-step ${index <= step ? 'active' : ''} ${index < step ? 'complete' : ''}`} key={labels.progress[index]}><span>{index < step ? <Check size={15} /> : <Icon size={15} />}</span><small>{labels.progress[index]}</small></div>)}
        </div>

        {step === 0 && <form onSubmit={next} className="onboarding-form">
          <div className="onboarding-heading"><span>{labels.step} 1 / 3</span><h2>{labels.account}</h2><p>{bn ? 'আপনার পরিচয় ও ব্যবহারের ধরন বেছে নিন।' : 'Tell us who you are and choose how you will use the app.'}</p></div>
          <fieldset className="crop-preferences role-choices"><legend>{labels.roleType}</legend><div>
            {['farmer', 'buyer'].map((role) => <label key={role} className={form.role === role ? 'selected' : ''}><input type="radio" name="role" value={role} checked={form.role === role} onChange={() => set('role', role)} /><span>{form.role === role && <Check size={13} />}</span>{role === 'farmer' ? labels.farmerRole : labels.buyerRole}</label>)}
          </div></fieldset>
          <Field label={labels.name} required><Input autoComplete="name" autoFocus required maxLength={100} value={form.name} onChange={(event) => set('name', event.target.value)} placeholder={bn ? 'আপনার নাম' : 'e.g. Rahima Begum'} /></Field>
          <Field label={labels.phone} required hint={labels.phoneHint}><Input type="tel" inputMode="tel" autoComplete="tel" required pattern="(?:[+]?8801[3-9][0-9]{8}|01[3-9][0-9]{8})" value={form.phone} onChange={(event) => set('phone', event.target.value)} placeholder="01712345678" /></Field>
          <Field label={labels.pin} required hint={labels.pinHint}><Input type="password" inputMode="numeric" autoComplete="new-password" required pattern="[0-9]{4}" maxLength={4} value={form.pin} onChange={(event) => set('pin', event.target.value)} /></Field>
          <Field label={labels.pinConfirm} required><Input type="password" inputMode="numeric" autoComplete="new-password" required pattern="[0-9]{4}" maxLength={4} value={form.pinConfirm} onChange={(event) => set('pinConfirm', event.target.value)} /></Field>
          <Button type="submit" className="full-width" icon={ArrowRight}>{labels.next}</Button>
        </form>}

        {step === 1 && <form onSubmit={next} className="onboarding-form">
          <div className="onboarding-heading"><span>{labels.step} 2 / 3</span><h2>{labels.location}</h2><p>{labels.locationHint}</p></div>
          <div className="onboarding-fields">
            <Field label={labels.division} required><Select required value={form.divisionId} onChange={(event) => setForm((current) => ({ ...current, divisionId: event.target.value, districtId: '', upazilaId: '' }))}><option value="">{labels.choose}</option>{locations.data.map((item) => <option value={item.id} key={item.id}>{name(item)}</option>)}</Select></Field>
            <Field label={labels.district} required><Select required disabled={!division} value={form.districtId} onChange={(event) => setForm((current) => ({ ...current, districtId: event.target.value, upazilaId: '' }))}><option value="">{labels.choose}</option>{districts.map((item) => <option value={item.id} key={item.id}>{name(item)}</option>)}</Select></Field>
            <Field label={labels.upazila} required><Select required disabled={!district} value={form.upazilaId} onChange={(event) => set('upazilaId', event.target.value)}><option value="">{labels.choose}</option>{upazilas.map((item) => <option value={item.id} key={item.id}>{name(item)}</option>)}</Select></Field>
            <Field label={labels.union}><Input maxLength={100} value={form.union} onChange={(event) => set('union', event.target.value)} placeholder={bn ? 'ইউনিয়ন বা ওয়ার্ড' : 'Union or ward name'} /></Field>
            <Field label={labels.village} required><Input required maxLength={100} value={form.village} onChange={(event) => set('village', event.target.value)} placeholder={bn ? 'গ্রাম বা এলাকার নাম' : 'Village or neighbourhood'} /></Field>
            <Field label={labels.postal}><Input inputMode="numeric" maxLength={20} value={form.postalCode} onChange={(event) => set('postalCode', event.target.value)} placeholder="e.g. 7400" /></Field>
          </div>
          <div className="onboarding-form-actions"><Button type="button" variant="secondary" icon={ArrowLeft} onClick={() => setStep(0)}>{labels.back}</Button><Button type="submit" icon={ArrowRight}>{labels.next}</Button></div>
        </form>}

        {step === 2 && <form onSubmit={finish} className="onboarding-form">
          <div className="onboarding-heading"><span>{labels.step} 3 / 3</span><h2>{labels.farm}</h2><p>{bn ? 'এই তথ্য ঐচ্ছিক। পরে যোগ বা পরিবর্তন করতে পারবেন।' : 'These details are optional and can be changed later.'}</p></div>
          {form.role === 'farmer' && <div className="onboarding-land-size"><Field label={labels.farmSize}><Input type="number" min="0" step="any" value={form.farmSize} onChange={(event) => set('farmSize', event.target.value)} placeholder="e.g. 2" /></Field><Field label={bn ? 'একক' : 'Unit'}><Select value={form.farmSizeUnit} onChange={(event) => set('farmSizeUnit', event.target.value)}><option value="acre">{bn ? 'একর' : 'Acres'}</option><option value="hectare">{bn ? 'হেক্টর' : 'Hectares'}</option></Select></Field></div>}
          <fieldset className="crop-preferences"><legend>{labels.crops}</legend><div>{cropChoices.map((crop) => <label key={crop} className={form.mainCrops.includes(crop) ? 'selected' : ''}><input type="checkbox" checked={form.mainCrops.includes(crop)} onChange={() => toggleCrop(crop)} /><span>{form.mainCrops.includes(crop) && <Check size={13} />}</span>{bn ? ({ Rice: 'ধান', Tomato: 'টমেটো', Potato: 'আলু', Onion: 'পেঁয়াজ', Maize: 'ভুট্টা', Jute: 'পাট', Other: 'অন্যান্য' })[crop] : crop}</label>)}</div></fieldset>
          {form.mainCrops.includes('Other') && <Field label={labels.otherCrop}><Input maxLength={40} value={form.otherCrop} onChange={(event) => set('otherCrop', event.target.value)} placeholder={bn ? 'ফসলের নাম' : 'Crop name'} /></Field>}
          {error && <p className="onboarding-error" role="alert">{error}</p>}
          <div className="onboarding-form-actions"><Button type="button" variant="secondary" icon={ArrowLeft} onClick={() => setStep(1)}>{labels.back}</Button><Button type="submit" disabled={saving}>{saving ? (bn ? 'সংরক্ষণ হচ্ছে…' : 'Saving…') : labels.finish}</Button></div>
          <button type="button" className="onboarding-skip" onClick={() => finish({ preventDefault() {} })} disabled={saving}>{labels.skip}</button>
        </form>}

        {step < 2 && error && <p className="onboarding-error" role="alert">{error}</p>}
        <a className="onboarding-attribution" href="https://github.com/open-admin-data/bangladesh-administrative-divisions" target="_blank" rel="noreferrer">{bn ? 'বাংলাদেশের প্রশাসনিক এলাকার তথ্য: Open Admin Data · CC BY 4.0' : 'Bangladesh administrative location data: Open Admin Data · CC BY 4.0'}</a>
      </div>
    </section>
  </main>;
}
