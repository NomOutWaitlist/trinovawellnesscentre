import React, { useState } from 'react';
import {
  Phone, MapPin, Clock, Car, ShieldCheck, CheckCircle2, ChevronRight, HardHat, Laptop, ShoppingBag, CalendarCheck,
} from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { TrinovaLogo } from '../components/TrinovaLogo';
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

// Confirmed by the clinic on 2026-12-02. HST treatment still to be confirmed.
const INITIAL_FEE = { label: 'Initial visit', minutes: 50, price: 150, first: true } as const;
const FOLLOW_UP_30 = { label: 'Follow-up', minutes: 30, price: 90, first: false } as const;
const FOLLOW_UP_45 = { label: 'Follow-up', minutes: 45, price: 135, first: false } as const;
const FEES = [INITIAL_FEE, FOLLOW_UP_30, FOLLOW_UP_45] as const;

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
      const res = await sendBookingEmails({ data: {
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

  const inputCls = 'w-full rounded-md border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-800 focus:border-trinova-blue focus:outline-none focus:ring-2 focus:ring-trinova-blue/20';
  const labelCls = 'block text-sm font-semibold text-slate-700 mb-1.5';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased pb-24 lg:pb-0">
      {/* Slim header: logo + phone only */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="bg-trinova-blue text-white text-xs py-2 px-4">
          <div className="max-w-6xl mx-auto flex items-center justify-center sm:justify-between gap-4">
            <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-leaf-green-light" />Unit 204, 178 John St, Brampton</span>
            <span className="hidden sm:flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-leaf-green-light" />Mon to Fri 8:30 AM to 7:30 PM | Sat 9 AM to 4 PM</span>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <a href="/" aria-label="Trinova Wellness Centre home"><TrinovaLogo size="sm" /></a>
          <a href="tel:+19054957748" className="btn-pill-outline text-sm px-4 py-2">
            <Phone className="w-4 h-4 text-leaf-green" /><span className="sm:hidden">Call</span><span className="hidden sm:inline">{CLINIC_INFO.phoneDisplay}</span>
          </a>
        </div>
      </header>

      {/* Hero + form */}
      <section className="clinic-intro bg-trinova-blue-light/60 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-start">
          <div>
            <p className="text-sm font-semibold text-leaf-green mb-3">Osteopathy · Trinova Wellness Centre · Brampton</p>
            <h1 className="font-heading text-3xl sm:text-5xl font-semibold text-trinova-blue leading-tight">
              Your benefits may already cover osteopathy. We'll check for you.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              For back, neck and shoulder tension from long shifts, long drives and long days at a desk. {osteopath.name}, our {osteopath.role.toLowerCase()} with nine years of experience, uses gentle hands-on techniques and looks at how your whole body moves. Send your details and we'll call you to see what your plan covers.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-xs font-bold text-slate-700">
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#00A651]" />Direct billing to major insurers</span>
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#0033A0]" />No referral needed</span>
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#00A651]" />Free on-site parking</span>
              <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#0033A0]" />Appointments Mon, Tue & Wed</span>
            </div>
            <div className="mt-8 bg-white border border-slate-200 border-l-4 border-l-[#00A651] rounded-lg p-4 max-w-xl">
              <p className="text-sm text-slate-700"><strong className="text-trinova-blue">Many benefit plans reset on January 1.</strong> {osteopath.firstName} usually books about two weeks ahead, so send your request now if you'd like to use this year's coverage before December 31.</p>
            </div>
            {/* Add a real photo of the treatment room or Yvonne with a patient here once available. */}
          </div>

          <div id="benefits-check" className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 scroll-mt-28">
            {reference ? (
              <div className="text-center py-6 space-y-4" role="status">
                <div className="w-16 h-16 bg-[#E8F8F0] rounded-full flex items-center justify-center mx-auto text-[#00A651]"><CheckCircle2 className="w-8 h-8" /></div>
                <h2 className="font-heading text-2xl font-semibold text-trinova-blue">Thanks, we've got your request.</h2>
                <p className="text-slate-600">
                  {CALLBACK.name}, {CALLBACK.role}, will call you at the time you chose to check your coverage and find a time with {osteopath.firstName}.{' '}
                  {emailSent
                    ? 'A confirmation is on its way to your email.'
                    : 'We had trouble sending the automatic email confirmation, so please call us if you want immediate confirmation.'}
                </p>
                <p className="text-sm text-slate-500">Reference: <strong>{reference}</strong></p>
                <a href="tel:+19054957748" className="btn-pill-outline w-full mt-2"><Phone className="w-4 h-4 text-leaf-green" />Prefer to call now? {CLINIC_INFO.phoneDisplay}</a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-leaf-green">Free · takes 30 seconds</p>
                  <h2 className="font-heading text-2xl font-semibold text-trinova-blue mt-1">Check your osteopathy coverage</h2>
                  <p className="text-sm text-slate-500 mt-1">{CALLBACK.firstName}, our clinic director, will call you, check your plan and book a time that suits you.</p>
                </div>
                <div><label htmlFor="lp-name" className={labelCls}>Full name</label>
                  <input id="lp-name" className={inputCls} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label htmlFor="lp-phone" className={labelCls}>Mobile number</label>
                    <input id="lp-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(905) 555-0123" className={inputCls} value={phone} onChange={e => setPhone(e.target.value)} /></div>
                  <div><label htmlFor="lp-email" className={labelCls}>Email</label>
                    <input id="lp-email" type="email" autoComplete="email" className={inputCls} value={email} onChange={e => setEmail(e.target.value)} /></div>
                </div>
                <div><label htmlFor="lp-insurer" className={labelCls}>Insurance provider</label>
                  <select id="lp-insurer" className={inputCls} value={insurer} onChange={e => setInsurer(e.target.value)}>
                    <option value="">Choose one</option>
                    {INSURERS.map(i => <option key={i}>{i}</option>)}
                  </select></div>
                <fieldset>
                  <legend className={labelCls}>Best time to call</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {TIMES.map(t => (
                      <button type="button" key={t} onClick={() => setTime(t)} aria-pressed={time === t}
                        className={`rounded-md border px-2 py-2.5 text-sm font-semibold transition-colors ${time === t ? 'bg-trinova-blue border-trinova-blue text-white' : 'bg-white border-slate-300 text-slate-700 hover:border-trinova-blue'}`}>
                        {t.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="flex items-start gap-3 text-xs text-slate-500 leading-relaxed">
                  <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#00A651] shrink-0" />
                  I agree to be contacted by Trinova Wellness Centre about this request. We only use your details to contact you about booking.
                </label>
                {error && <p className="text-sm font-semibold text-red-600" role="alert">{error}</p>}
                <button type="submit" disabled={submitting} className="btn-pill-leaf w-full text-base py-3.5 disabled:opacity-60">
                  {submitting ? 'Sending request...' : <>Check my coverage <ChevronRight className="w-5 h-5" /></>}
                </button>
                <p className="text-center text-sm text-slate-500">Prefer to talk? <a href="tel:+19054957748" className="font-semibold text-trinova-blue">Call {CLINIC_INFO.phoneDisplay}</a></p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Google reviews: rating summary + verbatim quotes, placed right under the hero for trust */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
          <div className="flex items-center gap-4">
            <div className="font-heading text-5xl font-bold text-trinova-blue leading-none">{GOOGLE_REVIEWS.rating.toFixed(1)}</div>
            <div>
              <div className="text-xl tracking-widest text-[#F5A623]" aria-label={`${GOOGLE_REVIEWS.rating} out of 5 stars`}>{'★★★★★'}</div>
              <p className="text-sm text-slate-600">{GOOGLE_REVIEWS.count} Google reviews for Trinova Wellness Centre</p>
            </div>
          </div>
          <a href={GOOGLE_REVIEWS.url} target="_blank" rel="noopener noreferrer" className="btn-pill-outline text-sm">Read our Google reviews</a>
        </div>
        {SHOW_REVIEW_QUOTES && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold uppercase tracking-wider text-leaf-green">What patients say about Trinova</p>
              <div className="hidden sm:flex gap-2">
                <button type="button" aria-label="Previous reviews" onClick={() => document.getElementById('review-track')?.scrollBy({ left: -340, behavior: 'smooth' })} className="w-9 h-9 rounded-full border border-slate-300 text-trinova-blue font-bold hover:border-trinova-blue">&lsaquo;</button>
                <button type="button" aria-label="Next reviews" onClick={() => document.getElementById('review-track')?.scrollBy({ left: 340, behavior: 'smooth' })} className="w-9 h-9 rounded-full border border-slate-300 text-trinova-blue font-bold hover:border-trinova-blue">&rsaquo;</button>
              </div>
            </div>
            <div id="review-track" className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-1 px-1" style={{ scrollbarWidth: 'thin' }}>
              {REVIEW_QUOTES.map(r => (
                <figure key={r.name} className="snap-start shrink-0 w-[82%] sm:w-80 bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
                  <div>
                    <blockquote className="text-slate-700 leading-relaxed">&ldquo;{r.text}&rdquo;</blockquote>
                  </div>
                  <figcaption className="mt-4 text-sm text-slate-500"><span className="font-semibold text-trinova-blue">{r.name}</span> · Google review, {r.when}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Sound familiar */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-wider text-leaf-green">Sound familiar?</p>
        <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-trinova-blue mt-2">Brampton works hard. So do your back, neck and shoulders.</h2>
        <div className="grid md:grid-cols-3 gap-5 mt-8">
          {[
            { icon: HardHat, tag: 'Long shifts', line: 'Lifting, bending, concrete floors. Stiff by Friday.', body: 'Warehouse, trades, healthcare and retail shifts put the same muscles to work hour after hour.' },
            { icon: Laptop, tag: 'Desk and driving', line: 'Laptop all day. The 410 both ways. Phone in bed.', body: 'Hours of sitting and screens can leave the neck and shoulders tight by evening.' },
            { icon: ShoppingBag, tag: 'Everyday life', line: 'Kids, groceries and everything in between.', body: 'Everyday load adds up, and a hands-on assessment can help you understand what is going on.' },
          ].map(({ icon: Icon, tag, line, body }) => (
            <div key={tag} className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="w-10 h-10 rounded-md bg-trinova-blue-light flex items-center justify-center text-trinova-blue"><Icon className="w-5 h-5" /></div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-leaf-green">{tag}</p>
              <p className="font-heading text-lg font-semibold text-trinova-blue mt-1 leading-snug">{line}</p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Meet Yvonne (what osteopathy is, folded in) */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid lg:grid-cols-[0.9fr_1.1fr] gap-12 items-start">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-leaf-green">Meet your osteopath</p>
            <div className="flex items-center gap-4 mt-4">
              {osteopath.imageUrl
                ? <img src={osteopath.imageUrl} alt={osteopath.name} width={88} height={88} className="w-22 h-22 shrink-0 rounded-full object-cover border-2 border-white ring-2 ring-trinova-blue-light" />
                : <div aria-hidden="true" className="rounded-full bg-trinova-blue text-white font-heading font-bold text-2xl flex items-center justify-center shrink-0 ring-2 ring-trinova-blue-light" style={{ width: 88, height: 88 }}>YF</div>}
              <div>
                <h3 className="font-heading text-xl font-semibold text-trinova-blue">{osteopath.name}</h3>
                <p className="text-sm text-slate-500">{osteopath.role}</p>
              </div>
            </div>
            <ul className="mt-5 space-y-2 text-sm text-slate-700">
              {['Nine years of clinical experience', 'Diploma in Manual Osteopathy, National Academy of Osteopathy', 'Member of ACMA', 'Currently pursuing doctoral studies in osteopathy'].map(item => (
                <li key={item} className="flex items-start gap-2.5"><CheckCircle2 className="w-4 h-4 text-leaf-green shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
            <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-trinova-blue bg-trinova-blue-light rounded-md px-3 py-2.5">
              <Clock className="w-4 h-4 text-leaf-green shrink-0" />{OSTEO_HOURS} · usually booked about two weeks ahead
            </div>
          </div>
          <div>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-trinova-blue">Gentle, hands-on care that looks at the whole body</h2>
            <p className="mt-4 text-slate-600 leading-relaxed">Osteopathic manual therapy uses soft-tissue work, gentle joint movement and myofascial release. {osteopath.firstName} looks at how you move as a whole, not just the spot that feels tight. Her treatments help manage musculoskeletal pain, back and neck pain, headaches, joint stiffness, postural imbalances and stress-related tension, and her knowledge of holistic nutrition supports a whole-person approach.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['Back & neck pain', 'Headaches', 'Joint stiffness', 'Postural imbalances', 'Stress-related tension'].map(f => (
                <span key={f} className="text-xs font-semibold text-trinova-blue bg-trinova-blue-light rounded-full px-3 py-1.5">{f}</span>
              ))}
            </div>
            <div className="mt-6 bg-slate-50 border border-slate-200 rounded-md p-4 text-sm text-slate-600"><p className="font-heading font-semibold text-trinova-blue mb-1">Our osteopathy team</p>{TEAM_NOTE} We'll match you with the right time when we call.</div>
            <p className="mt-4 text-sm text-slate-500">Chiropractic and registered massage therapy are also under one roof.</p>
          </div>
        </div>
      </section>

      {/* How it works + fees */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-wider text-leaf-green text-center">How it works</p>
        <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-trinova-blue mt-2 text-center">From request to first visit in three steps</h2>
        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {[
            { icon: Phone, title: `${CALLBACK.firstName} calls you`, body: `${CALLBACK.name}, our ${CALLBACK.role.toLowerCase()}, calls at the time you chose.` },
            { icon: ShieldCheck, title: 'We check your benefits', body: 'We confirm what your plan covers for osteopathy before you book, so you know what you will pay.' },
            { icon: CalendarCheck, title: 'Your first visit', body: `A 50-minute assessment and hands-on treatment with ${osteopath.firstName}. We bill your insurer directly where your plan allows.` },
          ].map(({ icon: Icon, title, body }, i) => (
            <div key={title} className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-trinova-blue text-white font-heading font-bold flex items-center justify-center">{i + 1}</span>
                <Icon className="w-5 h-5 text-leaf-green" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-trinova-blue mt-4">{title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-leaf-green">Fees</p>
              <h3 className="font-heading text-2xl font-semibold text-trinova-blue mt-1">Clear prices, before coverage</h3>
            </div>
            <p className="text-sm text-slate-500">Your plan may pay some or all of this. We'll tell you before you book.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 mt-6">
            {FEES.map(f => (
              <div key={`${f.label}-${f.minutes}`} className={`rounded-lg border p-5 ${f.first ? 'border-[#00A651] bg-[#E8F8F0]/50' : 'border-slate-200 bg-slate-50'}`}>
                <p className="font-heading font-semibold text-trinova-blue">{f.label}</p>
                <p className="text-sm text-slate-500">{f.minutes} minutes</p>
                <p className="font-heading text-3xl font-bold text-trinova-blue mt-3">${f.price}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage band */}
      <section className="bg-[#002270] text-slate-200 border-t-2 border-[#00A651]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">Coverage</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white mt-2">Major insurers have paid our patients' osteopathy claims</h2>
            <p className="mt-4 text-slate-300 leading-relaxed max-w-xl">Whether yours pays, and how much, depends on your plan and its yearly limit. We check before your first visit and bill directly where your insurer allows. OHIP does not cover osteopathy.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Sun Life', 'Manulife', 'Canada Life', 'Green Shield', 'Blue Cross', '& more'].map(i => (
                <span key={i} className="text-sm font-semibold border border-white/30 rounded-full px-4 py-1.5">{i}</span>
              ))}
            </div>
          </div>
          <div className="bg-white/5 border border-white/15 rounded-lg p-6 space-y-4">
            <p className="text-white font-heading font-semibold text-lg">Not sure what your plan covers?</p>
            <p className="text-sm text-slate-300">That's what the free benefits check is for. It takes a few minutes on the phone.</p>
            <button type="button" onClick={scrollToForm} className="btn-pill-leaf w-full">Check my coverage <ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-wider text-leaf-green">Questions</p>
        <h2 className="font-heading text-3xl font-semibold text-trinova-blue mt-2 mb-6">Before your first visit</h2>
        {[
          ['Will my insurance cover it?', 'Major insurers, including Sun Life, Manulife, Canada Life, Green Shield and Blue Cross, have paid osteopathy claims for our patients. Every plan is different, so we check yours for free before you book. OHIP does not cover osteopathy.'],
          ['What does it cost if I am not covered?', `The first visit is $${INITIAL_FEE.price} for ${INITIAL_FEE.minutes} minutes. Follow-ups are $${FOLLOW_UP_30.price} for ${FOLLOW_UP_30.minutes} minutes or $${FOLLOW_UP_45.price} for ${FOLLOW_UP_45.minutes} minutes. We'll tell you what your plan pays before you book.`],
          ['Is it the same as chiropractic or massage?', 'They overlap, but osteopathy uses gentle manual techniques and looks at how the whole body moves together. If chiropractic or massage would suit you better, our team will tell you.'],
          ['Do I need a doctor\'s referral?', 'No. You can book directly with us. A few plans ask for a referral before they reimburse; we will tell you if yours does.'],
          ['How many visits will I need?', `It depends on you. ${osteopath.firstName} will talk it through with you at the first visit, and you decide what to book next.`],
          ['Can I come after work?', `Yes. ${osteopath.firstName} sees patients on Mondays and Tuesdays from 12 to 7 pm and usually books about two weeks ahead. Sukhmine Deol, also a manual osteopath, sees patients on Wednesdays from 3:30 to 7:30 pm, and Vishma Lamichhane is available on request.`],
          ['What should I wear, and where do I park?', 'Comfortable clothes you can move in. There is free on-site patient parking at 178 John Street; we are in Unit 204.'],
        ].map(([q, a]) => (
          <details key={q} className="group border-b border-slate-200 py-4">
            <summary className="flex justify-between gap-4 cursor-pointer list-none font-heading font-semibold text-trinova-blue">
              {q}<span className="text-leaf-green text-xl leading-none group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-3 text-slate-600 leading-relaxed">{a}</p>
          </details>
        ))}
      </section>

      {/* Final CTA */}
      <section className="bg-trinova-blue-light/60 border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <h2 className="font-heading text-3xl font-semibold text-trinova-blue">Find out what your plan covers</h2>
          <p className="mt-3 text-slate-600">Free, no obligation. {CALLBACK.firstName} will call you back and book a time with {osteopath.firstName} if you'd like one.</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button type="button" onClick={scrollToForm} className="btn-pill-leaf">Check my coverage <ChevronRight className="w-5 h-5" /></button>
            <a href="tel:+19054957748" className="btn-pill-outline"><Phone className="w-4 h-4 text-leaf-green" />{CLINIC_INFO.phoneDisplay}</a>
          </div>
        </div>
      </section>

      {/* Visit */}
      <section className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid md:grid-cols-3 gap-6 text-sm">
          <div className="flex gap-3"><MapPin className="w-5 h-5 text-leaf-green shrink-0" /><div><p className="font-heading font-semibold text-trinova-blue">Address</p><p className="text-slate-600">{CLINIC_INFO.address}, {CLINIC_INFO.city}, ON {CLINIC_INFO.postalCode}</p><a className="text-trinova-blue font-semibold" href="https://maps.google.com/?q=178+John+Street+Unit+204+Brampton+ON+L6W2Z1" target="_blank" rel="noopener noreferrer">Get directions</a></div></div>
          <div className="flex gap-3"><Clock className="w-5 h-5 text-leaf-green shrink-0" /><div><p className="font-heading font-semibold text-trinova-blue">Hours</p>{CLINIC_INFO.hours.map(h => <p key={h.days} className="text-slate-600">{h.days}: {h.time}</p>)}</div></div>
          <div className="flex gap-3"><Car className="w-5 h-5 text-leaf-green shrink-0" /><div><p className="font-heading font-semibold text-trinova-blue">Parking</p><p className="text-slate-600">Free on-site patient parking</p><a href="tel:+19054957748" className="text-trinova-blue font-semibold">{CLINIC_INFO.phoneDisplay}</a></div></div>
        </div>
      </section>

      <footer className="bg-[#002270] text-slate-400 text-xs border-t-2 border-[#00A651]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-2">
          <p>Osteopathic manual practitioners are not regulated under Ontario's Regulated Health Professions Act. Experiences vary from person to person. Coverage is subject to your benefit plan's terms.</p>
          <p>
            We use the details you send only to contact you about your request, and we never sell them. © 2026 {CLINIC_INFO.legalName} · Brampton, Ontario ·{' '}
            <a href="/" className="underline">trinovacentre.com</a> ·{' '}
            <a href="/privacy" className="underline">Privacy Policy</a> ·{' '}
            <button type="button" onClick={openCookieSettings} className="underline cursor-pointer">Cookie settings</button>
          </p>
        </div>
      </footer>

      {/* Sticky mobile actions */}
      {!reference && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-slate-200 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] grid grid-cols-[1fr_1.5fr] gap-3">
          <a href="tel:+19054957748" className="btn-pill-outline py-3"><Phone className="w-4 h-4 text-leaf-green" />Call</a>
          <button type="button" onClick={scrollToForm} className="btn-pill-leaf py-3">Check my coverage</button>
        </div>
      )}
    </div>
  );
};