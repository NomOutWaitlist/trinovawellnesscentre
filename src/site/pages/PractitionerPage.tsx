import { Link } from '@tanstack/react-router';
import { Phone } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { BASE_SERVICES, providesService } from '../data/services';
import type { Practitioner } from '../types/clinic';
import { ActionBar } from '../app/ActionBar';
import { ServiceArt, ServiceLink } from '../app/ServiceArt';
import { PHONE_HREF, Portrait, Screen, Section } from '../app/ui';

/** One page per practitioner, so people, search engines and AI assistants can all find and link to them by name. */
export function PractitionerPage({ person }: { person: Practitioner }) {
  const services = BASE_SERVICES.filter((s) => providesService(s, person));
  const shortName = person.name.startsWith('Dr. ') ? person.name.split(' ').slice(0, 2).join(' ') : person.name.split(' ')[0];
  const book = <Link to="/book" search={{ practitioner: person.name }} className="btn btn-pine flex-1">Book with {shortName}</Link>;
  const call = <a href={PHONE_HREF} aria-label="Call the clinic" className="btn btn-haze"><Phone className="size-5" />Call</a>;

  return (
    <>
      <Screen>
        <header className="pt-3 lg:flex lg:items-end lg:gap-10 lg:pt-10">
          <Portrait person={person} eager className="aspect-square w-40 rounded-sheet lg:w-72" />
          <div className="mt-5 lg:mt-0 lg:pb-2">
            <nav aria-label="Breadcrumb" className="mb-3 hidden gap-2 text-[0.9375rem] text-muted-foreground lg:flex">
              <Link to="/" className="underline-offset-4 hover:underline">Home</Link><span aria-hidden="true">/</span>
              <Link to="/about" className="underline-offset-4 hover:underline">Our team</Link>
            </nav>
            <h1 className="text-[clamp(2.125rem,9.8vw,2.75rem)] font-bold leading-[1] tracking-[-0.022em] text-balance text-foreground lg:text-6xl lg:text-cobalt">{person.name}</h1>
            <p className="mt-2 text-[1.0625rem] leading-snug">{person.role} in Brampton</p>
            {person.credentials && <p className="mt-1 text-[1.0625rem] font-semibold text-pine">{person.credentials}</p>}
            <div className="mt-6 hidden max-w-sm gap-3 lg:flex">{book}{call}</div>
          </div>
        </header>
        <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed lg:mt-10 lg:text-xl lg:leading-relaxed">{person.bio}</p>

        <Section title="Helps with">
          <ul className="grid gap-x-10 rounded-panel bg-white px-5 py-1.5 sm:grid-cols-2">
            {person.focus.map((f) => <li key={f} className="border-t border-border py-3.5 text-[1.0625rem] leading-snug first:border-0 sm:[&:nth-child(2)]:border-0">{f}</li>)}
          </ul>
        </Section>
        {person.modalities && (
          <Section title="How they work">
            <p className="max-w-2xl text-[1.0625rem] leading-relaxed">{person.modalities.join(', ')}.{person.framework ? ` ${person.framework}.` : ''}</p>
          </Section>
        )}
        {services.length > 0 && (
          <Section title={`Care ${shortName} provides`}>
            <div className="swipe lg:!mx-0 lg:!px-0">
              {services.map((s) => (
                <ServiceLink key={s.id} id={s.id} className="w-56">
                  <ServiceArt id={s.id} className="h-52 w-56 rounded-panel" />
                  <span className="mt-3 block font-heading text-lg font-semibold leading-tight">{s.title}</span>
                </ServiceLink>
              ))}
            </div>
          </Section>
        )}
        <p className="mt-10 text-base text-muted-foreground">{shortName} works at {CLINIC_INFO.name}, {CLINIC_INFO.address}, {CLINIC_INFO.city}. <Link to="/contact" className="font-semibold text-cobalt underline underline-offset-4">Hours and directions</Link></p>
      </Screen>
      <ActionBar>{call}{book}</ActionBar>
    </>
  );
}
