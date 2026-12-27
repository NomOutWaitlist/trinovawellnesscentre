import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Accordion, MAPS_HREF, Screen, ScreenTitle, Section } from '../app/ui';

const AREAS = {
  brampton: {
    name: 'Brampton',
    tagline: 'Clinic Home Location · Unit 204, 178 John Street',
    driveTime: '0 to 10 minutes',
    description: 'Trinova Wellness Centre is proudly located right in Central Brampton on John Street. We provide whole-person multidisciplinary care with easy access from all Brampton neighborhoods.',
    neighborhoods: [
      { name: 'Downtown Brampton & Peel Village', time: '2 to 5 mins', note: 'Walking distance to Brampton GO station, free on-site parking' },
      { name: 'Bramalea & City Centre Area', time: '8 to 10 mins', note: 'Direct route via Queen St East and Central Park Drive' },
      { name: 'Springdale & North Brampton', time: '12 to 15 mins', note: 'Quick highway 410 south exit to Queen Street' },
      { name: 'Mount Pleasant & Bram West', time: '10 to 14 mins', note: 'Fast drive along Bovaird or Mississauga Road to Queen St' },
      { name: 'Castlemore & Goreway Area', time: '15 mins', note: 'Direct route via Countryside / Castlemore to Hwy 410' },
      { name: 'Heart Lake & Fletcher’s Meadow', time: '10 to 12 mins', note: 'Straight south along Hurontario / Main Street' }
    ],
    highlights: [
      'Dedicated free patient parking lot on John Street',
      '8-minute walk from Brampton Downtown GO Transit terminal',
      'Direct billing to Sun Life, Manulife, Canada Life & all major insurers',
      'Comprehensive team: Chiropractic, Osteopathy, RMT, Psychotherapy, BrainCore'
    ]
  },
  mississauga: {
    name: 'Mississauga',
    tagline: '12 to 20 Minutes North via Hurontario St or Highway 410',
    driveTime: '12 to 20 minutes',
    description: 'Patients from across Mississauga choose Trinova Wellness Centre because we house specialized BrainCore Neurofeedback brain mapping, functional body scanning, and licensed mental health psychotherapy under one roof.',
    neighborhoods: [
      { name: 'Mississauga City Centre / Square One', time: '15 to 18 mins', note: 'Straight north on Hurontario / Hwy 410 to Queen St' },
      { name: 'Streetsville & Central Erin Mills', time: '14 to 18 mins', note: 'Via Mississauga Rd or Creditview Rd north' },
      { name: 'Meadowvale & Lisgar', time: '16 to 20 mins', note: 'Direct route along Winston Churchill / Derry to 410' },
      { name: 'Malton & Airport Area', time: '14 to 16 mins', note: 'Fast connection via Derry Rd or Steeles Ave West' },
      { name: 'Cooksville & Dixie', time: '18 to 22 mins', note: 'North on Cawthra or Hurontario St straight into Brampton' },
      { name: 'Port Credit & South Mississauga', time: '22 to 25 mins', note: 'Highway 403 to Hwy 410 North' }
    ],
    highlights: [
      'BrainCore neurofeedback and qEEG brain mapping for Peel Region',
      'No long hospital waitlists: same-week consultations available',
      'Direct billing for extended health benefits and auto injury (MVA) claims',
      'Stress-free clinic arrival with free dedicated parking spaces'
    ]
  },
  caledon: {
    name: 'Caledon & Bolton',
    tagline: '15 to 22 Minutes South via Highway 10 / Hurontario',
    driveTime: '15 to 22 minutes',
    description: 'Residents of Caledon and Bolton enjoy quick, scenic access down Hurontario Street or Airport Road to receive premier collaborative healthcare and neurofeedback without traveling into downtown Toronto.',
    neighborhoods: [
      { name: 'Bolton & South Caledon', time: '18 to 22 mins', note: 'Via Airport Rd south to Queen St West' },
      { name: 'Cheltenham & Inglewood', time: '15 to 18 mins', note: 'Straight south down Hurontario / Highway 10' },
      { name: 'Caledon East & Village', time: '20 to 24 mins', note: 'Via Highway 10 or Airport Rd' }
    ],
    highlights: [
      'Gentle, whole-person care for chronic spinal pain, concussions, and fatigue',
      'Spacious, calming clinic environment',
      'Complete family care for children, teens, and adults'
    ]
  },
  vaughan: {
    name: 'Vaughan & Woodbridge',
    tagline: '18 to 25 Minutes West via Highway 407 / Highway 7',
    driveTime: '18 to 25 minutes',
    description: 'Trinova is directly accessible for Woodbridge and Vaughan residents heading west on Queen Street / Highway 7 or taking Highway 407 to Highway 410.',
    neighborhoods: [
      { name: 'Woodbridge & Highway 7 corridor', time: '18 to 22 mins', note: 'Direct drive along Hwy 7 / Queen Street into Downtown Brampton' },
      { name: 'Maple & Vaughan Metropolitan Centre', time: '22 to 26 mins', note: 'Via Hwy 407 or Hwy 7 West to Hwy 410' },
      { name: 'Kleinburg', time: '20 to 25 mins', note: 'South along Highway 27 to Highway 7 West' }
    ],
    highlights: [
      'Specialized 12-week Balance gut reset and body composition scans',
      'Integrated sports injury chiropractic and registered massage therapy',
      'Evening and Saturday appointments available'
    ]
  },
  georgetown: {
    name: 'Georgetown & Halton Hills',
    tagline: '15 to 18 Minutes East via Queen Street West / Bovaird',
    driveTime: '15 to 18 minutes',
    description: 'Halton Hills and Georgetown patients appreciate being just minutes away from advanced drug-free brain training, osteopathy, and personalized nutrition guidance.',
    neighborhoods: [
      { name: 'Downtown Georgetown & Delrex', time: '15 to 18 mins', note: 'Straight east on Highway 7 (Guelph St / Queen St West)' },
      { name: 'Acton & North Halton', time: '22 to 26 mins', note: 'Via Highway 7 East straight to John Street' }
    ],
    highlights: [
      'Personalized care with licensed doctors and therapists collaborating as one team',
      'Comfortable private treatment rooms',
      'Easy free parking at our modern medical building'
    ]
  }
};

