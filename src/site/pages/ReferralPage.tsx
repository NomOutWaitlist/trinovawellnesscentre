import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Screen, ScreenTitle, Section } from '../app/ui';
import { LEGAL_DOCUMENTS } from '@/lib/legal-documents';
import { LegalText } from '@/components/LegalText';

export function ReferralPage() {
  const [copied, setCopied] = useState(false);
  const terms = LEGAL_DOCUMENTS.find(d => d.id === 'referral-terms');
  return <Screen>
    <ScreenTitle title="Tell a friend about Trinova">If you think Trinova could help someone, you may give them our phone number or a link to our website. They decide whether to contact us.</ScreenTitle>
    <div className="rounded-sheet surface p-6 text-white sm:p-9 space-y-5">
      <h2 className="font-heading text-2xl font-semibold">Share the clinic, not their details</h2>
      <p>Please do not send us a friend’s name, contact details or health concerns. We will not tell you whether they contacted us or became a patient.</p>
      <div className="flex flex-wrap gap-3"><a href="tel:+19054957748" className="btn btn-haze">(905) 495-7748</a><button type="button" className="btn btn-pine" onClick={async () => { try { await navigator.clipboard.writeText('https://trinovacentre.com'); setCopied(true); } catch { setCopied(false); } }}>Copy clinic link</button></div>
      <p className="break-words">https://trinovacentre.com</p>{copied && <p role="status">Clinic link copied</p>}
    </div>
    <Section title="Complimentary consultation"><p>Anyone may ask for a complimentary consultation of up to 15 minutes. It is a conversation about fit. It does not include assessment or treatment, and it does not oblige them to book.</p><Link to="/book" className="btn btn-pine mt-5">Book a visit</Link></Section>
    <Section title="Tell a friend terms">{terms?.pages.map((text,i) => <LegalText key={i} text={text} />)}{terms && <a href={terms.pdfUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block text-cobalt underline">Open Tell a friend terms PDF</a>}</Section>
  </Screen>;
}
