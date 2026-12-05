import { useState } from 'react';
import { ArrowRight, LockKeyhole, Sprout } from 'lucide-react';
import { api } from '../api';
import { Logo } from '../components/Layout';
import { Button, Field, Input } from '../components/UI';
import { localizeMessage } from '../utils';

export default function Login({ language, setLanguage, farmer, needsPinSetup, onComplete }) {
  const [phone, setPhone] = useState(farmer.phone || '');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const bn = language === 'bn';
  const title = needsPinSetup
    ? (bn ? 'আপনার ৪ সংখ্যার পিন তৈরি করুন' : 'Set your 4-digit PIN')
    : (bn ? 'আবার স্বাগতম' : 'Welcome back');
  const submitLabel = needsPinSetup
    ? (bn ? 'পিন সেট করে এগিয়ে যান' : 'Set PIN and continue')
    : (bn ? 'সাইন ইন' : 'Sign in');

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const profile = needsPinSetup
        ? await api.setPin(pin, pinConfirm)
        : await api.login(phone, pin);
      onComplete(profile);
    } catch (submitError) {
      setError(localizeMessage(language, submitError.message));
    } finally {
      setSaving(false);
    }
  };

  return <main className="onboarding-shell" lang={language}>
    <aside className="onboarding-intro">
      <Logo />
      <div className="onboarding-intro-copy">
        <span className="onboarding-eyebrow">{bn ? 'ফসল থেকে ন্যায্য দামে' : 'From harvest to fair price'}</span>
        <h1>{title}</h1>
        <p>{needsPinSetup
          ? (bn ? 'এই ব্রাউজারে আগে থেকে থাকা প্রোফাইলটি ব্যবহার করতে একটি পিন সেট করুন।' : 'Set a PIN to continue using the profile already saved in this browser.')
          : (bn ? 'আপনার মোবাইল নম্বর ও পিন দিয়ে এই ব্রাউজারে সংরক্ষিত প্রোফাইলে প্রবেশ করুন।' : 'Sign in to the profile saved in this browser with your mobile number and PIN.')}</p>
        <div className="onboarding-benefit"><span><LockKeyhole size={19} /></span><div><strong>{bn ? 'আপনার পিন' : 'Your PIN'}</strong><small>{bn ? 'এই ব্রাউজারেই যাচাই করা হয়' : 'Verified only in this browser'}</small></div></div>
      </div>
      <p className="onboarding-local-note">{bn
        ? 'পিন সার্ভারে পাঠানো হয় না। এটি সার্ভারভিত্তিক অ্যাকাউন্ট সুরক্ষা নয়।'
        : 'Your PIN is not sent to a server. This is not server-based account security.'}</p>
    </aside>

    <section className="onboarding-panel">
      <div className="onboarding-panel-top">
        <span>{bn ? 'স্থানীয় প্রোফাইল' : 'LOCAL PROFILE'}</span>
        <button type="button" className="language-toggle" onClick={() => setLanguage(bn ? 'en' : 'bn')} aria-label={bn ? 'Switch language to English' : 'ভাষা বাংলায় পরিবর্তন করুন'}>{bn ? 'English' : 'বাংলা'}</button>
      </div>
      <div className="onboarding-card">
        <div className="onboarding-heading"><span>{bn ? 'ফার্মমার্কেট' : 'FARMMARKET'}</span><h2>{title}</h2><p>{needsPinSetup
          ? (bn ? 'এই প্রোফাইলের জন্য নতুন পিন এবং নিশ্চিতকরণ লিখুন।' : 'Create and confirm a PIN for this existing profile.')
          : (bn ? 'আপনার নিবন্ধিত মোবাইল নম্বর ও ৪ সংখ্যার পিন লিখুন।' : 'Enter your registered mobile number and 4-digit PIN.')}</p></div>
        <form onSubmit={submit} className="onboarding-form">
          {needsPinSetup
            ? <Field label={bn ? 'প্রোফাইলের মোবাইল নম্বর' : 'Profile mobile number'}><p className="login-profile-phone">{farmer.phone}</p></Field>
            : <Field label={bn ? 'মোবাইল নম্বর' : 'Mobile number'} required><Input type="tel" inputMode="tel" autoComplete="tel" autoFocus required pattern="(?:[+]?8801[3-9][0-9]{8}|01[3-9][0-9]{8})" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01712345678" /></Field>}
          <Field label={bn ? '৪ সংখ্যার পিন' : '4-digit PIN'} required><Input type="password" inputMode="numeric" autoComplete="current-password" autoFocus={needsPinSetup} required pattern="[0-9]{4}" maxLength={4} value={pin} onChange={(event) => setPin(event.target.value)} /></Field>
          {needsPinSetup && <Field label={bn ? 'পিন নিশ্চিত করুন' : 'Confirm PIN'} required><Input type="password" inputMode="numeric" autoComplete="new-password" required pattern="[0-9]{4}" maxLength={4} value={pinConfirm} onChange={(event) => setPinConfirm(event.target.value)} /></Field>}
          {error && <p className="onboarding-error" role="alert">{error}</p>}
          <Button type="submit" className="full-width login-submit" icon={needsPinSetup ? Sprout : ArrowRight} disabled={saving}>{saving ? (bn ? 'যাচাই হচ্ছে…' : 'Verifying…') : submitLabel}</Button>
        </form>
      </div>
    </section>
  </main>;
}