const LANDMARKS = [
  { from: 'Downtown Brampton GO', type: 'Transit / Walk', time: '8 min walk', distance: '650 m' },
  { from: 'Bramalea City Centre', type: 'Drive', time: '9 mins', distance: '5.8 km' },
  { from: 'Square One Shopping Centre (Mississauga)', type: 'Drive', time: '16 mins', distance: '14.2 km' },
  { from: 'Streetsville (Mississauga)', type: 'Drive', time: '15 mins', distance: '12.5 km' },
  { from: 'Mount Pleasant GO', type: 'Drive', time: '12 mins', distance: '8.4 km' },
  { from: 'Meadowvale Town Centre (Mississauga)', type: 'Drive', time: '17 mins', distance: '13.9 km' },
  { from: 'Georgetown Market Place', type: 'Drive', time: '18 mins', distance: '15.1 km' },
  { from: 'Bolton (Caledon)', type: 'Drive', time: '22 mins', distance: '19.4 km' },
  { from: 'Toronto Pearson Airport (YYZ)', type: 'Drive', time: '16 mins', distance: '16.5 km' },
  { from: 'Woodbridge (Vaughan)', type: 'Drive', time: '20 mins', distance: '18.1 km' }
];

const FAQS = [
  {
    q: 'Does Trinova direct-bill insurance for Brampton and Mississauga patients?',
    a: 'Yes. We provide direct electronic billing for all major Canadian extended healthcare providers, including Sun Life, Manulife, Canada Life, Desjardins, Green Shield Canada, Blue Cross, Telus Health eClaims, and many more. In most cases, you only pay any remaining deductible or co-pay, with zero paperwork.'
  },
  {
    q: 'How convenient is Trinova Wellness Centre for Mississauga residents?',
    a: 'Very convenient. We are located at 178 John Street in Brampton, just off Queen Street. Driving north from Mississauga along Highway 410 or Hurontario Street takes only 12 to 18 minutes. Unlike busy downtown Toronto or crowded hospital centers, our clinic offers reserved, free on-site parking directly outside our building.'
  },
  {
    q: 'Do I need a doctor referral to visit Trinova for chiropractic or massage?',
    a: 'No doctor referral is required to book appointments with our Chiropractors, Osteopaths, or Registered Massage Therapists (RMT). You can book directly online or by phone. (A few specific private employer insurance plans may ask for a doctor referral for massage therapy reimbursement, which you can easily check with your insurance provider).'
  },
  {
    q: 'Why do patients travel from across Peel Region and the GTA for BrainCore Neurofeedback?',
    a: 'BrainCore Neurofeedback is an advanced, non-invasive, drug-free brain wave training system backed by quantitative EEG (qEEG) brain mapping. Trinova offers it to children and adults for anxiety, focus challenges, insomnia, migraines and concussion recovery.'
  },
  {
    q: 'Do you accept Motor Vehicle Accident (MVA) and WSIB workplace injury claims?',
    a: 'Yes. If you have been involved in a car accident in Brampton, Mississauga, or anywhere in the Greater Toronto Area, or suffered a workplace injury, our licensed doctors and therapists work with your insurance adjusters to provide approved rehabilitative chiropractic, osteopathic, and massage care.'
  },
  {
    q: 'Where do I park when visiting the clinic?',
    a: 'We offer free, convenient on-site parking for all patients in the private parking lot located right at 178 John Street. You never have to worry about paid meters or distant parking garages.'
  }
];

