import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Phone, ShieldCheck } from 'lucide-react';
import { sendBookingEmails } from '@/lib/booking-email.functions';
import { COVERAGE_SERVICES, coverageService, validateCoverage } from '@/lib/coverage';
import { trackMetaLead } from '@/lib/meta-pixel';
import { saveTriageBooking } from '../utils/storage';
import { Field, PHONE_HREF, Screen, ScreenTitle, Segmented } from '../app/ui';

const INSURERS = ['Sun Life', 'Manulife', 'Canada Life', 'Green Shield', 'Blue Cross', 'Other provider', 'Not sure', 'No insurance'];
const TIMES = ['Morning', 'Afternoon', 'Evening'];

export function CoveragePage({ initialService }: { initialService?: string }) {
  const sendEmails = useServerFn(sendBookingEmails);
  const [service, setService] = useState(coverageService(initialService)?.value ?? '');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [insurer, setInsurer] = useState('');
  const [time, setTime] = useState('Afternoon');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ reference: string; delivered: boolean } | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const validation = validateCoverage({ name, phone, email, service, insurer, consent });
    setError(validation);
    if (validation) return;
    setSubmitting(true);
    try {
      const label = coverageService(service)!.label;
      const params = new URLSearchParams(window.location.search);
      const source = ['utm_source', 'utm_campaign', 'utm_content'].map(key => params.get(key)).filter(Boolean).join(' / ') || 'direct';
      const booking = saveTriageBooking({
        category: `${label}: benefits check`, concerns: [],
        concernDetails: `Coverage check for ${label}. Insurance provider: ${insurer}. Please confirm plan eligibility and limits before booking.`,
        preferredDays: ['Flexible'], preferredTimeWindows: [time], deliveryPreference: 'flexible',
        patientName: name.trim(), patientPhone: phone.trim(), patientEmail: email.trim(),
        priorCareNotes: `Source: general coverage page (${source})`, urgency: 'Priority',
      });
      let delivered = false;
      try {
        const response = await sendEmails({ data: { ...booking, requestType: 'coverage' } });
        delivered = response.ok;
      } catch { /* The confirmation below makes delivery failure explicit. */ }
      await trackMetaLead(booking.referenceNumber);
      setResult({ reference: booking.referenceNumber, delivered });
      window.scrollTo({ top: 0 });
    } catch {
      setError('We could not complete your request. Please call the clinic, or try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <ScreenTitle title="Check my coverage">For any Trinova service. Tell us what care you’re considering and we’ll help check your insurance benefits before you book.</ScreenTitle>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <aside className="self-start rounded-sheet bg-sprout p-6">
          <ShieldCheck className="size-10 text-pine" />
          <h2 className="mt-4 text-2xl font-semibold">Know your benefits first</h2>
          <p className="mt-3 leading-relaxed">Chiropractic, osteopathy, massage, therapy, psychology, nutrition, neurofeedback, orthotics and more.</p>
          <p className="mt-3 leading-relaxed">Coverage and direct billing depend on your plan and service. A request does not guarantee coverage or confirm an appointment.</p>
          <p className="mt-3 leading-relaxed">Please don’t send policy numbers or medical details here.</p>
          <a href={PHONE_HREF} className="btn btn-haze mt-6"><Phone className="size-5" />Call the clinic</a>
        </aside>
        {result ? (
          <div role="status" className="rounded-sheet bg-white p-6">
            <h2 className="text-3xl font-semibold">{result.delivered ? 'Your coverage request is sent' : 'Your request needs confirmation'}</h2>
            <p className="mt-4 leading-relaxed">{result.delivered ? 'The clinic has received your request. Our team will contact you to check your benefits. A confirmation email is on its way.' : 'We could not confirm email delivery to the clinic. Please call us to complete your coverage request.'}</p>
            <p className="mt-5 font-semibold">Reference: {result.reference}</p>
            <a href={PHONE_HREF} className="btn btn-pine mt-6"><Phone className="size-5" />Call the clinic</a>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-5 rounded-sheet bg-white p-6 sm:p-8">
            <Field label="Service"><select className="field" value={service} onChange={event => setService(event.target.value)}><option value="">Choose a service</option>{COVERAGE_SERVICES.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></Field>
            <Field label="Full name"><input className="field" autoComplete="name" value={name} onChange={event => setName(event.target.value)} /></Field>
            <Field label="Mobile number"><input type="tel" className="field" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} /></Field>
            <Field label="Email"><input type="email" className="field" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} /></Field>
            <Field label="Insurance provider"><select className="field" value={insurer} onChange={event => setInsurer(event.target.value)}><option value="">Choose one</option>{INSURERS.map(option => <option key={option}>{option}</option>)}</select></Field>
            <div><p className="mb-2 font-semibold">Best time to call</p><Segmented label="Best time to call" options={TIMES.map(value => ({ value, label: value }))} value={time} onChange={setTime} /></div>
            <label className="flex items-start gap-3 leading-relaxed"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-pine" checked={consent} onChange={event => setConsent(event.target.checked)} />I agree to be contacted by Trinova Wellness Centre about this request.</label>
            {error && <p role="alert" className="font-semibold text-destructive">{error}</p>}
            <button type="submit" disabled={submitting} className="btn btn-pine w-full">{submitting ? 'Sending request…' : 'Check my coverage'}</button>
          </form>
        )}
      </div>
    </Screen>
  );
}