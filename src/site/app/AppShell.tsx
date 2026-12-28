import { useEffect, useState, type ReactNode } from 'react';
import { Link, useCanGoBack, useRouter, useRouterState, type LinkProps } from '@tanstack/react-router';
import {
  CalendarPlus, ChevronLeft, Gift, HandHeart, House, LayoutGrid, Lock, MapPin, Phone, Route as RouteIcon,
  Salad, ShieldCheck, Smartphone, Users, type LucideIcon,
} from 'lucide-react';
import { openCookieSettings } from '@/components/CookieConsent';
import { cn } from '@/lib/utils';
import { BASE_SERVICES } from '../data/services';
import { CLINIC_INFO, PRACTITIONERS } from '../data/clinicData';
import { TrinovaLogo } from '../components/TrinovaLogo';
import { MAPS_HREF, PHONE_HREF, Sheet } from './ui';
import { useOpenNow } from './useOpenNow';

type To = NonNullable<LinkProps['to']>;
interface NavItem { to: To; label: string; icon: LucideIcon; note?: string }

const TABS: NavItem[] = [
  { to: '/', label: 'Home', icon: House },
  { to: '/services', label: 'Care', icon: HandHeart },
  { to: '/book', label: 'Book', icon: CalendarPlus },
  { to: '/about', label: 'Team', icon: Users },
];

const MORE: NavItem[] = [
  { to: '/programs/balance', label: '12-week gut reset', icon: Salad, note: 'The Balance Program' },
  { to: '/youth-focus', label: 'Kids and teens focus', icon: Smartphone, note: 'Screen time, attention and sleep' },
  { to: '/coverage', label: 'Check my coverage', icon: ShieldCheck, note: 'Benefits checks for any service' },
  { to: '/referral', label: 'Refer a friend', icon: Gift, note: 'Share the clinic with someone you know' },
  { to: '/contact', label: 'Visit and contact', icon: MapPin, note: 'Hours, parking, directions' },
  { to: '/areas-served', label: 'Areas we serve', icon: RouteIcon, note: 'Drive times across Peel' },
];

const TITLES: Record<string, string> = {
  '/coverage': 'Check coverage', '/services': 'Care', '/about': 'Our team', '/book': 'Book a visit', '/programs/balance': 'Gut reset', '/youth-focus': 'Kids and teens',
  '/referral': 'Refer a friend', '/contact': 'Visit us', '/areas-served': 'Areas we serve', '/privacy': 'Privacy', '/portal': 'Clinic portal',
};

