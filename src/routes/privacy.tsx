import { createFileRoute } from '@tanstack/react-router';
import { pageHead } from '@/lib/seo';
import { CLINIC_INFO } from '@/site/data/clinicData';
import { openCookieSettings } from '@/components/CookieConsent';

export const Route = createFileRoute('/privacy')({
  head: () => pageHead('/privacy'),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="bg-slate-50 py-14 px-4 sm:px-6 lg:px-8">
      <article className="max-w-3xl mx-auto bg-white rounded-xl border border-slate-200 p-6 sm:p-10 space-y-6 text-sm text-slate-700 leading-relaxed">
        <header className="space-y-2 border-b border-slate-200 pb-5">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-trinova-blue">
            Privacy Policy
          </h1>
          <p className="text-slate-600">
            How {CLINIC_INFO.legalName} collects, uses, and protects information on trinovacentre.com.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-bold text-slate-900">Appointment &amp; inquiry forms</h2>
          <p>
            When you request an appointment, a benefits check, or send a message, we collect the
            contact details and scheduling preferences you submit so our reception team can follow up
            with you. Form submissions are emailed to our clinic reception inbox and are never sold
            to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-bold text-slate-900">Analytics &amp; advertising technologies</h2>
          <p>
            We count basic site visits without identifying you. Optional tracking runs only according
            to your privacy choices:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Analytics (Lovable):</strong> When accepted, measures clicks and site usage so
              we can improve navigation and page clarity.
            </li>
            <li>
              <strong>Advertising (Meta):</strong> When accepted, the Meta Pixel records page views
              and generic form-submission milestones (such as an osteopathy benefits-check request)
              to measure and optimize our Meta ad campaigns. We do not send your name, phone number,
              email address, insurance details, or health information to Meta.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-bold text-slate-900">Your consent choices &amp; opt-outs</h2>
          <p>
            Visitors in Canada, the EU/EEA, the UK, and Switzerland are asked before optional
            analytics or advertising cookies run. You can change or withdraw your consent at any time
            using Cookie settings below, and your choice applies immediately without reloading. We
            also honor your browser&apos;s Global Privacy Control (GPC) signal as a refusal of
            optional analytics and advertising tracking.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={openCookieSettings}
              className="rounded-md bg-trinova-blue px-4 py-2 text-sm font-semibold text-white hover:bg-[#002270] cursor-pointer"
            >
              Open Cookie settings
            </button>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-bold text-slate-900">Contact us</h2>
          <p>
            If you have questions about your privacy or want to request changes to your information,
            contact {CLINIC_INFO.name} at {CLINIC_INFO.address}, {CLINIC_INFO.city}, ON{' '}
            {CLINIC_INFO.postalCode}, call{' '}
            <a href="tel:+19054957748" className="font-semibold text-trinova-blue underline">
              {CLINIC_INFO.phoneDisplay}
            </a>
            , or email{' '}
            <a href="mailto:trinovawellnesscentre@gmail.com" className="font-semibold text-trinova-blue underline">
              trinovawellnesscentre@gmail.com
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}