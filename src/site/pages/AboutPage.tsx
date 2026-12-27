import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { PRACTITIONERS } from '../data/clinicData';
import type { Practitioner } from '../types/clinic';
import { Portrait, Screen, ScreenTitle, Section } from '../app/ui';

const DEPARTMENTS = ['All', 'Mental Health', 'Physical Rehab', 'Nutrition'] as const;
const inDepartment = (p: Practitioner, d: string) =>
  d === 'All' || p.department === d || (p.isDirector === true && (d === 'Mental Health' || d === 'Nutrition'));

export function AboutPage() {
  const [department, setDepartment] = useState<string>('All');
  const people = PRACTITIONERS.filter((p) => inDepartment(p, department));

  return (
    <Screen>
      <ScreenTitle title={`${PRACTITIONERS.length} practitioners, one team`}>Doctors and therapists who meet in weekly clinical rounds to keep your recovery on track.</ScreenTitle>
      <div className="swipe" role="group" aria-label="Filter by department">
        {DEPARTMENTS.map((d) => <button key={d} type="button" aria-pressed={department === d} onClick={() => setDepartment(d)} className="chip">{d === 'All' ? 'Everyone' : d}</button>)}
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
        {people.map((p) => (
          <li key={p.id} className={p.isDirector ? 'col-span-2' : ''}>
            <Link to="/about/$personId" params={{ personId: p.id }} className="block active:scale-[0.98]">
              <Portrait person={p} className={`w-full rounded-panel ${p.isDirector ? 'aspect-[1.62]' : 'aspect-[4/5]'}`} />
              <span className="mt-3 block font-heading text-lg font-semibold leading-tight">{p.name}</span>
              {p.credentials && <span className="mt-0.5 block text-[0.9375rem] font-semibold leading-snug text-pine">{p.credentials}</span>}
              <span className="mt-0.5 block text-[0.9375rem] leading-snug text-muted-foreground">{p.role}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Section>
        <div className="rounded-panel surface p-6 text-white sm:p-8">
          <h2 className="text-2xl font-semibold leading-tight">Not sure who to see?</h2>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-blue-100">Tell us what’s going on. Jennifer Anthony reads every request and matches you before your first visit.</p>
          <Link to="/book" className="btn btn-sprout mt-5 w-full sm:w-auto">Get matched</Link>
        </div>
      </Section>
    </Screen>
  );
}
