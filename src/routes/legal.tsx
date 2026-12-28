import { createFileRoute, Link } from '@tanstack/react-router';
import { pageHead } from '@/lib/seo';
import { LEGAL_DOCUMENTS } from '@/lib/legal-documents';
import { LegalText } from '@/components/LegalText';

export const Route = createFileRoute('/legal')({ head: () => pageHead('/legal'), component: LegalPage });
function LegalPage() {
  return <div className="mx-auto max-w-5xl px-5 pb-12 pt-3 lg:px-10 lg:pt-10">
    <article className="max-w-2xl space-y-9 text-[1.0625rem] leading-relaxed">
      <header className="space-y-3"><h1 className="text-[2.125rem] font-semibold leading-[1.06] text-cobalt sm:text-5xl">Policies and patient forms</h1>
        <p className="text-muted-foreground">Trinova Wellness Centre Inc., Unit 204, 178 John Street, Brampton, Ontario L6W 2Z1.</p>
      </header>
      <p>Read our policies and patient documents below. The PDFs preserve the supplied wording, tables and signature fields. Patient consent forms are completed with the clinic, not through this website.</p>
      <Link to="/privacy" className="font-semibold text-cobalt underline">Read the current Privacy Policy and cookie choices</Link>
      <nav aria-label="Legal documents" className="grid gap-2">{LEGAL_DOCUMENTS.filter(d => d.id !== 'privacy').map(d => <a key={d.id} href={`#${d.id}`} className="text-cobalt underline">{d.title}</a>)}</nav>
      {LEGAL_DOCUMENTS.filter(d => d.id !== 'privacy').map(d => <section id={d.id} key={d.id} className="scroll-mt-28 space-y-4 border-t border-border pt-6">
        <h2 className="text-[1.375rem] font-semibold leading-tight">{d.title}</h2>
        <a href={d.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-haze">Open {d.title} PDF</a>
        <details><summary className="cursor-pointer py-2 font-semibold text-cobalt">Read {d.title}</summary><div className="mt-4 space-y-6">{d.pages.map((text,i) => <LegalText key={i} text={text} />)}</div></details>
      </section>)}
    </article>
  </div>;
}
