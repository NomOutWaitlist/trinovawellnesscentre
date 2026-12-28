import { createFileRoute, Link } from '@tanstack/react-router';
import { pageHead } from '@/lib/seo';
import { openCookieSettings } from '@/components/CookieConsent';
import { getGa4MeasurementId } from '@/lib/google-analytics';
import { PRIVACY_POLICY_TEXT, GA4_PRIVACY_TEXT } from '@/lib/privacy-policy';
import { LEGAL_DOCUMENTS } from '@/lib/legal-documents';
import { LegalText } from '@/components/LegalText';

export const Route = createFileRoute('/privacy')({ head: () => pageHead('/privacy'), component: PrivacyPage });
function PrivacyPage() {
  const pdf = LEGAL_DOCUMENTS.find(d => d.id === 'privacy');
  return <div className="mx-auto max-w-5xl px-5 pb-12 pt-3 lg:px-10 lg:pt-10">
    <article className="max-w-2xl space-y-9 text-[1.0625rem] leading-relaxed">
      <header className="space-y-3"><h1 className="text-[2.125rem] font-semibold leading-[1.06] text-cobalt sm:text-5xl">Privacy Policy</h1>
        <p className="text-muted-foreground">How Trinova Wellness Centre Inc. collects, uses, and protects information on trinovacentre.com.</p>
      </header>
      <LegalText text={PRIVACY_POLICY_TEXT} />
      {getGa4MeasurementId() && <section className="space-y-2"><h2 className="text-[1.375rem] font-semibold leading-tight">Analytics</h2><p>{GA4_PRIVACY_TEXT}</p><p>Analytics runs only after you accept analytics cookies, wherever you visit from. Withdrawing consent or sending a Global Privacy Control signal stops it. We exclude booking, service, condition, form, and staff pages, and do not send sensitive page addresses or referrers.</p></section>}
      <section className="space-y-2"><h2 className="text-[1.375rem] font-semibold leading-tight">Hosting and error reporting</h2>
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
        <p>Technical error reporting helps us find and fix website failures. Optional visitor and click analytics from our hosting platform are disabled.</p>
      </section>
      <section className="space-y-3"><h2 className="text-[1.375rem] font-semibold leading-tight">Your privacy choices</h2><button type="button" onClick={openCookieSettings} className="btn btn-haze">Open Cookie settings</button>
        <p><Link to="/legal" hash="health-information" className="text-cobalt underline">Health Information Statement</Link> · <Link to="/legal" hash="accessibility" className="text-cobalt underline">Accessibility and complaints</Link></p>
        {pdf && <a href={pdf.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-cobalt underline">Open supplied Privacy policy PDF</a>}
        <p className="text-muted-foreground">The supplied PDF is reproduced as written. This page reflects the current website analytics settings.</p>
      </section>
    </article>
  </div>;
}
