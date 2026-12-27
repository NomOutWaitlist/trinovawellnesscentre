import { Link } from '@tanstack/react-router';
import { Check, ChevronRight, MapPin, Phone, Video } from 'lucide-react';
import type { BaseService } from '@/site/data/services';
import { BASE_SERVICES, providesService } from '@/site/data/services';
import { SERVICE_FAQS } from '@/site/data/faqs';
import { PRACTITIONERS } from '@/site/data/clinicData';
import { BrainwaveVisualizer } from '../components/BrainwaveVisualizer';
import { ActionBar } from '../app/ActionBar';
import { ArtHero, ServiceArt, ServiceLink } from '../app/ServiceArt';
import { Accordion, PHONE_HREF, Portrait, Screen, Section } from '../app/ui';

export function ServiceDetailPage({ service }: { service: BaseService }) {
  const team = PRACTITIONERS.filter((p) => providesService(service, p));
  const faqs = SERVICE_FAQS[service.id] ?? [];
  const related = BASE_SERVICES.filter((s) => s.category === service.category && s.id !== service.id);
  const Format = service.isVirtualAvailable ? Video : MapPin;
  const book = <Link to="/book" search={{ category: service.bookCategory }} className="btn btn-pine flex-1">Book a visit</Link>;
  const call = <a href={PHONE_HREF} aria-label="Call the clinic" className="btn btn-haze"><Phone className="size-5" />Call</a>;

  return (
    <>
      <ArtHero id={service.id}>
        <nav aria-label="Breadcrumb" className="mb-4 hidden gap-2 text-[0.9375rem] text-blue-100 lg:flex">
          <Link to="/" className="underline-offset-4 hover:underline">Home</Link><span aria-hidden="true">/</span>
          <Link to="/services" className="underline-offset-4 hover:underline">Services</Link>
        </nav>
        <h1 className="text-[clamp(2.25rem,10.4vw,3rem)] font-bold leading-[0.98] tracking-[-0.022em] lg:text-[3.25rem]">{service.title} in Brampton</h1>
        <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-white/90">{service.whatItIs}</p>
        <div className="mt-5 flex items-center gap-3">
          {team.length > 0 && <div className="flex shrink-0 -space-x-2.5">{team.map((p) => <Portrait key={p.id} person={p} eager className="size-12 rounded-full border-2 border-white" />)}</div>}
          <p className="text-[0.9375rem] leading-snug text-white/90">{service.specialist}</p>
        </div>
        <div className="mt-7 hidden max-w-sm gap-3 lg:flex">{book}{call}</div>
      </ArtHero>

      <Screen>
        <Section title="Who it’s for" className="!mt-10">
          <ul className="grid gap-x-10 sm:grid-cols-2 max-lg:rounded-panel max-lg:bg-white max-lg:px-5 max-lg:py-1.5">
            {service.whoNeedsIt.map((item) => <li key={item} className="flex gap-3 border-border py-3.5 text-[1.0625rem] leading-snug max-sm:first:border-0 max-lg:border-t sm:max-lg:[&:nth-child(2)]:border-0 sm:max-lg:first:border-0 lg:border-t"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-pine lg:hidden" />{item}</li>)}
          </ul>
        </Section>
        <Section title="What to expect">
          <p className="max-w-2xl text-[1.0625rem] leading-relaxed">{service.moreOnIt.howItWorks}</p>
          <dl className="mt-6 overflow-hidden rounded-panel bg-white">
            <div className="border-b border-border px-5 py-4"><dt className="font-heading text-lg font-semibold">Your appointment</dt><dd className="mt-1 text-base leading-relaxed text-muted-foreground">{service.moreOnIt.sessionDetails}</dd></div>
            <div className="border-b border-border px-5 py-4"><dt className="flex items-center gap-2 font-heading text-lg font-semibold"><Format className="size-5 text-pine" />{service.isVirtualAvailable ? 'In person or by video' : 'At our Brampton clinic'}</dt><dd className="mt-1 text-base leading-relaxed text-muted-foreground">{service.deliveryDetails}</dd></div>
            <div className="px-5 py-4"><dt className="font-heading text-lg font-semibold">Insurance</dt><dd className="mt-1 text-base leading-relaxed text-muted-foreground">{service.moreOnIt.coverage} Confirm your plan’s eligibility and limits with your insurer before your appointment.</dd></div>
          </dl>
          <Link to="/coverage" search={{ service: service.id }} className="btn btn-haze mt-4 w-full sm:w-auto">Check my coverage</Link>
        </Section>
        {service.id === 'braincore' && (
          <Section title="Four brainwaves, four moods" intro="Pick a wave to see what it does.">
            <img src="/images/neurofeedback-session.webp" alt="Someone resting in a recliner during a brain training session" width={1200} height={670} loading="lazy" decoding="async" className="mb-3 aspect-video w-full rounded-sheet object-cover lg:aspect-[2.4]" />
            <div className="rounded-sheet surface-night p-5 text-white sm:p-8"><BrainwaveVisualizer /></div>
          </Section>
        )}
        {team.length > 0 && (
          <Section title="Who you’ll see">
            <ul className="grid gap-3 sm:grid-cols-2">
              {team.map((p) => (
                <li key={p.id}>
                  <Link to="/about/$personId" params={{ personId: p.id }} className="flex h-full items-center gap-4 rounded-panel bg-white p-4 active:scale-[0.98]">
                    <Portrait person={p} className="size-16 shrink-0 rounded-[1.125rem]" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading text-lg font-semibold leading-tight">{p.name}</span>
                      <span className="mt-0.5 block text-[0.9375rem] leading-snug text-muted-foreground">{p.role}</span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {faqs.length > 0 && <Section title="Common questions"><Accordion items={faqs} openFirst /></Section>}
        {related.length > 0 && (
          <Section title="Often paired with">
            <div className="swipe">
              {related.map((s) => (
                <ServiceLink key={s.id} id={s.id} className="w-56">
                  <ServiceArt id={s.id} className="h-52 w-56 rounded-panel" />
                  <span className="mt-3 block font-heading text-lg font-semibold leading-tight">{s.title}</span>
                </ServiceLink>
              ))}
            </div>
          </Section>
        )}
        <p className="mt-10 text-base text-muted-foreground">Unit 204, 178 John Street, Brampton, ON L6W 2Z1. <Link to="/contact" className="font-semibold text-cobalt underline underline-offset-4">Hours and directions</Link></p>
      </Screen>
      <ActionBar>{call}{book}</ActionBar>
    </>
  );
}
