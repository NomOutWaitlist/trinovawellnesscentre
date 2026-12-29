import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { trackMetaLead } from '@/lib/meta-pixel';
import { Link } from '@tanstack/react-router';
import { Check, Phone } from 'lucide-react';
import { saveTriageBooking } from '../utils/storage';
import { sendBookingEmails } from '@/lib/booking-email.functions';
import type { TriageBookingSubmission } from '../types/clinic';
import { artFor } from '../app/body/shots';
import { ServiceArt } from '../app/ServiceArt';
import { Field, PHONE_HREF, Segmented } from '../app/ui';

interface BookPageProps {
  initialCategory?: string;
  initialPractitioner?: string;
  initialConcern?: string;
}

const CATEGORIES = [
  { id: 'Whole-Body & Mind Checkup', text: 'Several things at once, or not sure where to start', art: 'whole' },
  { id: 'Spine, Pain & Muscle Care', text: 'Chiropractic, osteopathy, massage and orthotics', art: 'chiropractic' },
  { id: 'Therapy & Mental Health', text: 'Anxiety, depression, trauma, couples counselling', art: 'psychotherapy' },
  { id: 'Drug-Free Brain Training', text: 'ADHD, focus, sleep and concussion recovery', art: 'braincore' },
  { id: '12-Week Gut Reset', text: 'Bloating, food sensitivities and digestion', art: 'gut-balance' },
];

