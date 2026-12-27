import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { sendBookingEmails } from '@/lib/booking-email.functions';
import { Link } from '@tanstack/react-router';
import { Accessibility, Car, ChevronRight, Mail, MapPin, Phone } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { saveContactInquiry } from '../utils/storage';
import { Field, MAPS_HREF, PHONE_HREF, Screen, ScreenTitle, Section, SuccessPanel } from '../app/ui';
import { useOpenNow } from '../app/useOpenNow';

const TOPICS = [
  ['General Clinical Inquiry', 'General question'],
  ['BrainCore Neurofeedback Question', 'BrainCore neurofeedback'],
  ['The Balance Program (Gut & Metabolic Reset)', 'The Balance Program (gut reset)'],
  ['Post-MVA / WSIB Claim Processing', 'Car accident or WSIB claim'],
  ['Insurance Direct Billing Inquiry', 'Insurance and direct billing'],
  ['Practitioner Specific Question', 'Question for Jennifer Anthony or the team'],
];

export function ContactPage() {
  const sendEmails = useServerFn(sendBookingEmails);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const status = useOpenNow();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(TOPICS[0][0]);
  const [message, setMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !message.trim()) {
      setError('Please enter your name, a valid email, and your message.'); return;
    }
    setSubmitting(true);
    try {
      const inquiry = saveContactInquiry({ name, email, phone, subject, message });
      const response = await sendEmails({ data: {
        requestType: 'contact', referenceNumber: inquiry.id,
        category: subject, concerns: [], concernDetails: message,
        preferredDays: [], preferredTimeWindows: [],
        patientName: name.trim(), patientEmail: email.trim(), patientPhone: phone.trim() || 'Not provided',
        priorCareNotes: 'Source: contact form',
      } });
      if (!response.ok) { setError('We could not confirm delivery. Please call the clinic or try again.'); return; }
      setSentSuccess(true);
      setName(''); setEmail(''); setPhone(''); setMessage('');
    } catch { setError('We could not send your message. Please call the clinic or try again.'); }
    finally { setSubmitting(false); }
  };

  return (
    <Screen>
      <ScreenTitle title="Visit us in Brampton" />
      <div className="overflow-hidden rounded-panel surface text-white">
        <div className="p-6 sm:p-8">
          {status && <p className="mb-4 inline-flex items-center gap-2 text-base font-semibold"><span className={`size-2.5 rounded-full ${status.open ? 'bg-[#4be08a]' : 'bg-marigold'}`} />{status.text}</p>}
          <p className="font-heading text-[1.75rem] font-semibold leading-tight sm:text-4xl">Unit 204, 178 John Street</p>
          <p className="mt-1 text-[1.0625rem] text-blue-100">Brampton, Ontario L6W 2Z1. Near the Queen Street corridor, with easy access from Highway 410.</p>
          <div className="mt-6 flex gap-2.5 sm:max-w-md">
            <a href={MAPS_HREF} target="_blank" rel="noopener noreferrer" className="btn btn-sprout flex-1"><MapPin className="size-5" />Directions</a>
            <a href={PHONE_HREF} className="btn btn-ghost-light flex-1"><Phone className="size-5" />Call</a>
          </div>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <dl className="rounded-panel bg-white px-6 py-4">
          {CLINIC_INFO.hours.map((h) => <div key={h.days} className="border-b border-border py-3 last:border-0"><dt className="text-[0.9375rem] text-muted-foreground">{h.days}</dt><dd className="font-heading text-lg font-semibold">{h.time.replace('By Special Appointment', 'By special appointment')}</dd></div>)}
        </dl>
        <ul className="rounded-panel bg-white px-6 py-4">
          <li className="flex items-center gap-4 border-b border-border py-3"><Car className="size-6 shrink-0 text-pine" /><span><span className="block font-heading text-lg font-semibold">Free parking</span><span className="block text-[0.9375rem] text-muted-foreground">Dedicated visitor spaces on site</span></span></li>
          <li className="flex items-center gap-4 border-b border-border py-3"><Accessibility className="size-6 shrink-0 text-pine" /><span><span className="block font-heading text-lg font-semibold">Elevator access</span><span className="block text-[0.9375rem] text-muted-foreground">Straight up to the second floor</span></span></li>
          <li className="flex items-center gap-4 py-3"><Mail className="size-6 shrink-0 text-pine" /><span className="min-w-0">{CLINIC_INFO.emails.map((m) => <a key={m} href={`mailto:${m}`} className="block break-words py-1 text-[0.9375rem] font-semibold text-cobalt underline underline-offset-4">{m}</a>)}</span></li>
        </ul>
      </div>
      <Link to="/areas-served" className="mt-3 flex min-h-16 items-center justify-between rounded-panel bg-white px-6 font-heading text-lg font-semibold">Drive times from your area<ChevronRight className="size-5 text-cobalt" /></Link>

      <Section title="Send us a message" intro="Questions about services, billing or getting started. We reply by email within one business day.">
        {sentSuccess ? (
          <SuccessPanel>
            <p className="font-heading text-2xl font-semibold">Message sent</p>
            <p className="mt-1 text-base">Our front desk will reply to your email within one business day.</p>
            <button type="button" onClick={() => setSentSuccess(false)} className="btn btn-pine btn-sm mt-4">Send another</button>
          </SuccessPanel>
        ) : (
          <form onSubmit={handleSubmit} className="grid max-w-2xl gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Full name"><input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="field" /></Field></div>
            <Field label="Email"><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" /></Field>
            <Field label="Phone" optional><input type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(905) 555-0177" className="field" /></Field>
            <div className="sm:col-span-2"><Field label="Topic"><select value={subject} onChange={(e) => setSubject(e.target.value)} className="field">{TOPICS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field></div>
            <div className="sm:col-span-2"><Field label="Message"><textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="field" /></Field></div>
            {error && <p role="alert" className="text-destructive sm:col-span-2">{error}</p>}
            <button type="submit" disabled={submitting} className="btn btn-pine sm:col-span-2">{submitting ? 'Sending…' : 'Send message'}</button>
          </form>
        )}
      </Section>
    </Screen>
  );
}
