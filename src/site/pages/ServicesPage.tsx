import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Search, Video } from 'lucide-react';
import { BASE_SERVICES, type BaseService } from '../data/services';
import { ServiceArt, ServiceLink } from '../app/ServiceArt';
import { Screen, ScreenTitle, Section, Segmented } from '../app/ui';

type Format = 'all' | 'virtual' | 'clinic';
const CATEGORIES = ['Physical Care', 'Mental Health', 'Brain Health', 'Gut & Nutrition', 'Special Programs'] as const;

const SYMPTOMS: { label: string; note: string; ids: string[]; words: string }[] = [
  { label: 'Back or neck pain', note: 'Hands-on care that finds where joints are stuck and relaxes tight muscles.', ids: ['chiropractic', 'massage', 'osteopathy'], words: 'pain sciatica' },
  { label: 'Anxiety and stress', note: 'Help your mind and body turn off the stress alarm, in person or by video.', ids: ['psychotherapy', 'clinical-psychology', 'braincore'], words: 'panic depression' },
  { label: 'Bloating and fatigue', note: 'Find problem foods and rebuild digestion, in person or by video.', ids: ['nutrition-coaching', 'gut-balance', 'esteck'], words: 'ibs stomach' },
  { label: 'Focus and concussion', note: 'Drug-free brain training with comfortable video feedback.', ids: ['braincore', 'osteopathy'], words: 'adhd fog' },
  { label: 'Car accident', note: 'Rehab and trauma counselling, billed directly to your insurer.', ids: ['mva-wsib', 'chiropractic', 'psychotherapy'], words: 'whiplash wsib' },
];

const haystack = (s: BaseService) =>
  [s.title, s.category, s.specialist, s.whatItIs, ...s.whoNeedsIt, ...SYMPTOMS.filter((x) => x.ids.includes(s.id)).map((x) => `${x.label} ${x.words}`)].join(' ').toLowerCase();

function ServiceRow({ service }: { service: BaseService }) {
  return (
    <li>
      <ServiceLink id={service.id} className="flex items-center gap-4 active:opacity-80">
        <ServiceArt id={service.id} className="size-[7.25rem] shrink-0 rounded-panel" />
        <span className="min-w-0 flex-1">
          <span className="block font-heading text-[1.1875rem] font-semibold leading-[1.12]">{service.title}</span>
          <span className="mt-1.5 line-clamp-2 text-[0.9375rem] leading-snug text-muted-foreground">{service.whatItIs}</span>
          {service.isVirtualAvailable && <span className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-pine"><Video className="size-4" />In person or video</span>}
        </span>
      </ServiceLink>
    </li>
  );
}

export function ServicesPage({ initialFormat }: { initialFormat: Format }) {
  const [query, setQuery] = useState('');
  const [format, setFormat] = useState<Format>(initialFormat);
  const [symptom, setSymptom] = useState<string | null>(null);
  const picked = SYMPTOMS.find((s) => s.label === symptom);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = BASE_SERVICES.filter((s) =>
    (format === 'all' || (format === 'virtual') === s.isVirtualAvailable) &&
    (!picked || picked.ids.includes(s.id)) &&
    words.every((w) => haystack(s).includes(w)));

  return (
    <Screen>
      <ScreenTitle title="Chiropractic, therapy and wellness services in Brampton" />
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <input type="search" aria-label="Search services" placeholder="Search a service or symptom" value={query} onChange={(e) => setQuery(e.target.value)} className="field !rounded-full !pl-12" />
      </div>
      <div className="swipe mt-3" role="group" aria-label="Start from a symptom">
        {SYMPTOMS.map((s) => (
          <button key={s.label} type="button" aria-pressed={symptom === s.label} onClick={() => setSymptom(symptom === s.label ? null : s.label)} className="chip">{s.label}</button>
        ))}
      </div>
      {picked && (
        <div className="mt-4 rounded-panel bg-sprout p-5 text-[#003a1f] sm:flex sm:items-center sm:justify-between sm:gap-6">
          <p className="text-base font-medium leading-snug">{picked.note}</p>
          <Link to="/book" search={{ category: BASE_SERVICES.find((s) => s.id === picked.ids[0])?.bookCategory }} className="btn btn-pine btn-sm mt-3 shrink-0 sm:mt-0">Book this care</Link>
        </div>
      )}
      <div className="mt-4 max-w-md">
        <Segmented label="Visit format" value={format} onChange={setFormat} options={[{ value: 'all', label: 'All' }, { value: 'clinic', label: 'Clinic only' }, { value: 'virtual', label: 'By video' }]} />
      </div>
      {format === 'virtual' && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">Nutrition and therapy appointments run over secure, encrypted video from anywhere in Ontario and Canada.</p>}

      <div aria-live="polite">
        {results.length === 0 && (
          <div className="mt-8 rounded-panel bg-white p-6">
            <p className="font-heading text-xl font-semibold">Nothing matches that yet</p>
            <p className="mt-1 text-base text-muted-foreground">Try a simpler word like “back” or “sleep”, or tell us what’s going on and we’ll match you.</p>
            <div className="mt-4 flex gap-2.5">
              <button type="button" className="btn btn-haze btn-sm" onClick={() => { setQuery(''); setSymptom(null); setFormat('all'); }}>Clear filters</button>
              <Link to="/book" className="btn btn-pine btn-sm">Get matched</Link>
            </div>
          </div>
        )}
        {CATEGORIES.map((cat) => {
          const items = results.filter((s) => s.category === cat);
          if (!items.length) return null;
          return (
            <section key={cat} className="mt-10">
              <h2 className="mb-4 text-[1.625rem] font-bold tracking-[-0.015em]">{cat.replace('&', 'and')}</h2>
              <ul className="grid gap-x-8 gap-y-5 md:grid-cols-2">{items.map((s) => <ServiceRow key={s.id} service={s} />)}</ul>
            </section>
          );
        })}
      </div>

      <Section>
        <div className="rounded-panel surface p-6 text-white sm:p-8">
          <h2 className="text-2xl font-semibold leading-tight">We bill your insurer directly</h2>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-blue-100">Sun Life, Canada Life, Manulife, Desjardins, Blue Cross, auto insurance and WSIB. Come in to 178 John Street or join from your phone.</p>
          <Link to="/book" className="btn btn-sprout mt-5 w-full sm:w-auto">Book a first visit</Link>
        </div>
      </Section>
    </Screen>
  );
}