type AreaId = keyof typeof AREAS;
const AREA_IDS = Object.keys(AREAS) as AreaId[];

/** Rough compass direction (0 = north, clockwise) and typical minutes from the clinic. A schematic, not a map. */
const PLACES: { id: AreaId; label: string; bearing: number; minutes: number }[] = [
  { id: 'caledon', label: 'Caledon', bearing: 8, minutes: 19 },
  { id: 'vaughan', label: 'Vaughan', bearing: 55, minutes: 22 },
  { id: 'mississauga', label: 'Mississauga', bearing: 140, minutes: 16 },
  { id: 'georgetown', label: 'Georgetown', bearing: 245, minutes: 17 },
];

function DriveMap({ active, onSelect }: { active: AreaId; onSelect: (id: AreaId) => void }) {
  const at = (bearing: number, minutes: number) => {
    const r = (minutes / 25) * 46;
    const a = (bearing * Math.PI) / 180;
    // Rounded so the server and browser print the same style values.
    return { x: Math.round(50 + Math.sin(a) * r), y: Math.round(50 - Math.cos(a) * r) };
  };
  const current = PLACES.find((p) => p.id === active);
  const end = current && at(current.bearing, current.minutes);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[26rem]">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        {[25, 20, 15, 10, 5].map((m) => <circle key={m} cx="50" cy="50" r={(m / 25) * 46} fill={m === 25 ? 'rgb(255 255 255 / 0.06)' : 'none'} stroke="rgb(255 255 255 / 0.28)" strokeWidth="0.35" />)}
        {[10, 20].map((m) => <text key={m} textAnchor="end" x={50 - (m / 25) * 46 * 0.707 - 1} y={50 - (m / 25) * 46 * 0.707} fill="#bcd0fb" fontSize="3.6" fontWeight="600">{m} min</text>)}
        {end && <line x1="50" y1="50" x2={end.x} y2={end.y} stroke="#ffc145" strokeWidth="1.1" strokeLinecap="round" />}
      </svg>
      <button type="button" aria-pressed={active === 'brampton'} onClick={() => onSelect('brampton')} className={`absolute left-1/2 top-1/2 min-h-11 -translate-x-1/2 -translate-y-1/2 rounded-full px-4 font-heading text-base font-semibold ${active === 'brampton' ? 'bg-marigold text-night' : 'bg-white text-cobalt'}`}>Brampton</button>
      {PLACES.map((p) => {
        const { x, y } = at(p.bearing, p.minutes);
        return <button key={p.id} type="button" aria-pressed={active === p.id} onClick={() => onSelect(p.id)} style={{ left: `${Math.min(82, Math.max(18, x))}%`, top: `${y}%` }} className={`absolute min-h-11 -translate-x-1/2 -translate-y-1/2 rounded-full px-3.5 text-[0.9375rem] font-semibold transition-colors ${active === p.id ? 'bg-marigold text-night' : 'bg-[#2a56b4] text-white max-lg:bg-white/20'}`}>{p.label}</button>;
      })}
    </div>
  );
}

