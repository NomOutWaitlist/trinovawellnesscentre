import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronRight, Gift, HandHeart, MapPin, Navigation, Phone, ShieldCheck, Users, Video } from 'lucide-react';
import { CLINIC_INFO, PRACTITIONERS } from '../data/clinicData';
import { CLINIC_FAQS } from '../data/faqs';
import { CalmDemo } from '../app/CalmDemo';
import { HomeHero } from '../app/HomeHero';
import { ScanDemo } from '../app/ScanDemo';
import { ServiceArt, ServiceCard } from '../app/ServiceArt';
import { SystemsMap } from '../app/SystemsMap';
import { useOpenNow } from '../app/useOpenNow';
import { Accordion, MAPS_HREF, PHONE_HREF, Portrait, Section, Segmented } from '../app/ui';


const FEATURED = [
  { id: 'braincore', title: 'Brain training', text: 'Watch a movie while your brain practises calm and focus. No medication.' },
  { id: 'chiropractic', title: 'Spine and joints', text: 'Gentle chiropractic adjustments and sports injury care.' },
  { id: 'gut-balance', title: '12-week gut reset', text: 'Calm bloating, find your trigger foods, add favourites back.' },
  { id: 'psychotherapy', title: 'Therapy', text: 'Counselling and EMDR, in person or by video.' },
  { id: 'massage', title: 'Massage', text: 'Registered massage therapy for tight necks, shoulders and backs.' },
  { id: 'osteopathy', title: 'Osteopathy', text: 'Gentle hands-on care that treats the body as one.' },
  { id: 'orthotics', title: 'Custom orthotics', text: 'Shoe inserts made for your feet, and medical compression.' },
];

const JOURNEY = [
  { title: 'We listen first', text: 'An in-depth conversation with Jennifer Anthony and a painless 3-minute body scan.' },
  { title: 'Your team plans together', text: 'Chiropractic, therapy, brain training and nutrition are scheduled around each other.' },
  { title: 'You see your progress', text: 'Follow-up scans and regular check-ins show what has changed.' },
  { title: 'You stay well', text: 'A home toolkit and seasonal tune-ups once you’re feeling better.' },
];

