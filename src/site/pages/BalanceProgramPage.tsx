import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { THE_BALANCE_PROGRAM } from '../data/clinicData';
import { ActionBar } from '../app/ActionBar';
import { ArtHero } from '../app/ServiceArt';
import { Accordion, PHONE_HREF, Screen, Section } from '../app/ui';

const bookSearch = { category: '12-Week Gut Reset' };

const FAQS = [
  { q: 'Why does the program last 12 weeks?', a: 'Digestive healing takes time: about a month to calm inflammation, a month to rebuild healthy gut flora, and a month to test and reintroduce your favourite foods safely.' },
  { q: 'What is included in the program?', a: 'Your 75-minute consultation with Jennifer Anthony, before-and-after body scans, 6 private coaching sessions with Michelle Ching, and complete personal meal plans.' },
  { q: 'Can this be covered by insurance?', a: 'Appointments under Registered Psychotherapy (RP) and Nutritional Consulting are eligible for reimbursement on standard workplace plans.' },
  { q: 'Can I do the gut reset online?', a: 'Yes. Consultations and coaching can be by video from anywhere in Ontario. The body scans at the start and end are done at our Brampton clinic.' },
  { q: 'What does it cost?', a: 'Pricing depends on your personal plan, so we go through it at your consultation.' },
];

const PHASE_COLOURS = ['bg-marigold', 'bg-leaf', 'bg-cobalt'];

export function BalanceProgramPage() {
  const { phases, inclusions } = THE_BALANCE_PROGRAM;
  const [active, setActive] = useState(0);
  return (
    <>
      <ArtHero id="gut-balance">
        <h1 className="text-[clamp(2.5rem,12vw,3.25rem)] font-bold leading-[0.96] tracking-[-0.022em] lg:text-[3.75rem]">The Balance Program: a <span className="whitespace-nowrap">12-week</span> gut reset</h1>
        <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-[#e2f7e9]">Stop daily bloating, discover which foods irritate your stomach, and rebuild your digestion with private coaching and body scans.</p>
        <Link to="/book" search={bookSearch} className="btn btn-sprout mt-6 hidden lg:inline-flex">Book a consultation</Link>
      </ArtHero>
      <Screen>
        <Section title="Your 12 weeks" intro="Tap a phase to see what happens." className="!mt-10">
          <div className="rounded-panel bg-white p-5 sm:p-7">
            <div role="group" aria-label="Program phase" className="grid grid-cols-3 gap-1.5">
              {phases.map((p, i) => (
                <button key={p.phaseNumber} type="button" aria-pressed={active === i} onClick={() => setActive(i)} className="group text-left">
                  <span aria-hidden="true" className="flex gap-1">
                    {[0, 1, 2, 3].map((w) => <span key={w} className={`h-12 flex-1 rounded-md transition-opacity ${PHASE_COLOURS[i]} ${active === i ? '' : 'opacity-25'}`} />)}
                  </span>
                  <span className={`mt-2 block min-h-9 text-[0.9375rem] font-semibold leading-tight ${active === i ? 'text-foreground' : 'text-muted-foreground'}`}>{p.weeks}</span>
                </button>
              ))}
            </div>
            {/* Every phase is in the page and the others are hidden, so readers that don't run scripts still get all three. */}
            <div aria-live="polite" className="mt-4 border-t border-border pt-5">
              {phases.map((phase, i) => (
                <div key={phase.phaseNumber} hidden={active !== i}>
                  <h3 className="text-2xl font-semibold leading-tight">{phase.title.replace('&', 'and')}</h3>
                  <p className="mt-1.5 max-w-2xl text-[1.0625rem] leading-relaxed">{phase.goal}</p>
                  <ul className="mt-4 divide-y divide-border">
                    {phase.keyActions.map((a) => <li key={a} className="py-3 text-base leading-snug text-muted-foreground">{a}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Section>
        <Section title="What’s included">
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {inclusions.map((item) => <li key={item} className="border-t border-border py-3.5 text-[1.0625rem] leading-snug">{item}</li>)}
          </ul>
        </Section>
        <Section title="Good to know"><Accordion items={FAQS} /></Section>
        <Section>
          <div className="rounded-panel bg-sprout p-6 text-[#003a1f] sm:p-8">
            <h2 className="text-2xl font-semibold leading-tight">Want to know more first?</h2>
            <p className="mt-2 max-w-xl text-base leading-relaxed">Book a free conversation. We’ll explain each phase, answer your questions and share pricing for your personal plan.</p>
            <a href={PHONE_HREF} className="btn btn-pine mt-5 w-full sm:w-auto">Call (905) 495-7748</a>
          </div>
        </Section>
      </Screen>
      <ActionBar><Link to="/book" search={bookSearch} className="btn btn-pine flex-1">Book a consultation</Link></ActionBar>
    </>
  );
}
