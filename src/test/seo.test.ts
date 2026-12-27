import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { clinicSchema, pageHead, personHead, PUBLIC_PAGES, SERVICE_PAGES, serviceHead } from '@/lib/seo';
import { llmsTxt, sitemapXml } from '@/lib/seo-files';
import { PRACTITIONERS } from '@/site/data/clinicData';
import { Route as servicesRoute } from '@/routes/services';

describe('Search identity and indexing rules', () => {
  it('uses the confirmed primary domain on every public page', () => {
    for (const path of Object.keys(PUBLIC_PAGES) as (keyof typeof PUBLIC_PAGES)[]) {
      const head = pageHead(path);
      expect(head.links).toEqual([{ rel: 'canonical', href: `https://trinovacentre.com${path}` }]);
      expect(head.meta.find(item => 'property' in item && item.property === 'og:url')?.content).toBe(`https://trinovacentre.com${path}`);
    }
  });
  it('connects each real service to its individual canonical page', () => {
    for (const service of SERVICE_PAGES) {
      const head = serviceHead(service);
      const graph = JSON.parse(head.scripts[0].children)['@graph'];
      const node = graph.find((item: Record<string, unknown>) => item['@type'] === 'Service');
      expect(node.url).toBe(`https://trinovacentre.com/services/${service.id}`);
      expect(node.provider).toEqual({ '@id': 'https://trinovacentre.com/#clinic' });
    }
  });
  it('uses published clinic hours without inventing Sunday hours', () => {
    expect(clinicSchema()['openingHoursSpecification']).toEqual([
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:30', closes: '19:30' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '16:00' },
    ]);
  });
  it('gives every service page one title, one canonical link and one set of structured data', () => {
    // A service page is nested inside /services, and both used to add a canonical link.
    const head = (ids: string[]) => (servicesRoute.options.head as (ctx: { matches: { routeId: string }[] }) => object)({ matches: ids.map((routeId) => ({ routeId })) });
    expect(head(['/services', '/services/$serviceId'])).toEqual({});
    expect(head(['/services'])).toEqual(pageHead('/services'));
  });
  it('keeps titles and descriptions short enough to show whole, and different on every page', () => {
    const heads = [
      ...(Object.keys(PUBLIC_PAGES) as (keyof typeof PUBLIC_PAGES)[]).map(pageHead),
      ...SERVICE_PAGES.map(serviceHead),
    ];
    const read = (head: (typeof heads)[number]) => ({
      title: String(head.meta.find((m) => 'title' in m && m.title)?.title),
      description: String(head.meta.find((m) => 'name' in m && m.name === 'description')?.content),
    });
    for (const { title, description } of heads.map(read)) {
      expect(title.length, title).toBeLessThanOrEqual(65);
      expect(description.length, description).toBeLessThanOrEqual(160);
    }
    expect(new Set(heads.map((h) => read(h).title)).size).toBe(heads.length);
    expect(new Set(heads.map((h) => read(h).description)).size).toBe(heads.length);
  });
  it('describes each practitioner on a page of their own', () => {
    expect(new Set(PRACTITIONERS.map((p) => p.id)).size).toBe(PRACTITIONERS.length);
    for (const person of PRACTITIONERS) {
      expect(person.id).toMatch(/^[a-z-]+$/);
      const graph = JSON.parse(personHead(person).scripts[0].children)['@graph'];
      const node = graph.find((item: Record<string, unknown>) => item['@type'] === 'Person');
      expect(node.url).toBe(`https://trinovacentre.com/about/${person.id}`);
      expect(node.worksFor).toEqual({ '@id': 'https://trinovacentre.com/#clinic' });
    }
  });
  it('has a share image for every page', () => {
    for (const head of [pageHead('/'), ...SERVICE_PAGES.map(serviceHead)]) {
      const image = String(head.meta.find((m) => 'property' in m && m.property === 'og:image')?.content);
      expect(image).toMatch(/^https:\/\/trinovacentre\.com\/__l5e\/assets-v1\//);
    }
  });
  it('keeps the sitemap and llms.txt in step with the site', async () => {
    expect(sitemapXml()).not.toMatch(/\.com\/(staff|portal|osteopathy<|services\/gut-balance)/);
    expect(readFileSync('public/sitemap.xml', 'utf8')).toBe(sitemapXml());
    expect(readFileSync('public/llms.txt', 'utf8')).toBe(llmsTxt());
  });
  it('lets search and AI crawlers in and keeps every one of them out of private tools', () => {
    const robots = readFileSync('public/robots.txt', 'utf8');
    const groups = robots.split(/\n\s*\n/).filter(group => /^User-agent:/m.test(group));
    for (const group of groups) {
      expect(group).toContain('Allow: /\n');
      expect(group).toContain('Disallow: /staff');
      expect(group).toContain('Disallow: /portal');
    }
    for (const bot of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot']) expect(robots).toContain(`User-agent: ${bot}\n`);
  });
});
