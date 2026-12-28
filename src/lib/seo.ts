import share0 from '@/assets/redesign-braincore.jpg.asset.json';
import share1 from '@/assets/redesign-chiropractic.jpg.asset.json';
import share2 from '@/assets/redesign-clinical-psychology.jpg.asset.json';
import share3 from '@/assets/redesign-esteck.jpg.asset.json';
import share4 from '@/assets/redesign-massage.jpg.asset.json';
import share5 from '@/assets/redesign-mva-wsib.jpg.asset.json';
import share6 from '@/assets/redesign-nutrition-coaching.jpg.asset.json';
import share7 from '@/assets/redesign-orthotics.jpg.asset.json';
import share8 from '@/assets/redesign-osteopathy.jpg.asset.json';
import share9 from '@/assets/redesign-psychotherapy.jpg.asset.json';
import share10 from '@/assets/redesign-trinova.jpg.asset.json';
import { CLINIC_INFO, OSTEOPATHY_FEES, PRACTITIONERS } from '@/site/data/clinicData';
import { BASE_SERVICES } from '@/site/data/services';
import type { Practitioner } from '@/site/types/clinic';

export const SITE_URL = 'https://trinovacentre.com';
const clinicId = `${SITE_URL}/#clinic`;
const websiteId = `${SITE_URL}/#website`;
type SchemaNode = Record<string, unknown>;

export const PUBLIC_PAGES = {
  '/': { title: 'Trinova Wellness Centre | Chiropractic & Therapy, Brampton', description: 'Brampton clinic for chiropractic, massage, osteopathy, psychotherapy, neurofeedback and nutrition. No referral needed, direct billing and free parking.', name: 'Home' },
  '/about': { title: 'Our Practitioners in Brampton | Trinova Wellness Centre', description: 'Meet the team who who provide chiropractic, osteopathy, massage, psychotherapy, psychology and nutrition care at Trinova Wellness Centre in Brampton.', name: 'Our Team' },
  '/services': { title: 'Clinic Services in Brampton | Trinova Wellness Centre', description: 'Every service at Trinova in Brampton: chiropractic, osteopathy, RMT, psychotherapy, psychology, neurofeedback, nutrition, orthotics, MVA and WSIB care.', name: 'Services' },
  '/areas-served': { title: 'Clinic Near Brampton, Mississauga & Caledon | Trinova', description: 'Drive times and routes to Trinova at 178 John Street, Brampton, from Mississauga, Caledon, Bolton, Vaughan, Woodbridge and Georgetown. Free parking.', name: 'Areas Served' },
  '/programs/balance': { title: '12-Week Gut Reset Program in Brampton | Trinova', description: 'The Balance Program is a 12-week gut reset in Brampton with private nutrition coaching, a personal meal plan, and body scans before and after.', name: 'The Balance Program' },
  '/youth-focus': { title: 'Focus Help for Kids & Teens in Brampton | Trinova', description: 'Drug-free help for kids and teens in Brampton with focus, sleep and screen habits, through BrainCore neurofeedback and teen counselling.', name: 'Youth & Teen Focus' },
  '/contact': { title: 'Contact, Hours & Directions | Trinova Wellness, Brampton', description: 'Find Trinova Wellness Centre at Unit 204, 178 John Street, Brampton. Call (905) 495-7748. Open Monday to Saturday, with free parking and an elevator.', name: 'Contact' },
  '/book': { title: 'Book an Appointment in Brampton | Trinova Wellness Centre', description: 'Request an appointment at Trinova in Brampton in about a minute. Tell us what you need and we will match you with the right practitioner.', name: 'Book an Appointment' },
  '/coverage': { title: 'Check Your Insurance Coverage | Trinova Wellness Centre', description: 'Request an insurance benefits check for any Trinova service in Brampton. Choose your service, insurer and preferred callback time.', name: 'Check My Coverage' },
  '/osteopathy': { title: 'Osteopathy in Brampton, Direct Billing | Trinova Wellness Centre', description: 'Gentle, hands-on osteopathy on John Street in Brampton. Direct billing to most major insurers and no referral needed. Request a free benefits check.', name: 'Osteopathy' },
  '/referral': { title: 'Tell a Friend | Trinova Wellness Centre', description: 'Share Trinova’s website or phone number with a friend. They choose whether to contact us for a complimentary consultation. No referral rewards.', name: 'Tell a Friend' },
  '/legal': { title: 'Policies and Patient Forms | Trinova Wellness Centre', description: 'Read Trinova’s website terms, health information statement, booking policy, accessibility and complaints policy, and patient consent documents.', name: 'Policies and Patient Forms' },
  '/privacy': { title: 'Privacy Policy | Trinova Wellness Centre', description: 'How Trinova Wellness Centre handles appointment requests, analytics, advertising cookies, and your privacy choices.', name: 'Privacy Policy' },
} as const;
export type PublicPagePath = keyof typeof PUBLIC_PAGES;

