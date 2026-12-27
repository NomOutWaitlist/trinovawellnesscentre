import { Link } from '@tanstack/react-router';
import { Phone } from 'lucide-react';
import { ActionBar } from '../app/ActionBar';
import { ArtHero } from '../app/ServiceArt';
import { PHONE_HREF, Screen, Section } from '../app/ui';

const bookSearch = { category: 'Drug-Free Brain Training', concern: 'Youth & Teen Focus / Screen Overload' };

const signs = [
  'Can’t finish homework without reaching for the phone',
  'Gets bored or restless within seconds',
  'Trouble falling asleep, tired in the morning',
  'Quick frustration, mood swings or meltdowns',
  'Grades slipping despite being bright',
  'Anxious or low after time online',
];

const effects = [
  { title: 'Constant quick rewards', text: 'Every swipe brings something new. The brain gets used to fast, easy rewards, so slower tasks like reading or studying start to feel unbearable.' },
  { title: 'Attention gets shorter', text: 'Jumping between 15-second videos trains the brain to switch, not stay. Over time, holding focus on one thing becomes harder.' },
  { title: 'Sleep suffers', text: 'Late-night screens make it harder to wind down, and poor sleep makes focus and mood worse the next day.' },
];

const steps = [
  { title: 'Parent and child consultation', text: 'We listen to your concerns, screen habits, sleep, school and mood.' },
  { title: 'Brain map (QEEG)', text: 'A painless, 20-minute scan shows how your child’s brainwaves handle focus and calm.' },
  { title: 'BrainCore neurofeedback', text: 'Your child watches a show while gentle sensors reward the brain for focused, calm patterns. No medication.' },
  { title: 'Counselling and family plan', text: 'Teen-friendly therapy plus practical screen, sleep and routine habits the whole family can follow.' },
];

/** Attention across an evening of scrolling, then settling: short jagged bursts that open into slow waves. */
function AttentionLine() {
  let d = 'M0 60';
  for (let x = 4; x <= 800; x += 4) {
    const t = x / 800;
    const calm = Math.max(0, Math.min(1, (t - 0.35) / 0.35));
    const jag = (Math.sin(x * 0.42) + Math.sin(x * 0.91 + 1) * 0.8) * 22 * (1 - calm);
    const slow = Math.sin((x - 280) * 0.024) * 30 * calm;
    d += `L${x} ${(60 + jag + slow).toFixed(1)}`;
  }
  return (
    <svg viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true" className="h-24 w-full lg:h-32">
      <defs><linearGradient id="attention" x1="0" x2="1" y1="0" y2="0"><stop offset="0.3" stopColor="#ffc145" /><stop offset="0.65" stopColor="#c6f2d4" /></linearGradient></defs>
      <path d={d} fill="none" stroke="url(#attention)" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="wave-draw" style={{ animationDuration: '1.8s' }} />
    </svg>
  );
}

export function YouthFocusPage() {
  const book = <Link to="/book" search={bookSearch} className="btn btn-pine flex-1">Book a focus assessment</Link>;
  return (
    <>
      <ArtHero id="youth">
        <h1 className="text-[clamp(2.5rem,12vw,3.25rem)] font-bold leading-[0.96] tracking-[-0.022em] lg:text-[3.75rem]">Scroll. Swipe. Switch. Is your child’s brain keeping up?</h1>
        <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-blue-50">Endless short videos are changing how young brains focus, sleep and handle emotions. We help kids and teens in Brampton rebuild attention and calm, without medication.</p>
        <div className="mt-6 hidden max-w-md gap-3 lg:flex">
          <Link to="/book" search={bookSearch} className="btn btn-sprout">Book a focus assessment</Link>
          <a href={PHONE_HREF} className="btn btn-ghost-light"><Phone className="size-5" />Call</a>
        </div>
      </ArtHero>
      <div className="overflow-hidden bg-cobalt pb-7 max-lg:bg-[#050b2f]"><AttentionLine /></div>
      <Screen>
        <Section title="Sound familiar?" intro="Common signs parents tell us about." className="!mt-10">
          <ul className="grid overflow-hidden rounded-panel bg-white sm:grid-cols-2">
            {signs.map((s) => <li key={s} className="border-b border-border px-5 py-4 text-[1.0625rem] leading-snug last:border-0">{s}</li>)}
          </ul>
        </Section>
        <Section title="What scrolling does to a growing brain">
          <div className="grid gap-6 sm:grid-cols-3">
            {effects.map((e) => <div key={e.title} className="max-lg:rounded-panel max-lg:bg-white max-lg:p-5 lg:border-t-[3px] lg:border-marigold lg:pt-4"><h3 className="text-xl font-semibold leading-tight">{e.title}</h3><p className="mt-1.5 text-base leading-relaxed text-muted-foreground">{e.text}</p></div>)}
          </div>
        </Section>
        <Section title="How we help" intro="Drug-free and painless, with parents involved at every step.">
          <ol className="grid gap-6 sm:grid-cols-2">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-heading text-lg font-semibold text-foreground lg:bg-cobalt lg:text-white">{i + 1}</span>
                <div><h3 className="text-xl font-semibold leading-tight">{s.title}</h3><p className="mt-1 text-base leading-relaxed text-muted-foreground">{s.text}</p></div>
              </li>
            ))}
          </ol>
        </Section>
        <Section>
          <div className="rounded-panel bg-sprout p-6 text-[#003a1f] sm:p-8">
            <h2 className="text-2xl font-semibold leading-tight">Give your child their focus back</h2>
            <p className="mt-2 text-base">Unit 204, 178 John Street, Brampton. Serving families across Peel Region.</p>
            <Link to="/book" search={bookSearch} className="btn btn-pine mt-5 w-full sm:w-auto">Book a focus assessment</Link>
          </div>
        </Section>
      </Screen>
      <ActionBar>{book}</ActionBar>
    </>
  );
}
