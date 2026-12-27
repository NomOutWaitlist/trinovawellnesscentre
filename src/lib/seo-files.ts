import { CLINIC_INFO, PRACTITIONERS } from '@/site/data/clinicData';
import { CLINIC_FAQS } from '@/site/data/faqs';
import { PUBLIC_PAGES, SERVICE_PAGES, SITE_URL, type PublicPagePath } from './seo';

/*
 * Text of the crawler files in public/. They are kept as plain files so they are served without running code,
 * and src/test/seo.test.ts fails when they fall behind the site. To write them again: npx vitest run seo -u
 */

/** Date the words on the pages last changed. Update it when they do, not on every release. */


/** The osteopathy ad page is noindex, so it stays out of the sitemap. */
const LISTED = (Object.keys(PUBLIC_PAGES) as PublicPagePath[]).filter((path) => path !== '/osteopathy');

export const listedPaths = () => [
  ...LISTED,
  ...SERVICE_PAGES.map((s) => `/services/${s.id}`),
  ...PRACTITIONERS.map((p) => `/about/${p.id}`),
];

export function sitemapXml() {
  const urls = listedPaths().map((path) => `  <url>\n    <loc>${SITE_URL}${path}</loc>\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/** Plain summary of the clinic for AI tools that look for /llms.txt. Google does not use this file. */
export function llmsTxt() {
  return `# ${CLINIC_INFO.name}

> ${PUBLIC_PAGES['/'].description}

- Address: ${CLINIC_INFO.address}, ${CLINIC_INFO.city}, ${CLINIC_INFO.province} ${CLINIC_INFO.postalCode}, ${CLINIC_INFO.country}
- Phone: ${CLINIC_INFO.phoneDisplay}
- Hours: ${CLINIC_INFO.hours.map((h) => `${h.days} ${h.time}`).join('; ')}
- Book: ${SITE_URL}/book

## Services

${SERVICE_PAGES.map((s) => `- [${s.title}](${SITE_URL}/services/${s.id}): ${s.whatItIs} ${s.deliveryFormat === 'In-Person & Virtual Telehealth' ? 'In person or by video.' : 'In person.'}`).join('\n')}
- [${PUBLIC_PAGES['/programs/balance'].name}](${SITE_URL}/programs/balance): ${PUBLIC_PAGES['/programs/balance'].description}
- [${PUBLIC_PAGES['/youth-focus'].name}](${SITE_URL}/youth-focus): ${PUBLIC_PAGES['/youth-focus'].description}

## Practitioners

${PRACTITIONERS.map((p) => `- [${p.name}](${SITE_URL}/about/${p.id}): ${p.role}${p.credentials ? ` (${p.credentials})` : ''}`).join('\n')}

## Common questions

${CLINIC_FAQS.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}

## More

- [Contact and directions](${SITE_URL}/contact)
- [Areas served](${SITE_URL}/areas-served)
`;
}