/** Search titles and descriptions for the service pages, in the words people search with. */
const SERVICE_SEARCH: Record<string, { type: string; title: string; description: string }> = {
  'chiropractic': { type: 'Chiropractic care', title: 'Chiropractor in Brampton | Trinova Wellness Centre', description: 'Chiropractic care in Brampton for back pain, neck tension, sciatica and sports injuries. No referral needed, direct billing and free parking.' },
  'osteopathy': { type: 'Osteopathy', title: 'Osteopathy in Brampton: Fees & Direct Billing | Trinova', description: 'Gentle osteopathy in Brampton. First visit $150 for 50 minutes, follow-ups from $90. No referral needed, and direct billing to most major insurers.' },
  'massage': { type: 'Registered massage therapy', title: 'Registered Massage Therapy (RMT) in Brampton | Trinova', description: 'Registered massage therapy in Brampton for knots, neck tension and sports recovery. Book 30, 45 or 60 minutes, with direct billing for most insurers.' },
  'psychotherapy': { type: 'Psychotherapy', title: 'Psychotherapy in Brampton & Online | Trinova Wellness', description: 'Registered psychotherapists and a social worker in Brampton. CBT and EMDR for anxiety, depression, trauma and relationships, in person or by video.' },
  'clinical-psychology': { type: 'Psychological assessment', title: 'Psychological Assessments in Brampton | Trinova', description: 'Psychological testing and diagnostic evaluations with Dr. Bita Sharifzadeh, C.Psych, in Brampton or by video. For care, insurance and legal needs.' },
  'nutrition-coaching': { type: 'Nutrition coaching', title: 'Nutrition Coaching in Brampton & Online | Trinova', description: 'One-on-one nutrition coaching for bloating, food sensitivities and energy with Michelle Ching, CNP. Meet in Brampton or by video across Ontario.' },
  'braincore': { type: 'Neurofeedback', title: 'Neurofeedback in Brampton (BrainCore) | Trinova', description: 'Drug-free BrainCore neurofeedback in Brampton for children, teens and adults. Sessions take 30 to 45 minutes, usually twice a week.' },
  'esteck': { type: 'Wellness screening', title: 'ES Teck Body Scan in Brampton | Trinova Wellness Centre', description: 'A painless 3-minute body scan in Brampton that screens stress balance, circulation and hydration. No needles, and results at the same visit.' },
  'orthotics': { type: 'Custom orthotics', title: 'Custom Orthotics in Brampton | Trinova Wellness Centre', description: 'Custom orthotics and medical compression stockings fitted in Brampton. The exam takes 30 minutes and orthotics are ready in about 2 weeks.' },
  'mva-wsib': { type: 'Injury rehabilitation', title: 'Car Accident & WSIB Injury Care in Brampton | Trinova', description: 'Rehab after car accidents and workplace injuries in Brampton. Chiropractic, massage, osteopathy and trauma therapy, billed directly for approved claims.' },
};

/** The gut reset has its own page, so /services/gut-balance redirects there instead of competing with it. */
export const PROGRAM_PATHS: Record<string, PublicPagePath> = { 'gut-balance': '/programs/balance' };
export const SERVICE_PAGES = BASE_SERVICES.filter((service) => !(service.id in PROGRAM_PATHS));
const servicePath = (id: string) => PROGRAM_PATHS[id] ?? `/services/${id}`;