const SYMPTOMS = [
  'Lower back or neck pain', 'Anxiety, stress or burnout', 'Brain fog or trouble focusing', 'Stomach bloating & digestion',
  'Trouble sleeping or insomnia', 'Sports or workout injury', 'Car accident (MVA) recovery', 'Headaches or post-concussion',
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIMES = [
  { value: 'Morning (8:30 AM to 12:00 PM)', label: 'Morning', hours: '8:30 to 12' },
  { value: 'Afternoon (12:00 PM to 4:00 PM)', label: 'Afternoon', hours: '12 to 4' },
  { value: 'Evening (4:00 PM to 7:30 PM)', label: 'Evening', hours: '4 to 7:30' },
];

type Delivery = 'in-person' | 'virtual' | 'flexible';
const DELIVERY: { value: Delivery; label: string }[] = [
  { value: 'in-person', label: 'In person' },
  { value: 'virtual', label: 'By video' },
  { value: 'flexible', label: 'Either' },
];
const DELIVERY_NOTE: Record<Delivery, string> = {
  'in-person': 'Unit 204, 178 John Street, Brampton. Free parking and elevator access.',
  virtual: 'We email you a secure video link. Available for nutrition and therapy only; hands-on care and brain training happen at the clinic.',
  flexible: 'We’ll offer whichever gets you in soonest. Hands-on care and brain training are always at the clinic.',
};

const STEPS = ['What you need', 'When suits you', 'Your details'];
const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export function BookPage({ initialCategory, initialPractitioner, initialConcern }: BookPageProps) {
  const sendEmails = useServerFn(sendBookingEmails);
  const [submitting, setSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [currentStep, setCurrentStep] = useState(initialConcern ? 2 : 1);
  const [selectedCategory, setSelectedCategory] = useState(
    CATEGORIES.some((c) => c.id === initialCategory) ? (initialCategory as string) : 'Whole-Body & Mind Checkup',
  );
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>(initialConcern ? [initialConcern] : []);
  const [concernDetails, setConcernDetails] = useState('');
  const [preferredDays, setPreferredDays] = useState<string[]>([]);
  const [preferredTimeWindows, setPreferredTimeWindows] = useState<string[]>([]);
  const [deliveryPreference, setDeliveryPreference] = useState<Delivery>('in-person');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [priorCareNotes, setPriorCareNotes] = useState(initialPractitioner ? `Preferred practitioner: ${initialPractitioner}` : '');
  const [referredBy, setReferredBy] = useState('');
  const [submissionResult, setSubmissionResult] = useState<TriageBookingSubmission | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const goToStep = (step: number) => {
    setErrorMsg('');
    setCurrentStep(step);
    window.scrollTo({ top: 0 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');

    if (!patientName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (patientPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid phone number so our team can reach you.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const newBooking = saveTriageBooking({
      category: selectedCategory,
      concerns: selectedConcerns,
      concernDetails: concernDetails,
      preferredDays: preferredDays.length ? preferredDays : ['Flexible'],
      preferredTimeWindows: preferredTimeWindows.length ? preferredTimeWindows : ['Flexible'],
      deliveryPreference: deliveryPreference,
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      patientEmail: patientEmail.trim(),
      priorCareNotes: [
        priorCareNotes.trim(),
        referredBy.trim() ? `Referred by: ${referredBy.trim()}` : ''
      ].filter(Boolean).join(' | '),
      urgency: 'Priority'
    });

    setSubmitting(true);
    try {
    const response = await sendEmails({ data: {
      referenceNumber: newBooking.referenceNumber,
      category: newBooking.category,
      concerns: newBooking.concerns,
      concernDetails: newBooking.concernDetails,
      preferredDays: newBooking.preferredDays,
      preferredTimeWindows: newBooking.preferredTimeWindows,
      deliveryPreference: newBooking.deliveryPreference,
      patientName: newBooking.patientName,
      patientPhone: newBooking.patientPhone,
      patientEmail: newBooking.patientEmail,
      priorCareNotes: newBooking.priorCareNotes,
    } });
    setEmailSent(response.ok);
    } catch { setEmailSent(false); } finally { setSubmitting(false); }
    await trackMetaLead(newBooking.referenceNumber);

    setSubmissionResult(newBooking);
    window.scrollTo({ top: 0 });
  };

  if (submissionResult) {
    const passArt = CATEGORIES.find((c) => c.id === submissionResult.category)?.art ?? 'whole';
    const rows = [
      ['Care', submissionResult.category],
      ['Visit', DELIVERY.find((d) => d.value === submissionResult.deliveryPreference)?.label ?? 'In person'],
      ['Days', submissionResult.preferredDays.join(', ')],
      ['Where', 'Unit 204, 178 John Street, Brampton'],
    ];
    return (
      <div className="mx-auto max-w-lg px-5 pb-12 pt-6 lg:pt-14">
        <div role="status">
          <span className="flex size-16 items-center justify-center rounded-full bg-leaf text-white"><Check className="size-9" strokeWidth={3} /></span>
          <h1 className="mt-5 text-[2.625rem] font-bold leading-[0.98] tracking-[-0.022em] text-cobalt sm:text-6xl">{emailSent ? 'Request sent' : 'Request needs confirmation'}, {submissionResult.patientName.split(' ')[0]}</h1>
          <p className="mt-3 text-[1.0625rem] leading-relaxed">{emailSent ? 'Jennifer Anthony and our reception team will review your request and contact you to settle on a time.' : 'We could not confirm email delivery to the clinic. Please call us to complete your appointment request.'}</p>
        </div>
        {/* Reads like a wallet pass, with a notch between the reference and the details. */}
        <div className="mt-7 overflow-hidden rounded-panel bg-white">
          <div className={`art-${artFor(passArt).theme} art-base relative overflow-hidden px-6 py-7 text-white`}>
            <ServiceArt id={passArt} closer={0.8} className="absolute inset-y-0 right-0 w-[34%]" />
            <p className="relative text-[0.9375rem] text-white/85">Reference number</p>
            <p className="relative font-heading text-[1.625rem] font-bold tabular-nums">{submissionResult.referenceNumber}</p>
          </div>
          <div aria-hidden="true" className="relative h-6 border-b-2 border-dashed border-border before:absolute before:-bottom-3 before:-left-3 before:size-6 before:rounded-full before:bg-background after:absolute after:-bottom-3 after:-right-3 after:size-6 after:rounded-full after:bg-background" />
          <dl className="px-6 py-4">
            {rows.map(([k, v]) => <div key={k} className="flex gap-4 py-2 text-base"><dt className="w-16 shrink-0 text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
        </div>
        <div className="mt-6 flex gap-2.5">
          <a href={PHONE_HREF} className="btn btn-haze flex-1"><Phone className="size-5" />Call us</a>
          <Link to="/" className="btn btn-pine flex-1">Done</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-32 pt-2 lg:pb-16 lg:pt-10">
      <ol className="flex gap-2" aria-label="Booking steps">
        {STEPS.map((label, i) => (
          <li key={label} className="flex-1">
            <button type="button" onClick={() => goToStep(i + 1)} aria-current={currentStep === i + 1 ? 'step' : undefined} className="flex min-h-11 w-full flex-col justify-center text-left">
              <span className={`h-1 w-full rounded-full transition-colors lg:h-1.5 ${currentStep > i ? 'bg-foreground lg:bg-pine' : 'bg-foreground/10 lg:bg-haze'}`} />
              <span className={`mt-1.5 text-sm font-semibold ${currentStep === i + 1 ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
            </button>
          </li>
        ))}
      </ol>

      {currentStep === 1 && (
        <div>
          <h1 className="mt-5 text-[2.375rem] font-bold leading-[0.98] tracking-[-0.022em] text-cobalt sm:text-5xl">What would you like help with?</h1>
          <p className="mt-2.5 text-[1.0625rem] leading-relaxed text-muted-foreground">We’ll match you with the right person. It takes about a minute.</p>
          <div role="radiogroup" aria-label="Type of care" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-6">
            {CATEGORIES.map((cat, i) => {
              const on = selectedCategory === cat.id;
              return (
                <label
                  key={cat.id}
                  className={`art-${artFor(cat.art).theme} art-base relative flex cursor-pointer overflow-hidden rounded-panel text-white outline-[3px] outline-offset-2 transition-[outline-color] has-focus-visible:outline-cobalt ${on ? 'outline-marigold' : 'outline-transparent'} ${i === 0 ? 'col-span-2 min-h-48 flex-row-reverse items-end sm:col-span-6' : 'flex-col sm:col-span-3'}`}
                >
                  <ServiceArt id={cat.art} closer={i === 0 ? 1 : 0.86} className={i === 0 ? 'h-48 w-[46%] shrink-0' : 'h-40 w-full sm:h-52'} />
                  <input type="radio" name="category" value={cat.id} checked={on} onChange={() => setSelectedCategory(cat.id)} className="sr-only" />
                  {on && <span aria-hidden="true" className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-marigold text-night"><Check className="size-5" strokeWidth={3} /></span>}
                  <span className={`relative flex-1 p-4 ${i === 0 ? 'pr-0' : 'pt-3'}`}>
                    <span className="block font-heading text-[1.1875rem] font-semibold leading-[1.08]">{cat.id.replace('&', 'and')}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-snug text-white/85">{cat.text}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <h2 className="mb-3 mt-8 text-xl font-semibold">Any of these? <span className="font-body text-base font-normal text-muted-foreground">(optional)</span></h2>
          <div className="flex flex-wrap gap-2">
            {[...SYMPTOMS, ...selectedConcerns.filter((c) => !SYMPTOMS.includes(c))].map((s) => (
              <button key={s} type="button" aria-pressed={selectedConcerns.includes(s)} onClick={() => setSelectedConcerns((p) => toggle(p, s))} className="chip">{s.replace('&', 'and')}</button>
            ))}
          </div>
          <div className="mt-8">
            <Field label="Anything else, in your own words" optional>
              <textarea rows={3} value={concernDetails} onChange={(e) => setConcernDetails(e.target.value)} placeholder="How long has it bothered you? What have you tried?" className="field" />
            </Field>
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div>
          <h1 className="mt-5 text-[2.375rem] font-bold leading-[0.98] tracking-[-0.022em] text-cobalt sm:text-5xl">When is good for you?</h1>
          <p className="mt-2.5 text-[1.0625rem] leading-relaxed text-muted-foreground">
            {initialConcern && selectedConcerns.includes(initialConcern) ? <>For {initialConcern.replace('&', 'and').toLowerCase().replace('adhd', 'ADHD').replace('mva', 'MVA')}. </> : null}
            Pick as many as you like, or skip if you’re flexible.
          </p>
          <h2 className="mb-3 mt-6 text-xl font-semibold">Days</h2>
          <div role="group" aria-label="Preferred days" className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
            {DAYS.map((d) => {
              const on = preferredDays.includes(d);
              return <button key={d} type="button" aria-label={d} aria-pressed={on} onClick={() => setPreferredDays((p) => toggle(p, d))} className={`flex h-16 items-center justify-center rounded-control font-heading text-[1.0625rem] font-semibold transition-colors ${on ? 'bg-cobalt text-white' : 'bg-white'}`}>{d.slice(0, 3)}</button>;
            })}
          </div>
          <h2 className="mb-3 mt-7 text-xl font-semibold">Time of day</h2>
          <div role="group" aria-label="Preferred time of day" className="grid grid-cols-3 gap-2 sm:gap-2.5">
            {TIMES.map((t) => {
              const on = preferredTimeWindows.includes(t.value);
              return (
                <button key={t.value} type="button" aria-pressed={on} onClick={() => setPreferredTimeWindows((p) => toggle(p, t.value))} className={`rounded-control px-2 py-3.5 text-center transition-colors ${on ? 'bg-cobalt text-white' : 'bg-white'}`}>
                  <span className="block font-heading text-[1.0625rem] font-semibold">{t.label}</span>
                  <span className={`block text-sm ${on ? 'text-blue-100' : 'text-muted-foreground'}`}>{t.hours}</span>
                </button>
              );
            })}
          </div>
          <h2 className="mb-3 mt-7 text-xl font-semibold">How would you like to meet?</h2>
          <Segmented label="Visit format" options={DELIVERY} value={deliveryPreference} onChange={setDeliveryPreference} />
          <p aria-live="polite" className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">{DELIVERY_NOTE[deliveryPreference]}</p>
        </div>
      )}

      {currentStep === 3 && (
        <form id="booking-details" onSubmit={handleSubmit} noValidate>
          <h1 className="mt-5 text-[2.375rem] font-bold leading-[0.98] tracking-[-0.022em] text-cobalt sm:text-5xl">How do we reach you?</h1>
          <p className="mt-2.5 text-[1.0625rem] leading-relaxed text-muted-foreground">We’ll call within 24 business hours to settle on a time.</p>
          <div className="mt-6 space-y-5">
            <Field label="Full name"><input type="text" required autoComplete="name" value={patientName} onChange={(e) => setPatientName(e.target.value)} className="field" /></Field>
            <Field label="Phone number"><input type="tel" required autoComplete="tel" inputMode="tel" value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} placeholder="(905) 555-0199" className="field" /></Field>
            <Field label="Email"><input type="email" required autoComplete="email" value={patientEmail} onChange={(e) => setPatientEmail(e.target.value)} placeholder="you@example.com" className="field" /></Field>
            <Field label="Preferred practitioner or past care" optional><input type="text" value={priorCareNotes} onChange={(e) => setPriorCareNotes(e.target.value)} placeholder="Someone you’d like to see, or care you’ve had" className="field" /></Field>
            <Field label="Who referred you?" optional><input type="text" value={referredBy} onChange={(e) => setReferredBy(e.target.value)} placeholder="Full name or referral code" className="field" /></Field>
          </div>
        </form>
      )}

      <p className="mt-6 text-sm text-muted-foreground"><Link to="/privacy" className="text-cobalt underline">Privacy Policy</Link> · <Link to="/legal" hash="booking-policy" className="text-cobalt underline">Booking, fees and cancellation policy</Link></p>

      <div className="float-foot foot-fade fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-8 lg:static lg:mt-8 lg:border-0 lg:bg-transparent lg:p-0">
        {errorMsg && <p role="alert" className="mx-auto mb-2.5 max-w-2xl text-[0.9375rem] font-semibold text-destructive max-lg:rounded-panel max-lg:bg-white max-lg:px-4 max-lg:py-3 max-lg:shadow-[0_10px_34px_-6px_rgb(6_11_42/0.2)]">{errorMsg}</p>}
        <div className="float-actions mx-auto flex max-w-2xl gap-2.5">
          {currentStep > 1 && <button type="button" onClick={() => goToStep(currentStep - 1)} className="btn btn-haze">Back</button>}
          {currentStep < 3
            ? <button key="next" type="button" onClick={() => goToStep(currentStep + 1)} className="btn btn-pine flex-1">Continue</button>
            : <button key="send" type="submit" form="booking-details" className="btn btn-pine flex-1">Send request</button>}
        </div>
      </div>
    </div>
  );
}
