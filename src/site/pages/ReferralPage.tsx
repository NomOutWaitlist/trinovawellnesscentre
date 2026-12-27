import { useState, type CSSProperties, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { sendBookingEmails } from '@/lib/booking-email.functions';
import { REFERRAL_PROGRAM } from '../data/clinicData';
import { saveReferral } from '../utils/storage';
import { Field, Screen, ScreenTitle, Section, SuccessPanel } from '../app/ui';

const INTERESTS = [
  ['Whole-Person Wellness Consultation', 'Not sure yet, whole-person consultation'],
  ['BrainCore Neurofeedback Therapy', 'BrainCore neurofeedback (ADHD, anxiety, concussion)'],
  ['Psychotherapy & EMDR', 'Psychotherapy and EMDR'],
  ['Pain Rehab & Chiropractic', 'Chiropractic, osteopathy and massage'],
  ['The Balance Program (Gut Reset)', 'The Balance Program (gut reset)'],
  ['Post-MVA Accident Recovery', 'Car accident care'],
];

const STEPS = [
  { title: 'You send their details', text: 'Fill in the form below, or give your friend your referral code.' },
  { title: 'They come in', text: 'We invite them for a complimentary consultation. You get 100 points once they attend it. A booking alone doesn’t count.' },
  { title: 'You redeem', text: 'Trade points for clinic credit, product discounts or a prepaid card.' },
];

export function ReferralPage() {
  const sendEmails = useServerFn(sendBookingEmails);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [friends, setFriends] = useState(5);
  const [referrerName, setReferrerName] = useState('');
  const [referrerEmail, setReferrerEmail] = useState('');
  const [referrerPhone, setReferrerPhone] = useState('');
  const [refereeName, setRefereeName] = useState('');
  const [refereeEmail, setRefereeEmail] = useState('');
  const [refereePhone, setRefereePhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(INTERESTS[0][0]);
  const [personalNote, setPersonalNote] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const points = friends * 100;
  const { tiers } = REFERRAL_PROGRAM;
  const unlocked = [...tiers].reverse().find((t) => points >= t.points);
  const next = tiers.find((t) => points < t.points);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    if (!referrerName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(referrerEmail.trim()) || !refereeName.trim() || refereePhone.replace(/\D/g, '').length < 10) {
      setError('Please enter your name and valid email, plus your friend’s name and 10-digit phone number.'); return;
    }
    setSubmitting(true);
    try {
      const referral = saveReferral({ referrerName, referrerEmail, referrerPhone, refereeName, refereeEmail, refereePhone, serviceInterest, personalNote });
      const response = await sendEmails({ data: {
        requestType: 'referral', referenceNumber: referral.id, category: serviceInterest, concerns: [],
        concernDetails: `Friend: ${refereeName}. Phone: ${refereePhone}. Email: ${refereeEmail || 'Not provided'}. Note: ${personalNote}`,
        preferredDays: [], preferredTimeWindows: [], patientName: referrerName.trim(),
        patientEmail: referrerEmail.trim(), patientPhone: referrerPhone.trim() || 'Not provided',
        priorCareNotes: 'Source: referral form. Confirmation is sent to the referrer, not the referred person.',
      } });
      if (!response.ok) { setError('We could not confirm delivery. Please call the clinic or try again.'); return; }
      setSubmittedSuccess(true);
      setRefereeName(''); setRefereeEmail(''); setRefereePhone(''); setPersonalNote('');
    } catch { setError('We could not send your referral. Please call the clinic or try again.'); }
    finally { setSubmitting(false); }
  };

  return (
    <Screen>
      <ScreenTitle title="Give a friend a free consultation, earn rewards">When someone you refer comes in for their first visit, you earn 100 points toward clinic credit and gift cards.</ScreenTitle>

      {/* The estimate behaves like a loyalty card: slide friends, watch the points and the reward change. */}
      <div className="rounded-sheet surface p-6 text-white sm:p-9">
        <p className="font-heading text-7xl font-semibold leading-none tabular-nums sm:text-8xl">{points.toLocaleString('en-CA')}</p>
        <p className="mt-1 text-[1.0625rem] text-blue-100">points from {friends} {friends === 1 ? 'friend' : 'friends'}</p>
        <div className="mt-6">
          <div aria-hidden="true" className="relative h-5">
            {tiers.map((t) => <span key={t.points} style={{ left: `${((t.points / 100 - 1) / 9) * 100}%` }} className={`absolute -translate-x-1/2 text-sm font-semibold last:-translate-x-full ${points >= t.points ? 'text-sprout' : 'text-blue-200'}`}>{t.points.toLocaleString('en-CA')}</span>)}
          </div>
          <input type="range" min={1} max={10} value={friends} aria-label="Number of friends who attend" aria-valuetext={`${friends} friends, ${points} points`} onChange={(e) => setFriends(Number(e.target.value))} className="points-slider mt-1 w-full" style={{ '--fill': `${((friends - 1) / 9) * 100}%` } as CSSProperties} />
        </div>
        <div aria-live="polite" className="mt-5 min-h-[5.25rem] border-t border-white/20 pt-4">
          <p className="font-heading text-xl font-semibold leading-tight">{unlocked ? unlocked.reward.replace(' OR ', ' or ') : 'No reward yet'}</p>
          <p className="mt-1 text-base text-blue-100">{next ? `${next.points / 100 - friends} more ${next.points / 100 - friends === 1 ? 'friend' : 'friends'} to reach the next reward.` : 'That’s the top reward.'}</p>
        </div>
      </div>

      <Section title="How it works">
        <ol className="grid gap-6 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4 sm:block">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-heading text-lg font-semibold text-foreground lg:bg-cobalt lg:text-white">{i + 1}</span>
              <div className="sm:mt-4"><h3 className="text-xl font-semibold leading-tight">{s.title}</h3><p className="mt-1 text-base leading-relaxed text-muted-foreground">{s.text}</p></div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="What your points get you" intro="Points stay valid as long as you’re an active patient.">
        <ul className="overflow-hidden rounded-panel bg-white">
          {tiers.map((t) => (
            <li key={t.points} className="flex gap-5 border-b border-border px-5 py-5 last:border-0">
              <span className="w-16 shrink-0 font-heading text-2xl font-semibold leading-none text-cobalt tabular-nums">{t.points.toLocaleString('en-CA')}</span>
              <span><span className="block font-heading text-lg font-semibold leading-tight">{t.reward.replace(' OR ', ' or ')}</span><span className="mt-1 block text-[0.9375rem] leading-relaxed text-muted-foreground">{t.description} Takes {t.points / 100} attended first visits.</span></span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Refer someone" intro="We’ll reach out warmly to offer them a complimentary consultation.">
        {submittedSuccess ? (
          <SuccessPanel>
            <p className="font-heading text-2xl font-semibold">Referral recorded, thank you</p>
            <p className="mt-1 text-base">Our team will invite them in for their complimentary consultation.</p>
            <button type="button" onClick={() => setSubmittedSuccess(false)} className="btn btn-pine btn-sm mt-4">Refer someone else</button>
          </SuccessPanel>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
            <fieldset className="grid gap-5 sm:grid-cols-2">
              <legend className="mb-4 font-heading text-xl font-semibold">About you</legend>
              <div className="sm:col-span-2"><Field label="Your full name"><input type="text" required autoComplete="name" value={referrerName} onChange={(e) => setReferrerName(e.target.value)} className="field" /></Field></div>
              <Field label="Your email"><input type="email" required autoComplete="email" value={referrerEmail} onChange={(e) => setReferrerEmail(e.target.value)} className="field" /></Field>
              <Field label="Your phone" optional><input type="tel" autoComplete="tel" value={referrerPhone} onChange={(e) => setReferrerPhone(e.target.value)} className="field" /></Field>
            </fieldset>
            <fieldset className="grid gap-5 sm:grid-cols-2">
              <legend className="mb-4 font-heading text-xl font-semibold">About your friend</legend>
              <div className="sm:col-span-2"><Field label="Their full name"><input type="text" required autoComplete="off" value={refereeName} onChange={(e) => setRefereeName(e.target.value)} className="field" /></Field></div>
              <Field label="Their phone"><input type="tel" required autoComplete="off" value={refereePhone} onChange={(e) => setRefereePhone(e.target.value)} className="field" /></Field>
              <Field label="Their email" optional><input type="email" autoComplete="off" value={refereeEmail} onChange={(e) => setRefereeEmail(e.target.value)} className="field" /></Field>
              <div className="sm:col-span-2"><Field label="What might help them"><select value={serviceInterest} onChange={(e) => setServiceInterest(e.target.value)} className="field">{INTERESTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field></div>
              <div className="sm:col-span-2"><Field label="A note for our team" optional><textarea rows={3} value={personalNote} onChange={(e) => setPersonalNote(e.target.value)} className="field" /></Field></div>
            </fieldset>
            {error && <p role="alert" className="text-destructive">{error}</p>}
            <button type="submit" disabled={submitting} className="btn btn-pine w-full">{submitting ? 'Sending…' : 'Send referral'}</button>
          </form>
        )}
      </Section>
    </Screen>
  );
}