export function HomePage() {
  const [tech, setTech] = useState<'brain' | 'scan'>('brain');
  const founder = PRACTITIONERS.find((p) => p.isDirector);
  const status = useOpenNow();

  return (
    <div>
      <HomeHero />

      {/* Joined to the panel above, so the first screen ends on how to reach the clinic. */}
      <div className="hidden bg-white lg:block">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-3 lg:px-10">
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block font-heading text-lg font-semibold">{status?.text ?? 'Open Monday to Saturday'}</span>
            <span className="block text-[0.9375rem] text-muted-foreground">178 John Street, Brampton</span>
          </p>
          <a href={PHONE_HREF} aria-label={`Call ${CLINIC_INFO.phoneDisplay}`} className="flex size-12 items-center justify-center rounded-full bg-haze text-cobalt"><Phone className="size-5" /></a>
          <a href={MAPS_HREF} target="_blank" rel="noopener noreferrer" aria-label="Get directions" className="flex size-12 items-center justify-center rounded-full bg-haze text-cobalt"><MapPin className="size-5" /></a>
        </div>
      </div>

      {/* On phones the page slides up over the figure like a sheet. */}
      <div className="relative mx-auto max-w-5xl px-5 pb-14 max-lg:-mt-7 max-lg:rounded-t-sheet max-lg:bg-background max-lg:pt-5 lg:px-10 lg:pb-16">
        <div className="grid grid-cols-2 gap-3 lg:hidden">
          <a href={MAPS_HREF} target="_blank" rel="noopener noreferrer" className="col-span-2 flex items-center gap-4 rounded-panel bg-white p-5 active:scale-[0.98]">
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[1.0625rem] font-semibold tracking-[-0.01em]"><span className={`size-2 rounded-full ${status?.open ? 'bg-leaf' : 'bg-marigold'}`} />{status?.text ?? 'Open Monday to Saturday'}</span>
              <span className="mt-0.5 block text-[0.9375rem] text-muted-foreground">Unit 204, 178 John Street, Brampton</span>
            </span>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-white"><Navigation className="size-[1.125rem]" aria-label="Get directions" /></span>
          </a>
          <Link to="/services" search={{ format: 'virtual' }} className="flex min-h-36 flex-col justify-between rounded-panel bg-white p-5 active:scale-[0.98]">
            <Video className="size-7 text-cobalt" strokeWidth={1.75} />
            <span className="text-[1.0625rem] font-semibold leading-tight tracking-[-0.01em]">Meet by video from home</span>
          </Link>
          <Link to="/coverage" className="flex min-h-36 flex-col justify-between rounded-panel bg-sprout p-5 active:scale-[0.98]">
            <ShieldCheck className="size-7 text-pine" strokeWidth={1.75} />
            <span className="text-[1.0625rem] font-semibold leading-tight tracking-[-0.01em]">Check my coverage</span>
          </Link>
        </div>

        <Section title="Healthcare that actually listens" intro="Chiropractic, massage, osteopathy, therapy, brain training and nutrition under one roof in Brampton, with one team that talks to each other." className="!mt-10 lg:!mt-20">
          <div className="swipe !gap-3.5 lg:!mx-0 lg:!px-0">
            {FEATURED.map((f) => <ServiceCard key={f.id} {...f} />)}
          </div>
          <Link to="/services" className="btn btn-haze mt-5 w-full !bg-white lg:!hidden">See all services</Link>
          <div className="mt-6 hidden divide-y divide-border border-y border-border lg:block">
            <Link to="/services" search={{ format: 'virtual' }} className="flex min-h-16 items-center gap-4 py-3 font-heading text-lg font-semibold"><Video className="size-6 shrink-0 text-pine" /><span className="flex-1">Meet by video from home</span><ChevronRight className="size-5 text-cobalt" /></Link>
            <Link to="/coverage" className="flex min-h-16 items-center gap-4 py-3 font-heading text-lg font-semibold"><ShieldCheck className="size-6 shrink-0 text-pine" /><span className="flex-1">Check my coverage</span><ChevronRight className="size-5 text-cobalt" /></Link>
            <Link to="/services" className="flex min-h-16 items-center gap-4 py-3 font-heading text-lg font-semibold"><HandHeart className="size-6 shrink-0 text-pine" /><span className="flex-1">See all services</span><ChevronRight className="size-5 text-cobalt" /></Link>
          </div>
        </Section>

        {/* Measuring, not guessing: two things to try */}
        <section className="surface-night -mx-3 mt-14 rounded-sheet px-5 pb-5 pt-9 text-white sm:mx-0 sm:px-10 lg:mt-24 lg:py-16">
          <h2 className="max-w-xl text-[1.75rem] font-bold leading-[1.06] tracking-[-0.018em] sm:text-[2.625rem] sm:leading-[1.02]">We measure your health instead of guessing</h2>
          <div className="mt-6 max-w-md">
            <Segmented dark label="Technology" value={tech} onChange={setTech} options={[{ value: 'brain', label: 'Brain training' }, { value: 'scan', label: '3-minute scan' }]} />
          </div>
          {tech === 'brain' ? (
            <div className="mt-6">
              <p className="mb-6 max-w-2xl text-[1.0625rem] leading-relaxed text-blue-100">You watch a movie while small sensors listen to your brainwaves. When your brain is calm and focused, the screen stays clear. When it races, the picture fades. Try it.</p>
              <CalmDemo />
              <Link to="/services/$serviceId" params={{ serviceId: 'braincore' }} className="btn btn-sprout mt-6 w-full sm:w-auto">How BrainCore works</Link>
            </div>
          ) : (
            <div className="mt-6">
              <p className="mb-6 max-w-2xl text-[1.0625rem] leading-relaxed text-blue-100">Rest your hands and feet on smooth metal plates for about three minutes. No needles, no blood tests, and your clinician explains the results on the spot.</p>
              <ScanDemo />
              <Link to="/services/$serviceId" params={{ serviceId: 'esteck' }} className="btn btn-sprout mt-8 w-full sm:w-auto">About the ES Teck scan</Link>
            </div>
          )}
        </section>

        <Section title="One problem rarely stays in one place" intro="Pick a part of you to see where its signals go.">
          <SystemsMap />
        </Section>

        {founder && (
          <section className="relative mt-14 items-end overflow-hidden max-lg:-mx-3 max-lg:flex max-lg:min-h-[34rem] max-lg:rounded-sheet max-lg:text-white sm:max-lg:mx-0 lg:mt-24 lg:flex lg:items-center lg:gap-10">
            <img src="/images/team/jennifer.png" alt="Jennifer Anthony, founder and clinical director" width={504} height={474} loading="lazy" decoding="async" className="object-cover object-top max-lg:absolute max-lg:inset-0 max-lg:h-full max-lg:w-full lg:aspect-square lg:w-96 lg:shrink-0 lg:rounded-sheet" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-night from-25% via-night/75 via-55% to-transparent lg:hidden" />
            <figure className="relative max-lg:p-6">
              <blockquote className="font-heading text-2xl font-semibold leading-[1.16] tracking-[-0.015em] lg:text-[2.25rem] lg:leading-[1.1] lg:text-cobalt">“When you treat the root cause instead of just covering up symptoms, you can finally feel like yourself again.”</blockquote>
              <figcaption className="mt-5 flex items-center justify-between gap-4 text-[0.9375rem] text-white/75 lg:justify-start lg:gap-8 lg:text-base lg:text-muted-foreground">
                <span><span className="font-semibold text-white lg:text-foreground">Jennifer Anthony, PhD, RP</span><br />Founder and clinical director</span>
                <Link to="/about/$personId" params={{ personId: founder.id }} className="btn btn-haze btn-sm max-lg:!bg-white/20 max-lg:!text-white">Meet Jennifer</Link>
              </figcaption>
            </figure>
          </section>
        )}

        <Section title="Meet your team" intro={`${PRACTITIONERS.length} practitioners who compare notes, so you never repeat your story twice.`}>
          <div className="swipe lg:!mx-0 lg:!px-0">
            {PRACTITIONERS.filter((p) => !p.isDirector).map((p) => (
              <Link key={p.id} to="/about/$personId" params={{ personId: p.id }} className="relative block w-[min(62vw,14rem)] overflow-hidden rounded-panel text-left lg:w-[14rem] lg:rounded-none">
                <Portrait person={p} className="aspect-[3/4] w-full rounded-panel lg:aspect-[4/5] lg:rounded-sheet" />
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/90 to-transparent lg:hidden" />
                <span className="max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:p-4 max-lg:text-white">
                  <span className="block font-heading text-lg font-semibold leading-tight lg:mt-3 lg:text-xl">{p.name}</span>
                  <span className="mt-0.5 block text-[0.9375rem] leading-snug text-white/80 lg:text-base lg:text-muted-foreground">{p.role.split(/,| \(| &/)[0]}</span>
                </span>
              </Link>
            ))}
            <Link to="/about" className="surface flex aspect-[3/4] w-[min(62vw,14rem)] flex-col justify-between rounded-panel p-5 text-white lg:aspect-[4/5] lg:w-[14rem] lg:rounded-sheet">
              <Users className="size-9" />
              <span className="font-heading text-[1.625rem] font-bold leading-[1.02]">See the whole team</span>
            </Link>
          </div>
        </Section>

        <Section title="How care works here" intro="No doctor’s referral needed to start.">
          <ol className="swipe lg:!mx-0 lg:!grid lg:grid-cols-4 lg:!gap-6 lg:!overflow-visible lg:!px-0">
            {JOURNEY.map((s, i) => (
              <li key={s.title} className="relative max-lg:flex max-lg:min-h-52 max-lg:w-64 max-lg:flex-col max-lg:justify-between max-lg:self-stretch max-lg:rounded-panel max-lg:bg-white max-lg:p-5">
                {i < JOURNEY.length - 1 && <span aria-hidden="true" className="absolute hidden bg-cobalt/20 lg:block lg:left-12 lg:top-[1.1875rem] lg:h-0.5 lg:w-[calc(100%-2.25rem)]" />}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-haze font-heading text-lg font-semibold text-foreground lg:bg-cobalt lg:text-white">{i + 1}</span>
                <div className="mt-4"><h3 className="text-xl font-semibold leading-tight">{s.title}</h3><p className="mt-1 text-base leading-relaxed text-muted-foreground">{s.text}</p></div>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="For families and friends">
          <div className="grid gap-3.5 sm:grid-cols-[1.4fr_1fr]">
            <Link to="/youth-focus" className="art-cobalt relative block min-h-[27rem] overflow-hidden rounded-sheet text-white">
              <ServiceArt id="youth" closer={0.85} insets={{ top: 20, bottom: 140 }} className="absolute inset-0" />
              <span aria-hidden="true" className="art-fade absolute inset-x-0 bottom-0 h-3/5" />
              <span className="absolute inset-x-0 bottom-0 p-6"><span className="block max-w-md font-heading text-[1.75rem] font-bold leading-[1.02] tracking-[-0.015em]">Is endless scrolling stealing your child’s focus?</span><span className="mt-2 block max-w-md text-base leading-snug text-blue-50">Drug-free brain training and teen counselling to rebuild attention, sleep and calm.</span></span>
            </Link>
            <Link to="/referral" className="flex flex-col justify-between gap-10 rounded-sheet bg-sprout p-6 text-[#003a1f]">
              <Gift className="size-10 text-pine" />
              <span><span className="block font-heading text-[1.75rem] font-bold leading-[1.02] tracking-[-0.015em]">Tell a friend about Trinova</span><span className="mt-2 block text-base leading-snug">Share our website or phone number. They choose whether to contact us.</span></span>
            </Link>
          </div>
        </Section>

        <Section title="Good to know">
          <Accordion items={CLINIC_FAQS} openFirst />
        </Section>

        <Section title="Find us in Brampton" className="max-lg:hidden">
          <div className="rounded-panel bg-white p-6 sm:flex sm:items-end sm:justify-between sm:gap-8">
            <div className="text-base leading-relaxed">
              <p className="font-heading text-2xl font-semibold leading-tight text-cobalt">{CLINIC_INFO.address}</p>
              <p className="mt-2 text-muted-foreground">Second floor with elevator access and free visitor parking.</p>
              <p className="mt-3">Monday to Friday, 8:30 AM to 7:30 PM<br />Saturday, 9:00 AM to 4:00 PM</p>
            </div>
            <div className="mt-5 flex shrink-0 gap-2.5 sm:mt-0">
              <Link to="/areas-served" className="btn btn-haze flex-1 whitespace-nowrap">Drive times</Link>
              <Link to="/contact" className="btn btn-pine flex-1 whitespace-nowrap">Plan a visit</Link>
            </div>
          </div>
        </Section>
      </div>

    </div>
  );
}
