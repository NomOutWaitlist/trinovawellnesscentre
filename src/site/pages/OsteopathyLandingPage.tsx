import React, { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { ChevronLeft, ChevronRight, MapPin, Phone, Star } from 'lucide-react';
import { CLINIC_INFO, OSTEOPATHY_FEES } from '../data/clinicData';
import { TrinovaLogo } from '../components/TrinovaLogo';
import { Accordion, Field, MAPS_HREF, PHONE_HREF, Portrait, Section, Segmented } from '../app/ui';
import { ServiceArt } from '../app/ServiceArt';
import { saveTriageBooking } from '../utils/storage';
import { sendBookingEmails } from '@/lib/booking-email.functions';
import { trackMetaLead } from '@/lib/meta-pixel';
import { openCookieSettings } from '@/components/CookieConsent';
import yvonnePhoto from '@/assets/yvonne-farquharson.png.asset.json';

/*
 * Paid-ads landing page for osteopathy (Meta campaign).
 * Rendered without the main site header/footer (see SiteChrome in __root.tsx)
 * so visitors stay focused on one action: request a benefits check.
 * Requests go through the same booking storage + email flow as /book.
 */

const INSURERS = ['Sun Life', 'Manulife', 'Canada Life', 'Green Shield', 'Blue Cross', 'Other provider', 'Not sure', 'No insurance'];
const TIMES = ['Morning (9am - 12pm)', 'Afternoon (12pm - 4pm)', 'Evening (4pm - 7:30pm)'] as const;

// Yvonne's profile text and photo were supplied by the clinic.
// Google reviews summary. Update rating/count from the live Google Business Profile before launch
// (rating 4.8 confirmed by Sid on 2026-12-01; review count still needs checking). Set `url` to the profile's review link.
const GOOGLE_REVIEWS = {
  rating: 4.8,
  count: 45,
  url: 'https://www.google.com/maps/search/?api=1&query=Trinova+Wellness+Centre+178+John+St+Brampton',
};

// Whole sentences copied from public Google reviews of the clinic (not osteopathy-specific).
// Set SHOW_REVIEW_QUOTES to false to hide the slider if a regulatory college objects to testimonials.
const SHOW_REVIEW_QUOTES = true;
const REVIEW_QUOTES = [
  // Osteopathy review (names the clinic's previous osteopath; paste the full text from Google if preferred).
  { text: 'I had knee injuries then I met Manual, an Osteopath Vishma Lamichhane.', name: 'Shiv', when: '2 years ago' },
  { text: 'The staff is just amazing. They all have such a great attitude.', name: 'Jermaine M.', when: 'a year ago' },
  { text: 'I cannot recommend TriNova highly enough!', name: 'Eze B.', when: 'a year ago' },
  { text: 'Their care goes beyond your immediate needs; they invest in your healthiest life!', name: 'Russell H.', when: '2 years ago' },
  { text: 'Best clinic best owner. Good services. I highly recommend this clinic for all your rehab services.', name: 'Mr. Gill', when: 'a year ago' },
];

const FEES = OSTEOPATHY_FEES;
const [INITIAL_FEE, FOLLOW_UP_30, FOLLOW_UP_45] = FEES;

const OSTEO_HOURS = 'Mon & Tue, 12 to 7 pm';
// Other manual osteopaths at Trinova (confirmed 2026-12-02). Credentials not yet supplied, so none are shown.
const TEAM_NOTE = 'Prefer Wednesdays? Sukhmine Deol, manual osteopath, sees patients Wednesdays from 3:30 to 7:30 pm. Vishma Lamichhane, M.OMSc, is available on request.';
// Person who returns leads from this page.
const CALLBACK = { name: 'Jennifer Anthony', firstName: 'Jennifer', role: 'Clinic Director' };

const osteopath = {
  name: 'Yvonne Farquharson',
  firstName: 'Yvonne',
  credentials: 'Diploma in Manual Osteopathy',
  role: 'Osteopathic Manual Practitioner',
  imageUrl: yvonnePhoto.url,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const OsteopathyLandingPage: React.FC = () => {
  const sendEmails = useServerFn(sendBookingEmails);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [insurer, setInsurer] = useState('');
  const [time, setTime] = useState<string>(TIMES[1]);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState<boolean>(true);

  const scrollToForm = () => document.getElementById('benefits-check')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();

    if (!cleanName) return setError('Please enter your full name.');
    if (cleanPhone.replace(/\D/g, '').length < 10) return setError('Please enter a 10-digit phone number so we can call you.');
    if (!EMAIL_RE.test(cleanEmail)) return setError('Please enter a valid email address so we can send your confirmation.');
    if (!insurer) return setError('Please choose your insurance provider, or "Not sure".');
    if (!consent) return setError('Please agree to be contacted so we can call you back.');

    setSubmitting(true);
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const source = [params.get('utm_source'), params.get('utm_campaign'), params.get('utm_content')].filter(Boolean).join(' / ') || 'direct';

    const booking = saveTriageBooking({
      category: 'Osteopathy: free benefits check',
      concerns: [],
      concernDetails: `Free benefits check request. Insurance provider: ${insurer}. Please call to check osteopathy coverage and book with ${osteopath.name}.`,
      preferredDays: ['Flexible'],
      preferredTimeWindows: [time],
      deliveryPreference: 'in-person',
      patientName: cleanName,
      patientPhone: cleanPhone,
      patientEmail: cleanEmail,
      priorCareNotes: `Source: osteopathy landing page (${source})`,
      urgency: 'Priority',
    });

    let delivered = false;
    try {
      const res = await sendEmails({ data: {
        referenceNumber: booking.referenceNumber,
        category: booking.category,
        concerns: booking.concerns,
        concernDetails: booking.concernDetails,
        preferredDays: booking.preferredDays,
        preferredTimeWindows: booking.preferredTimeWindows,
        deliveryPreference: booking.deliveryPreference,
        patientName: booking.patientName,
        patientPhone: booking.patientPhone,
        patientEmail: booking.patientEmail,
        priorCareNotes: booking.priorCareNotes,
      } });
      delivered = Boolean(res?.ok);
      if (!delivered) console.error('Booking email failed', res?.error);
    } catch (err) {
      console.error('Booking email failed', err);
    }

    // Meta Pixel: fire a consent-gated Lead event with a stable eventID and no form data.
    await trackMetaLead(booking.referenceNumber);

    setEmailSent(delivered);
    setReference(booking.referenceNumber);
    setSubmitting(false);
    setTimeout(scrollToForm, 50);
  };

  const faqs = [
    ['Will my insurance cover it?', 'Major insurers, including Sun Life, Manulife, Canada Life, Green Shield and Blue Cross, have paid osteopathy claims for our patients. Every plan is different, so we check yours for free before you book. OHIP does not cover osteopathy.'],
    ['What does it cost if I am not covered?', `The first visit is $${INITIAL_FEE.price} for ${INITIAL_FEE.minutes} minutes. Follow-ups are $${FOLLOW_UP_30.price} for ${FOLLOW_UP_30.minutes} minutes or $${FOLLOW_UP_45.price} for ${FOLLOW_UP_45.minutes} minutes. We'll tell you what your plan pays before you book.`],
    ['Is it the same as chiropractic or massage?', 'They overlap, but osteopathy uses gentle manual techniques and looks at how the whole body moves together. If chiropractic or massage would suit you better, our team will tell you.'],
    ['Do I need a doctor\'s referral?', 'No. You can book directly with us. A few plans ask for a referral before they reimburse; we will tell you if yours does.'],
    ['How many visits will I need?', `It depends on you. ${osteopath.firstName} will talk it through with you at the first visit, and you decide what to book next.`],
    ['Can I come after work?', `Yes. ${osteopath.firstName} sees patients on Mondays and Tuesdays from 12 to 7 pm and usually books about two weeks ahead. Sukhmine Deol, also a manual osteopath, sees patients on Wednesdays from 3:30 to 7:30 pm, and Vishma Lamichhane is available on request.`],
    ['What should I wear, and where do I park?', 'Comfortable clothes you can move in. There is free on-site patient parking at 178 John Street; we are in Unit 204.'],
  ].map(([q, a]) => ({ q, a }));
  const scrollReviews = (by: number) => document.getElementById('review-track')?.scrollBy({ left: by, behavior: 'smooth' });

  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      {/* Slim header: logo and phone only, so ad visitors stay on one task. */}
      <header className="pointer-events-none sticky top-0 z-40 pt-[env(safe-area-inset-top)] max-lg:-mb-16 lg:pointer-events-auto lg:bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-3 lg:h-20 lg:px-10">
          <a href="/" aria-label="Trinova Wellness Centre home" className="pointer-events-auto max-lg:flex max-lg:h-12 max-lg:items-center max-lg:rounded-full max-lg:bg-white max-lg:px-4 max-lg:shadow-[0_8px_28px_-8px_rgb(6_11_42/0.35)] max-lg:[&_.trinova-logo]:!w-[6.5rem]"><TrinovaLogo size="sm" /></a>
          <a href={PHONE_HREF} aria-label={`Call ${CLINIC_INFO.phoneDisplay}`} className="pointer-events-auto flex h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-haze px-3 font-heading font-semibold text-cobalt max-lg:size-12 max-lg:bg-white max-lg:p-0 max-lg:text-foreground max-lg:shadow-[0_8px_28px_-8px_rgb(6_11_42/0.35)]">
            <Phone className="size-5" /><span className="hidden lg:inline">{CLINIC_INFO.phoneDisplay}</span>
          </a>
        </div>
      </header>

      <main>
        <section className="surface art-cobalt relative text-white max-lg:!bg-[var(--art)]">
          <ServiceArt id="osteopathy" closer={0.6} insets={{ top: 64, bottom: 96 }} className="absolute inset-x-0 top-0 h-[25rem] lg:hidden" />
          <div className="relative mx-auto max-w-6xl lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-10 lg:py-14">
            <div className="px-5 pb-8 pt-[17rem] max-lg:bg-[linear-gradient(to_bottom,transparent_12rem,var(--art)_24.5rem)] lg:p-0">
              <h1 className="text-[clamp(2.125rem,9.8vw,2.75rem)] text-balance font-bold leading-[0.97] tracking-[-0.022em] sm:text-6xl">Your benefits may already cover osteopathy. We’ll check for you.</h1>
              <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-blue-50">For back, neck and shoulder tension from long shifts, long drives and long days at a desk. Send your details and we’ll call you to see what your plan covers.</p>
              <ul className="mt-5 flex flex-wrap gap-2 text-[0.9375rem] font-medium leading-snug lg:grid lg:grid-cols-2 lg:gap-x-5 lg:gap-y-2.5 lg:font-semibold">
                {['Direct billing to major insurers', 'No referral needed', 'Free on-site parking', 'Appointments Mon, Tue and Wed'].map((t) => <li key={t} className="max-lg:rounded-full max-lg:bg-white/15 max-lg:px-3.5 max-lg:py-2 lg:border-t lg:border-white/25 lg:pt-2.5">{t}</li>)}
              </ul>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-blue-50"><strong className="text-marigold">Many benefit plans reset on January 1.</strong> Check your remaining benefits and your plan’s renewal date before booking.</p>
            </div>

            <div id="benefits-check" className="scroll-mt-16 rounded-t-sheet bg-white p-5 pt-7 text-foreground max-lg:bg-background sm:p-8 lg:scroll-mt-24 lg:self-start lg:rounded-sheet">
              {reference ? (
                <div role="status">
                  <h2 className="text-3xl font-semibold leading-tight text-cobalt">{emailSent ? 'Thanks, we’ve got your request' : 'Your request needs confirmation'}</h2>
                  <p className="mt-3 text-[1.0625rem] leading-relaxed">
                    {emailSent ? `${CALLBACK.name}, ${CALLBACK.role}, will call you at the time you chose to check your coverage and find a time with ${osteopath.firstName}.` : 'We could not confirm email delivery to the clinic. Please call us to complete your request.'}{' '}
                    {emailSent
                      ? 'A confirmation is on its way to your email.'
                      : 'We had trouble sending the automatic email confirmation, so please call us if you want immediate confirmation.'}
                  </p>
                  <div className="mt-5 rounded-panel surface px-5 py-4 text-white"><p className="text-[0.9375rem] text-blue-100">Reference number</p><p className="font-heading text-2xl font-semibold tabular-nums">{reference}</p></div>
                  <a href={PHONE_HREF} className="btn btn-haze mt-5 w-full"><Phone className="size-5" />Call now instead</a>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="text-[1.75rem] font-semibold leading-tight text-cobalt">Check your osteopathy coverage</h2>
                    <p className="mt-1.5 text-base leading-relaxed text-muted-foreground">Free, and takes about 30 seconds. {CALLBACK.firstName}, our clinic director, will call you, check your plan and book a time that suits you.</p>
                  </div>
                  <Field label="Full name"><input className="field" autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></Field>
                  <Field label="Mobile number"><input type="tel" inputMode="tel" autoComplete="tel" placeholder="(905) 555-0123" className="field" value={phone} onChange={e => setPhone(e.target.value)} /></Field>
                  <Field label="Email"><input type="email" autoComplete="email" className="field" value={email} onChange={e => setEmail(e.target.value)} /></Field>
                  <Field label="Insurance provider">
                    <select className="field" value={insurer} onChange={e => setInsurer(e.target.value)}>
                      <option value="">Choose one</option>
                      {INSURERS.map(i => <option key={i}>{i}</option>)}
                    </select>
                  </Field>
                  <div>
                    <p className="mb-1.5 text-[0.9375rem] font-semibold">Best time to call</p>
                    <Segmented label="Best time to call" options={TIMES.map(t => ({ value: t as string, label: t.split(' ')[0] }))} value={time} onChange={setTime} />
                    <p className="mt-1.5 text-sm text-muted-foreground">{time.slice(time.indexOf('(') + 1, -1).replace(' - ', ' to ')}</p>
                  </div>
                  <label className="flex items-start gap-3 text-[0.9375rem] leading-snug text-muted-foreground">
                    <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-0.5 size-6 shrink-0 accent-pine" />
                    I agree to be contacted by Trinova Wellness Centre about this request. We only use your details to contact you about booking.
                  </label>
                  {error && <p className="text-[0.9375rem] font-semibold text-destructive" role="alert">{error}</p>}
                  <button type="submit" disabled={submitting} className="btn btn-pine w-full">{submitting ? 'Sending request…' : 'Check my coverage'}</button>
                </form>
              )}
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-5 pb-14 lg:px-10">
          {/* Google reviews: rating summary and verbatim quotes. */}
          <section className="mt-10">
            <div className="flex items-center gap-4">
              <p className="font-heading text-6xl font-semibold leading-none text-cobalt">{GOOGLE_REVIEWS.rating.toFixed(1)}</p>
              <div>
                <div role="img" aria-label={`${GOOGLE_REVIEWS.rating} out of 5 stars`} className="relative inline-flex">
                  <span className="flex text-haze">{[0, 1, 2, 3, 4].map(n => <Star key={n} className="size-6 fill-current" strokeWidth={0} />)}</span>
                  <span className="absolute inset-0 flex overflow-hidden text-marigold" style={{ width: `${(GOOGLE_REVIEWS.rating / 5) * 100}%` }}>{[0, 1, 2, 3, 4].map(n => <Star key={n} className="size-6 shrink-0 fill-current" strokeWidth={0} />)}</span>
                </div>
                <a href={GOOGLE_REVIEWS.url} target="_blank" rel="noopener noreferrer" className="block text-base font-semibold text-cobalt underline underline-offset-4">{GOOGLE_REVIEWS.count} Google reviews</a>
              </div>
              <div className="ml-auto hidden gap-2 lg:flex">
                <button type="button" aria-label="Previous reviews" onClick={() => scrollReviews(-340)} className="flex size-11 items-center justify-center rounded-full bg-white text-cobalt"><ChevronLeft className="size-5" /></button>
                <button type="button" aria-label="Next reviews" onClick={() => scrollReviews(340)} className="flex size-11 items-center justify-center rounded-full bg-white text-cobalt"><ChevronRight className="size-5" /></button>
              </div>
            </div>
            {SHOW_REVIEW_QUOTES && (
              <div id="review-track" className="swipe mt-5">
                {REVIEW_QUOTES.map(r => (
                  <figure key={r.name} className="flex w-[80%] max-w-80 flex-col justify-between rounded-panel bg-white p-5">
                    <blockquote className="font-heading text-lg font-medium leading-snug">“{r.text}”</blockquote>
                    <figcaption className="mt-4 text-[0.9375rem] text-muted-foreground"><span className="font-semibold text-foreground">{r.name}</span><br />Google review, {r.when}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>

          <Section title="Brampton works hard. So do your back, neck and shoulders.">
            <ServiceArt id="massage" closer={0.92} className="mb-7 h-72 rounded-sheet sm:h-96" />
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                { line: 'Lifting, bending, concrete floors. Stiff by Friday.', body: 'Warehouse, trades, healthcare and retail shifts put the same muscles to work hour after hour.' },
                { line: 'Laptop all day. The 410 both ways. Phone in bed.', body: 'Hours of sitting and screens can leave the neck and shoulders tight by evening.' },
                { line: 'Kids, groceries and everything in between.', body: 'Everyday load adds up, and a hands-on assessment can help you understand what is going on.' },
              ].map(({ line, body }) => (
                <div key={line} className="max-lg:rounded-panel max-lg:bg-white max-lg:p-5 lg:border-t-[3px] lg:border-marigold lg:pt-4"><h3 className="text-xl font-semibold leading-tight">{line}</h3><p className="mt-1.5 text-base leading-relaxed text-muted-foreground">{body}</p></div>
              ))}
            </div>
          </Section>

          <Section title="Meet your osteopath">
            <div className="overflow-hidden rounded-sheet bg-white lg:grid lg:grid-cols-2">
              <div className="p-5 sm:p-8">
                <div className="flex items-center gap-4">
                  <Portrait person={osteopath} eager className="size-24 shrink-0 rounded-panel" />
                  <div><h3 className="text-2xl font-semibold leading-tight text-cobalt">{osteopath.name}</h3><p className="mt-0.5 text-base text-muted-foreground">{osteopath.role}</p></div>
                </div>
                <ul className="mt-5 divide-y divide-border border-y border-border text-base">
                  {['Nine years of clinical experience', 'Diploma in Manual Osteopathy, National Academy of Osteopathy', 'Member of ACMA', 'Currently pursuing doctoral studies in osteopathy'].map(item => <li key={item} className="py-3">{item}</li>)}
                </ul>
                <p className="mt-4 font-heading text-lg font-semibold">{OSTEO_HOURS}</p>
                <p className="text-base text-muted-foreground">Usually booked about two weeks ahead</p>
              </div>
              <div className="bg-sprout p-5 text-[#003a1f] sm:p-8">
                <h3 className="text-2xl font-semibold leading-tight">Gentle, hands-on care that looks at the whole body</h3>
                <p className="mt-3 text-base leading-relaxed">Osteopathic manual therapy uses soft-tissue work, gentle joint movement and myofascial release. {osteopath.firstName} looks at how you move as a whole, not just the spot that feels tight. Her treatments help manage musculoskeletal pain, back and neck pain, headaches, joint stiffness, postural imbalances and stress-related tension, and her knowledge of holistic nutrition supports a whole-person approach.</p>
                <p className="mt-4 text-base leading-relaxed">{TEAM_NOTE} We’ll match you with the right time when we call.</p>
                <p className="mt-4 text-base leading-relaxed">Chiropractic and registered massage therapy are also under one roof.</p>
              </div>
            </div>
          </Section>

          <Section title="From request to first visit">
            <ol className="grid gap-6 sm:grid-cols-3">
              {[
                { title: `${CALLBACK.firstName} calls you`, body: `${CALLBACK.name}, our ${CALLBACK.role.toLowerCase()}, calls at the time you chose.` },
                { title: 'We check your benefits', body: 'We confirm what your plan covers for osteopathy before you book, so you know what you will pay.' },
                { title: 'Your first visit', body: `A ${INITIAL_FEE.minutes}-minute assessment and hands-on treatment with ${osteopath.firstName}. We bill your insurer directly where your plan allows.` },
              ].map(({ title, body }, i) => (
                <li key={title} className="flex gap-4 sm:block">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-heading text-lg font-semibold text-foreground lg:bg-cobalt lg:text-white">{i + 1}</span>
                  <div className="sm:mt-4"><h3 className="text-xl font-semibold leading-tight">{title}</h3><p className="mt-1 text-base leading-relaxed text-muted-foreground">{body}</p></div>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="Clear prices, before coverage" intro="Your plan may pay some or all of this. We’ll tell you before you book.">
            <ul className="overflow-hidden rounded-panel bg-white">
              {FEES.map(f => (
                <li key={`${f.label}-${f.minutes}`} className="flex items-center justify-between border-b border-border px-5 py-4 last:border-0 sm:px-8">
                  <span><span className="block font-heading text-lg font-semibold">{f.label}</span><span className="block text-base text-muted-foreground">{f.minutes} minutes</span></span>
                  <span className="font-heading text-3xl font-semibold text-cobalt tabular-nums">${f.price}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section>
            <div className="rounded-sheet surface-night p-6 text-white sm:p-10">
              <h2 className="max-w-xl text-[1.75rem] font-semibold leading-tight">Major insurers have paid our patients’ osteopathy claims</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-blue-100">Sun Life, Manulife, Canada Life, Green Shield, Blue Cross and more. Whether yours pays, and how much, depends on your plan and its yearly limit. We check before your first visit and bill directly where your insurer allows. OHIP does not cover osteopathy.</p>
              <button type="button" onClick={scrollToForm} className="btn btn-sprout mt-6 w-full sm:w-auto">Check my coverage</button>
            </div>
          </Section>

          <Section title="Before your first visit"><Accordion items={faqs} /></Section>

          <Section title="Where to find us">
            <div className="rounded-panel bg-white p-6 text-base leading-relaxed sm:flex sm:items-end sm:justify-between">
              <div>
                <p className="font-heading text-2xl font-semibold leading-tight text-cobalt">{CLINIC_INFO.address}</p>
                <p className="text-muted-foreground">{CLINIC_INFO.city}, ON {CLINIC_INFO.postalCode}. Free on-site patient parking.</p>
                <div className="mt-3">{CLINIC_INFO.hours.map(h => <p key={h.days}>{h.days}: {h.time}</p>)}</div>
              </div>
              <a href={MAPS_HREF} target="_blank" rel="noopener noreferrer" className="btn btn-haze mt-5 w-full sm:mt-0 sm:w-auto"><MapPin className="size-5" />Get directions</a>
            </div>
          </Section>
        </div>
      </main>

      <footer className="lg:border-t lg:border-border lg:bg-white text-[0.9375rem] leading-relaxed text-muted-foreground">
        <div className="mx-auto max-w-6xl space-y-3 px-5 py-8 lg:px-10">
          <p>Osteopathic manual practitioners are not regulated under Ontario’s Regulated Health Professions Act. Experiences vary from person to person. Coverage is subject to your benefit plan’s terms.</p>
          <p>We use the details you send only to contact you about your request, and we never sell them.</p>
          <p className="flex flex-wrap gap-x-5">
            <span>© 2026 {CLINIC_INFO.legalName}, Brampton, Ontario</span>
            <a href="/" className="underline underline-offset-4">trinovacentre.com</a>
            <a href="/privacy" className="underline underline-offset-4">Privacy policy</a>
            <a href="/legal" className="underline underline-offset-4">Policies and patient forms</a>
            <button type="button" onClick={openCookieSettings} className="underline underline-offset-4">Cookie settings</button>
          </p>
        </div>
      </footer>

      {!reference && (
        <div className="float-foot float-actions fixed inset-x-0 bottom-0 z-40 flex gap-2 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-8 lg:hidden">
          <a href={PHONE_HREF} className="btn btn-haze"><Phone className="size-5" />Call</a>
          <button type="button" onClick={scrollToForm} className="btn btn-pine flex-1">Check my coverage</button>
        </div>
      )}
    </div>
  );
};