const DEFAULT_SHARE_IMAGE = `${SITE_URL}${share10.url}`;
const SHARE_IMAGES: Record<string, string> = {'braincore': `${SITE_URL}${share0.url}`,'chiropractic': `${SITE_URL}${share1.url}`,'clinical-psychology': `${SITE_URL}${share2.url}`,'esteck': `${SITE_URL}${share3.url}`,'massage': `${SITE_URL}${share4.url}`,'mva-wsib': `${SITE_URL}${share5.url}`,'nutrition-coaching': `${SITE_URL}${share6.url}`,'orthotics': `${SITE_URL}${share7.url}`,'osteopathy': `${SITE_URL}${share8.url}`,'psychotherapy': `${SITE_URL}${share9.url}`,'trinova': `${SITE_URL}${share10.url}`};

/**
 * The clinic's own profiles elsewhere (Google Business Profile, Facebook, Instagram, Medimap and so on).
 * Search engines and AI assistants use these links to confirm that the profiles and this site are one clinic.
 * Add only profiles the clinic controls; the list is left out of the page while it is empty.
 */
const CLINIC_PROFILES: string[] = [];

const personId = (id: string) => `${SITE_URL}/about/${id}#person`;

export function clinicSchema(): SchemaNode {
  return {
    '@type': ['MedicalClinic', 'LocalBusiness', 'Organization'], '@id': clinicId,
    name: CLINIC_INFO.name, legalName: CLINIC_INFO.legalName,
    url: `${SITE_URL}/`, logo: `${SITE_URL}/trinova-logo.webp`,
    telephone: '+19054957748', email: CLINIC_INFO.emails,
    address: { '@type': 'PostalAddress', streetAddress: CLINIC_INFO.address,
      addressLocality: CLINIC_INFO.city, addressRegion: 'ON', postalCode: CLINIC_INFO.postalCode, addressCountry: 'CA' },
    areaServed: ['Brampton', 'Mississauga', 'Caledon', 'Bolton', 'Vaughan', 'Woodbridge', 'Georgetown', 'Halton Hills'].map(name => ({ '@type': 'Place', name })),
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:30', closes: '19:30' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '16:00' },
    ],
    hasMap: 'https://maps.google.com/?q=178+John+Street+Unit+204+Brampton+ON+L6W2Z1',
    image: DEFAULT_SHARE_IMAGE,
    description: PUBLIC_PAGES['/'].description,
    founder: { '@type': 'Person', '@id': personId('jennifer-anthony'), name: 'Jennifer Anthony', url: `${SITE_URL}/about/jennifer-anthony` },
    isAcceptingNewPatients: true,
    amenityFeature: ['Free on-site parking', 'Elevator access'].map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
    ...(CLINIC_PROFILES.length ? { sameAs: CLINIC_PROFILES } : {}),
  };
}

export function serviceSchema(service: (typeof BASE_SERVICES)[number]): SchemaNode {
  const url = `${SITE_URL}${servicePath(service.id)}`;
  return {
    '@type': 'Service', '@id': `${url}#service`, name: service.title,
    url, serviceType: SERVICE_SEARCH[service.id]?.type ?? service.category, description: service.whatItIs,
    provider: { '@id': clinicId }, areaServed: { '@type': 'Place', name: 'Brampton, Ontario' },
    availableChannel: [{ '@type': 'ServiceChannel', serviceLocation: { '@id': clinicId }, serviceUrl: `${SITE_URL}/book` }],
    // Fees are marked up only where the page shows them.
    ...(service.id === 'osteopathy' ? { offers: OSTEOPATHY_FEES.map((fee) => ({ '@type': 'Offer', name: `${fee.label}, ${fee.minutes} minutes`, price: fee.price, priceCurrency: 'CAD' })) } : {}),
  };
}

export function personSchema(person: Practitioner): SchemaNode {
  return {
    '@type': 'Person', '@id': personId(person.id), url: `${SITE_URL}/about/${person.id}`,
    name: person.name, jobTitle: person.role, description: person.bio, knowsAbout: person.focus,
    worksFor: { '@id': clinicId },
    ...(person.credentials ? { honorificSuffix: person.credentials } : {}),
    ...(person.imageUrl ? { image: person.imageUrl.startsWith('https://') ? person.imageUrl : `${SITE_URL}${person.imageUrl}` } : {}),
  };
}