export function AreasServedPage() {
  const [active, setActive] = useState<AreaId>('brampton');
  return (
    <Screen>
      <ScreenTitle title="Serving Brampton, Mississauga and nearby communities">We’re at 178 John Street in central Brampton, within about 25 minutes of most of Peel. Pick your area for routes and drive times.</ScreenTitle>
      <div className="overflow-hidden rounded-sheet surface text-white lg:grid lg:grid-cols-2 lg:items-center">
        <div className="p-5 lg:p-9"><DriveMap active={active} onSelect={setActive} /></div>
        <div aria-live="polite" className="bg-white p-6 text-foreground lg:h-full lg:p-9">
          {/* Every area is in the page and the others are hidden, so readers that don't run scripts still get them all. */}
          {AREA_IDS.map((id) => (
            <div key={id} hidden={id !== active}>
              <h2 className="text-[1.75rem] font-semibold leading-tight text-cobalt">{AREAS[id].name}</h2>
              <p className="font-heading text-lg font-semibold">{AREAS[id].driveTime}</p>
              <p className="mt-2 text-base leading-relaxed text-muted-foreground">{AREAS[id].description}</p>
            </div>
          ))}
          <div className="mt-5 flex gap-2.5">
            <Link to="/book" className="btn btn-pine flex-1">Book a visit</Link>
            <a href={MAPS_HREF} target="_blank" rel="noopener noreferrer" className="btn btn-haze">Directions</a>
          </div>
        </div>
      </div>

      {AREA_IDS.map((id) => (
      <div key={id} hidden={id !== active}>
      <Section title={`Getting here from ${AREAS[id].name}`}>
        <ul className="overflow-hidden rounded-panel bg-white">
          {AREAS[id].neighborhoods.map((n) => (
            <li key={n.name} className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 last:border-0">
              <span><span className="block font-heading text-[1.0625rem] font-semibold leading-tight">{n.name}</span><span className="mt-0.5 block text-[0.9375rem] leading-snug text-muted-foreground">{n.note}</span></span>
              <span className="shrink-0 whitespace-nowrap font-heading text-[1.0625rem] font-semibold text-pine">{n.time.replace(' mins', ' min')}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">{AREAS[id].highlights.map((h) => <li key={h} className="border-t border-border py-3 text-base leading-snug">{h}</li>)}</ul>
      </Section>
      </div>
      ))}

      <Section title="From places you know" intro="Via Highway 410, Highway 407, Queen Street and Brampton GO.">
        <div className="swipe">
          {LANDMARKS.map((l) => (
            <div key={l.from} className="flex min-h-40 w-44 flex-col justify-between rounded-panel bg-white p-5">
              <span className="font-heading text-2xl font-semibold leading-none text-cobalt">{l.time.replace(' mins', ' min')}</span>
              <span><span className="block font-semibold leading-snug">{l.from}</span><span className="mt-1 block text-[0.9375rem] text-muted-foreground">{l.distance}</span></span>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="rounded-panel bg-sprout p-6 text-[#003a1f] sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
          <div><h2 className="text-2xl font-semibold leading-tight">Rather stay home?</h2><p className="mt-2 max-w-xl text-base leading-relaxed">Nutrition coaching, psychotherapy, couples counselling and trauma recovery all run over secure video, anywhere in Ontario and Canada.</p></div>
          <Link to="/services" search={{ format: 'virtual' }} className="btn btn-pine mt-5 w-full shrink-0 sm:mt-0 sm:w-auto">See video care</Link>
        </div>
      </Section>

      <Section title="Before you come in"><Accordion items={FAQS} openFirst /></Section>
    </Screen>
  );
}
