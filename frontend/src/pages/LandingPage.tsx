import { Activity, ArrowRight, Database, ShieldCheck, Workflow } from 'lucide-react';
import { Link } from 'react-router-dom';

const rebuildStages = [
  {
    icon: ShieldCheck,
    title: 'Organisation access',
    detail: 'Accounts and records are scoped to an organisation workspace.',
    status: 'Implemented first slice',
  },
  {
    icon: Database,
    title: 'Transaction records',
    detail: 'Events require an explicit currency and source reference for safe retries.',
    status: 'Implemented first slice',
  },
  {
    icon: Workflow,
    title: 'Review and detection',
    detail: 'Investigation workflow and governed risk scoring are still being rebuilt.',
    status: 'In progress',
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
        <Link to="/" className="flex items-center gap-3 font-bold tracking-wide" aria-label="Fiscal Malawi home">
          <span className="rounded-xl bg-indigo-500/15 p-2 text-indigo-300"><Activity size={22} /></span>
          <span>FISCAL MALAWI</span>
        </Link>
        <Link to="/login" className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-semibold hover:border-indigo-400">
          Sign in
        </Link>
      </nav>

      <section className="mx-auto max-w-6xl px-6 pb-16 pt-20 md:pb-24 md:pt-28">
        <div className="max-w-3xl">
          <p className="mb-5 inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-amber-200">
            Rebuild in progress
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Transaction monitoring built around accountable review.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Fiscal Malawi is being rebuilt as an organisation-scoped workspace for receiving transaction events, reviewing alerts, and keeping an auditable record of decisions. An anomaly signal is not a finding of fraud.
          </p>
          <Link to="/login" className="mt-9 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 font-semibold text-white hover:bg-indigo-400">
            Open workspace <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-24 md:grid-cols-3" aria-label="Rebuild progress">
        {rebuildStages.map(({ icon: Icon, title, detail, status }) => (
          <article key={title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <Icon className="mb-5 text-indigo-300" size={24} />
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-3 min-h-16 text-sm leading-6 text-slate-300">{detail}</p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">{status}</p>
          </article>
        ))}
      </section>

      <footer className="border-t border-slate-800 px-6 py-6 text-center text-sm text-slate-500">
        Development system. Do not submit production customer or bank data.
      </footer>
    </main>
  );
}
