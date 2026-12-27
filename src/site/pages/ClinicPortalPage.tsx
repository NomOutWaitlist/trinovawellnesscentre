import { useState } from 'react';
import { Mail, Phone, Search } from 'lucide-react';
import { getReferrals, getTriageBookings, updateBookingStatus, updateReferralStatus } from '../utils/storage';
import type { ReferralSubmission, TriageBookingSubmission } from '../types/clinic';
import { Screen, ScreenTitle, Segmented, Sheet } from '../app/ui';

type Status = TriageBookingSubmission['status'];
const STATUSES: Status[] = ['Received', 'Reviewing', 'Scheduled', 'Completed'];
const STATUS_STYLE: Record<Status, string> = {
  Received: 'bg-marigold text-night',
  Reviewing: 'bg-haze text-cobalt',
  Scheduled: 'bg-sprout text-[#003a1f]',
  Completed: 'bg-muted text-muted-foreground',
};

export function ClinicPortalPage({ onNavigateToBook }: { onNavigateToBook: () => void }) {
  const [activeTab, setActiveTab] = useState<'appointments' | 'referrals'>('appointments');
  const [bookings, setBookings] = useState<TriageBookingSubmission[]>(getTriageBookings());
  const [referrals, setReferrals] = useState<ReferralSubmission[]>(getReferrals());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Status | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = bookings.find((b) => b.id === selectedId) ?? null;

  const changeStatus = (id: string, status: Status) => {
    updateBookingStatus(id, status);
    setBookings(getTriageBookings());
  };

  const q = searchQuery.toLowerCase();
  const filtered = bookings.filter((b) =>
    (statusFilter === 'All' || b.status === statusFilter) &&
    [b.patientName, b.referenceNumber, b.category].some((v) => v.toLowerCase().includes(q)));

  return (
    <Screen>
      <ScreenTitle title="Requests and referrals">Submissions saved on this device, for review by Jennifer Anthony and reception.</ScreenTitle>
      <div className="max-w-md">
        <Segmented label="View" value={activeTab} onChange={setActiveTab} options={[{ value: 'appointments', label: `Requests (${bookings.length})` }, { value: 'referrals', label: `Referrals (${referrals.length})` }]} />
      </div>

      {activeTab === 'appointments' && (
        <div className="mt-5">
          <div className="gap-3 sm:flex">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input type="search" aria-label="Search requests" placeholder="Name, reference or care type" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="field !rounded-full !pl-12" />
            </div>
            <button type="button" onClick={onNavigateToBook} className="btn btn-pine mt-3 w-full sm:mt-0 sm:w-auto">New request</button>
          </div>
          <div className="swipe mt-3" role="group" aria-label="Filter by status">
            {(['All', ...STATUSES] as const).map((s) => <button key={s} type="button" aria-pressed={statusFilter === s} onClick={() => setStatusFilter(s)} className="chip">{s}</button>)}
          </div>
          {filtered.length === 0 ? (
            <p className="mt-6 rounded-panel bg-white p-8 text-center text-base text-muted-foreground">No appointment requests match. Clear the search or pick another status.</p>
          ) : (
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {filtered.map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => setSelectedId(b.id)} className="h-full w-full rounded-panel bg-white p-5 text-left">
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-heading text-xl font-semibold leading-tight">{b.patientName}</span>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${STATUS_STYLE[b.status]}`}>{b.status}</span>
                    </span>
                    <span className="mt-1 block text-base font-semibold text-cobalt">{b.category}</span>
                    <span className="mt-1 block text-[0.9375rem] text-muted-foreground">{b.preferredDays.join(', ')}</span>
                    <span className="block text-[0.9375rem] text-muted-foreground">{b.referenceNumber}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activeTab === 'referrals' && (
        <div className="mt-5">
          <p className="text-base text-muted-foreground">Rewards are paid only after the referred patient attends their booked appointment.</p>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {referrals.map((r) => (
              <li key={r.id} className="rounded-panel bg-white p-5 text-base">
                <div className="flex items-start justify-between gap-3"><span className="font-heading text-xl font-semibold leading-tight">{r.refereeName}</span><span className="shrink-0 rounded-full bg-sprout px-3 py-1 text-sm font-semibold text-[#003a1f]">{r.status}</span></div>
                <p className="mt-2 break-words text-muted-foreground">{r.refereePhone}{r.refereeEmail && `, ${r.refereeEmail}`}</p>
                <p className="mt-2 break-words">Referred by {r.referrerName} ({r.referrerEmail})</p>
                <p>Interested in {r.serviceInterest}</p>
                {r.personalNote && <p className="mt-2 text-muted-foreground">“{r.personalNote}”</p>}
                <p className="mt-3 border-t border-border pt-3 font-semibold">{r.status === 'Points Awarded' ? '100 points paid' : r.status === 'Invited' ? 'Locked until attended' : '100 points ready to pay'}</p>
                {r.status === 'Invited' && <button type="button" onClick={() => setReferrals(updateReferralStatus(r.id, 'Consultation Attended'))} className="btn btn-haze btn-sm mt-3 w-full">Mark booking attended</button>}
                {(r.status === 'Consultation Attended' || r.status === 'Care Started') && <button type="button" onClick={() => setReferrals(updateReferralStatus(r.id, 'Points Awarded'))} className="btn btn-pine btn-sm mt-3 w-full">Pay reward</button>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Sheet open={Boolean(selected)} onOpenChange={(o) => !o && setSelectedId(null)} title={selected?.patientName ?? ''} description={selected?.referenceNumber}>
        {selected && (
          <div className="space-y-5 text-base">
            <div className="flex gap-2.5">
              <a href={`tel:${selected.patientPhone}`} className="btn btn-pine flex-1"><Phone className="size-5" />Call</a>
              <a href={`mailto:${selected.patientEmail}`} className="btn btn-haze flex-1"><Mail className="size-5" />Email</a>
            </div>
            <dl className="divide-y divide-border border-y border-border">
              {[
                ['Phone', selected.patientPhone],
                ['Email', selected.patientEmail],
                ['Care', selected.category],
                ['Concerns', selected.concerns.join(', ')],
                ['In their words', selected.concernDetails],
                ['Past care or preference', selected.priorCareNotes],
                ['Days', selected.preferredDays.join(', ')],
                ['Times', selected.preferredTimeWindows.join(', ')],
                ['Visit', selected.deliveryPreference ?? ''],
              ].filter(([, v]) => v).map(([k, v]) => <div key={k} className="py-3"><dt className="text-[0.9375rem] text-muted-foreground">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
            </dl>
            <div>
              <p className="mb-2 font-semibold">Status</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Update status">
                {STATUSES.map((s) => <button key={s} type="button" aria-pressed={selected.status === s} onClick={() => changeStatus(selected.id, s)} className="chip !bg-haze aria-pressed:!bg-cobalt">{s}</button>)}
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