function graphHead(path: string, title: string, description: string, name: string, extra: SchemaNode[] = [], pageType = 'WebPage', image = DEFAULT_SHARE_IMAGE) {
  const url = `${SITE_URL}${path}`;
  const breadcrumbId = `${url}#breadcrumb`;
  const parent = path.startsWith('/services/') ? { path: '/services', name: 'Services' } : path.startsWith('/about/') ? { path: '/about', name: 'Our Team' } : null;
  const crumbs = path === '/' ? [] : [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    ...(parent ? [{ '@type': 'ListItem', position: 2, name: parent.name, item: `${SITE_URL}${parent.path}` }] : []),
    { '@type': 'ListItem', position: parent ? 3 : 2, name, item: url },
  ];
  const graph: SchemaNode[] = [
    clinicSchema(),
    { '@type': 'WebSite', '@id': websiteId, url: `${SITE_URL}/`, name: CLINIC_INFO.name, publisher: { '@id': clinicId }, inLanguage: 'en-CA' },
    { '@type': pageType, '@id': `${url}#webpage`, url, name: title, description,
      isPartOf: { '@id': websiteId }, about: { '@id': clinicId }, publisher: { '@id': clinicId }, inLanguage: 'en-CA',
      ...(crumbs.length ? { breadcrumb: { '@id': breadcrumbId } } : {}),
      ...(extra.length === 1 ? { mainEntity: { '@id': extra[0]?.['@id'] } } : extra.length ? { mainEntity: extra.map(node => ({ '@id': node['@id'] })) } : {}),
    },
    ...(crumbs.length ? [{ '@type': 'BreadcrumbList', '@id': breadcrumbId, itemListElement: crumbs }] : []),
    ...extra,
  ];
  return {
    meta: [
      { title }, { name: 'description', content: description },
      { property: 'og:title', content: title }, { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' }, { property: 'og:url', content: url },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title }, { name: 'twitter:description', content: description },
      { property: 'og:locale', content: 'en_CA' },
      { property: 'og:image', content: image }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' },
      { name: 'twitter:image', content: image },
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts: [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }],
  };
}

export function pageHead(path: PublicPagePath) {
  const page = PUBLIC_PAGES[path];
  let extra: SchemaNode[] = [];
  if (path === '/about') extra = PRACTITIONERS.map(personSchema);
  if (path === '/services') extra = BASE_SERVICES.map(serviceSchema);
  if (path === '/programs/balance' || path === '/youth-focus') {
    extra = [{ '@type': 'Service', '@id': `${SITE_URL}${path}#service`, name: page.name, description: page.description, url: `${SITE_URL}${path}`, provider: { '@id': clinicId }, areaServed: { '@type': 'City', name: 'Brampton' } }];
  }
  return graphHead(path, page.title, page.description, page.name, extra,
    path === '/about' ? 'AboutPage' : path === '/contact' ? 'ContactPage' : path === '/services' ? 'CollectionPage' : 'WebPage',
    path === '/about' ? `${SITE_URL}/images/team/jennifer-share.jpg` : undefined);
}

export function serviceHead(service: (typeof BASE_SERVICES)[number]) {
  const search = SERVICE_SEARCH[service.id];
  return graphHead(`/services/${service.id}`, search?.title ?? `${service.title} in Brampton | Trinova`, search?.description ?? service.whatItIs, service.title, [serviceSchema(service)], 'WebPage', SHARE_IMAGES[service.id] ?? DEFAULT_SHARE_IMAGE);
}

/** Cut at the end of a sentence or word, for a description that never stops mid-word. */
const clip = (text: string, max = 155) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`);

export function personHead(person: Practitioner) {
  return graphHead(`/about/${person.id}`, `${person.name}, ${person.searchRole} in Brampton | Trinova`, clip(person.bio), person.name, [personSchema(person)], 'ProfilePage');
}