const isActive = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`));

function titleFor(path: string) {
  if (TITLES[path]) return TITLES[path];
  return BASE_SERVICES.find((s) => path === `/services/${s.id}`)?.title ?? PRACTITIONERS.find((p) => path === `/about/${p.id}`)?.name ?? 'Trinova';
}

function useScrolled(threshold: number, key: string) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [threshold, key]);
  return scrolled;
}

/** Screens that open on artwork; the floating buttons sit on it until it scrolls away. */
const opensOnArt = (path: string) => path === '/' || path.startsWith('/services/') || path === '/programs/balance' || path === '/youth-focus';

/** Floating controls: no bar, so the screen runs to the top edge. */
function TopBar({ path }: { path: string }) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const art = opensOnArt(path);
  const scrolled = useScrolled(art ? 420 : 56, path);
  const home = path === '/';
  const glass = art && !scrolled ? 'glass-dark text-white' : 'glass text-foreground';
  const round = cn('pointer-events-auto flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-300', glass);
  return (
    <header className={cn('app-topbar pointer-events-none sticky top-0 z-40 pt-[env(safe-area-inset-top)] lg:hidden', art && '-mb-[var(--topbar)]')}>
      <div className="relative flex h-16 items-center justify-between gap-2 px-4">
        {home ? (
          <Link to="/" aria-label="Trinova Wellness Centre home" className="pointer-events-auto flex h-12 items-center rounded-full bg-white px-4 shadow-[0_8px_28px_-8px_rgb(6_11_42/0.35)] [&_.trinova-logo]:!w-[6.5rem]"><TrinovaLogo size="sm" /></Link>
        ) : (
          <button
            type="button"
            aria-label="Go back"
            onClick={() => (canGoBack ? router.history.back() : void router.navigate({ to: path.startsWith('/services/') ? '/services' : path.startsWith('/about/') ? '/about' : '/' }))}
            className={round}
          >
            <ChevronLeft className="-ml-0.5 size-6" />
          </button>
        )}
        {!home && (
          <span aria-hidden="true" className={cn('glass flex h-10 min-w-0 items-center rounded-full px-4 text-[0.9375rem] font-semibold transition-[opacity,transform] duration-300', scrolled || path === '/book' ? 'opacity-100' : '-translate-y-2 opacity-0')}>
            <span className="truncate">{titleFor(path)}</span>
          </span>
        )}
        <a href={PHONE_HREF} aria-label={`Call ${CLINIC_INFO.phoneDisplay}`} className={round}>
          <Phone className="size-5" />
        </a>
      </div>
    </header>
  );
}

/** A floating pill in thumb reach, with booking set apart as the one thing we want people to do. */
function TabBar({ path, onMore }: { path: string; onMore: () => void }) {
  const inMore = MORE.some((m) => isActive(path, m.to));
  const scrolled = useScrolled(44, path);
  const dark = path === '/' && !scrolled;
  const tab = 'flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium transition-colors duration-300';
  const state = (on: boolean) => (dark ? (on ? 'bg-white/18 text-white' : 'text-white/80') : on ? 'bg-foreground/8 text-foreground' : 'text-muted-foreground');
  return (
    <nav aria-label="Main" className="app-tabbar fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2">
        <div className={cn('flex h-16 flex-1 items-center rounded-full p-1 transition-colors duration-300', dark ? 'glass-dark' : 'glass')}>
          {TABS.filter((t) => t.to !== '/book').map(({ to, label, icon: Icon }) => {
            const on = isActive(path, to);
            return <Link key={to} to={to} aria-current={on ? 'page' : undefined} className={cn(tab, state(on))}><Icon className="size-[1.375rem]" strokeWidth={on ? 2.25 : 1.75} />{label}</Link>;
          })}
          <button type="button" onClick={onMore} aria-haspopup="dialog" className={cn(tab, state(inMore))}><LayoutGrid className="size-[1.375rem]" strokeWidth={inMore ? 2.25 : 1.75} />More</button>
        </div>
        <Link to="/book" className="flex h-16 items-center gap-2 rounded-full bg-[var(--mint)] px-5 text-[1.0625rem] font-semibold tracking-[-0.01em] text-[#04231a] shadow-[0_10px_30px_-8px_rgb(20_200_130/0.55)] active:scale-[0.97]"><CalendarPlus className="size-[1.375rem]" />Book</Link>
      </div>
    </nav>
  );
}

function OpenBadge() {
  const status = useOpenNow();
  return (
    <span className="inline-flex min-h-6 items-center gap-2 text-[0.9375rem] font-semibold">
      {status && <span className={cn('size-2.5 rounded-full', status.open ? 'bg-leaf' : 'bg-marigold')} />}
      {status?.text ?? 'Mon to Sat'}
    </span>
  );
}

/** The tab bar turned on its side for laptops, with everything from the More sheet in view. */
function Rail({ path }: { path: string }) {
  const item = 'flex min-h-11 items-center gap-3 rounded-control px-3 text-base font-semibold';
  return (
    <aside className="app-rail sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-border bg-white px-4 py-6 lg:flex">
      <Link to="/" aria-label="Trinova Wellness Centre home" className="px-2"><TrinovaLogo size="md" /></Link>
      <nav aria-label="Main" className="mt-8 space-y-1">
        {TABS.filter((t) => t.to !== '/book').map(({ to, label, icon: Icon }) => {
          const on = isActive(path, to);
          return <Link key={to} to={to} aria-current={on ? 'page' : undefined} className={cn(item, on ? 'bg-haze text-cobalt' : 'hover:bg-muted')}><Icon className="size-5" />{label}</Link>;
        })}
        <Link to="/book" className="btn btn-pine !my-4 w-full"><CalendarPlus className="size-5" />Book a visit</Link>
        {MORE.map(({ to, label, icon: Icon }) => {
          const on = isActive(path, to);
          return <Link key={to} to={to} aria-current={on ? 'page' : undefined} className={cn(item, on ? 'bg-haze text-cobalt' : 'text-muted-foreground hover:bg-muted')}><Icon className="size-5" />{label}</Link>;
        })}
      </nav>
      <div className="mt-auto px-3 pt-8 text-[0.9375rem] leading-relaxed">
        <OpenBadge />
        <a href={PHONE_HREF} className="mt-1 block font-heading text-xl font-semibold text-cobalt">{CLINIC_INFO.phoneDisplay}</a>
      </div>
    </aside>
  );
}

function MoreSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const close = () => onOpenChange(false);
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="More from Trinova">
      <ul className="grid grid-cols-2 gap-2.5">
        {MORE.map(({ to, label, note, icon: Icon }) => (
          <li key={to}>
            <Link to={to} onClick={close} className="flex h-full min-h-[8.25rem] flex-col justify-between gap-3 rounded-panel bg-haze p-4 active:scale-[0.98]">
              <Icon className="size-6 shrink-0" strokeWidth={1.75} />
              <span>
                <span className="block text-[1.0625rem] font-semibold leading-tight tracking-[-0.01em]">{label}</span>
                <span className="mt-1 block text-sm leading-snug text-muted-foreground">{note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-center justify-between gap-4">
        <OpenBadge />
        <a href={PHONE_HREF} className="btn btn-haze btn-sm whitespace-nowrap"><Phone className="size-4" />Call the clinic</a>
      </div>
    </Sheet>
  );
}

function AppFooter() {
  return (
    <footer className="lg:border-t lg:border-border lg:bg-white">
      <div className="mx-auto max-w-5xl px-5 pb-8 pt-2 text-[0.9375rem] leading-relaxed text-muted-foreground lg:px-10 lg:py-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="font-heading text-lg font-semibold text-foreground">{CLINIC_INFO.name}</p>
            <p>{CLINIC_INFO.address}<br />{CLINIC_INFO.city}, {CLINIC_INFO.province} {CLINIC_INFO.postalCode}</p>
            <a href={MAPS_HREF} target="_blank" rel="noopener noreferrer" className="font-semibold text-cobalt underline underline-offset-4">Get directions</a>
          </div>
          <div>
            <p className="font-heading text-lg font-semibold text-foreground">Hours</p>
            {CLINIC_INFO.hours.map((h) => <p key={h.days}>{h.days}: {h.time}</p>)}
          </div>
          <div>
            <p className="font-heading text-lg font-semibold text-foreground">Billing</p>
            <p>We bill Sun Life, Manulife, Canada Life, Green Shield, Blue Cross and more directly.</p>
          </div>
        </div>
        <ul className="mt-8 hidden flex-wrap gap-x-5 gap-y-1 sm:flex">
          {BASE_SERVICES.slice(0, 9).map((s) => (
            <li key={s.id}><Link to="/services/$serviceId" params={{ serviceId: s.id }} className="inline-block py-1 underline-offset-4 hover:underline">{s.title.split(' (')[0]}</Link></li>
          ))}
        </ul>
        <p className="mt-8">In a medical emergency, call 911. Trinova offers scheduled outpatient care only.</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-5">
          <span>© {new Date().getFullYear()} {CLINIC_INFO.legalName}</span>
          <Link to="/privacy" className="py-2 underline underline-offset-4">Privacy policy</Link>
          <Link to="/legal" className="py-2 underline underline-offset-4">Policies and patient forms</Link>
          <Link to="/legal" hash="terms" className="py-2 underline underline-offset-4">Website terms</Link>
          <Link to="/legal" hash="booking-policy" className="py-2 underline underline-offset-4">Booking and cancellation</Link>
          <Link to="/legal" hash="accessibility" className="py-2 underline underline-offset-4">Accessibility and complaints</Link>
          <button type="button" onClick={openCookieSettings} className="py-2 underline underline-offset-4">Cookie settings</button>

        </div>
      </div>
    </footer>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  // The screen on show, not the one being loaded, so the bars change together with the page.
  const path = useRouterState({
    select: (s) => {
      const match = s.matches.at(-1);
      return (match && match.routeId !== '__root__' ? match.pathname : s.location.pathname).replace(/(.)\/$/, '$1');
    },
  });
  const [more, setMore] = useState(false);
  // Booking is a focused flow with its own action bar, so the tab bar and footer step aside.
  const focused = path === '/book';
  // Screens with their own main action float that instead of the tabs; the back button leads out.
  const acting = path.startsWith('/services/') || path.startsWith('/about/') || path === '/programs/balance' || path === '/youth-focus';
  return (
    <div className="min-h-screen bg-background lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-3 focus:font-semibold">Skip to content</a>
      <Rail path={path} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <TopBar path={path} />
        <main id="main" className="flex-1">{children}</main>
        {!focused && <AppFooter />}
        {!focused && <div aria-hidden="true" className="h-[var(--tabbar)] lg:hidden" />}
      </div>
      {!focused && !acting && <TabBar path={path} onMore={() => setMore(true)} />}
      <MoreSheet open={more} onOpenChange={setMore} />
    </div>
  );
}
