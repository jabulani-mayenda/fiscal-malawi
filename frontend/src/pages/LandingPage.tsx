import { Activity, ArrowRight, BarChart3, CheckCircle2, ChevronDown, Cloud, Code2, Database, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const capabilities = [
  { icon: Code2, title: 'Transaction review', detail: 'Review incoming activity and follow up flagged records.' },
  { icon: Cloud, title: 'Organisation workspace', detail: 'Keep teams, transactions, and decisions in one scoped space.' },
  { icon: ShieldCheck, title: 'Auditable decisions', detail: 'Record case updates and approvals for later review.' },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      <section className="relative isolate bg-[#241c80] text-white">
        <div className="absolute inset-0 -z-10 opacity-[.12]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.16) 1px, transparent 1px)', backgroundSize: '34px 34px', maskImage: 'linear-gradient(to right, black, transparent 75%)' }} />
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <nav className="flex h-20 items-center justify-between">
            <Link to="/" aria-label="Fiscal Malawi home" className="flex items-center gap-2 text-xl font-extrabold tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#38c4df] text-[#211b79]"><Activity size={21} /></span>fiscal<span className="text-[#40c7e2]">malawi</span></Link>
            <div className="hidden items-center gap-8 text-sm font-semibold text-white/85 md:flex"><a href="#home" className="hover:text-white">Home</a><a href="#about" className="hover:text-white">About</a><a href="#services" className="inline-flex items-center gap-1 hover:text-white">Services <ChevronDown size={14} /></a><a href="#access" className="hover:text-white">Access</a></div>
            <div className="flex items-center gap-3"><Link to="/login" className="hidden text-sm font-bold text-white/90 hover:text-white sm:inline">Sign in</Link><Link to="/register" className="rounded-md bg-[#36c4df] px-5 py-3 text-sm font-bold text-[#181654] shadow-lg shadow-black/10 transition hover:bg-[#62d8eb]">Create workspace <ArrowRight className="ml-2 inline" size={15} /></Link></div>
          </nav>

          <div id="home" className="grid min-h-[560px] items-center gap-8 pb-20 pt-8 md:grid-cols-2 md:pb-28">
            <div className="max-w-xl pb-16 pt-8">
              <p className="mb-5 text-[11px] font-bold uppercase tracking-[.25em] text-[#55d5e9]">Financial activity · Malawi</p>
              <h1 className="font-sans text-5xl font-extrabold leading-[1.05] tracking-[-.04em] sm:text-6xl">Clearer review.<br />Stronger records.<br /><span className="text-[#44c8e1]">Better oversight.</span></h1>
              <p className="mt-6 max-w-lg text-base leading-7 text-indigo-100 sm:text-lg">A focused workspace for authorised teams to review transaction activity, follow up alerts, and keep decisions traceable.</p>
              <div className="mt-8 flex flex-wrap gap-3"><Link to="/register" className="rounded-md bg-[#35c5e0] px-7 py-4 text-sm font-bold text-[#181654] transition hover:bg-[#65d8e9]">Register your organisation <ArrowRight className="ml-2 inline" size={16} /></Link><a href="#services" className="rounded-md border border-white/70 px-7 py-4 text-sm font-bold text-white transition hover:bg-white/10">Explore platform</a></div>
              <p id="access" className="mt-6 max-w-lg text-sm leading-6 text-indigo-200"><span className="font-semibold text-white">Starting a workspace?</span> Register your organisation to create its workspace and the first administrator account.</p>
            </div>

            <div className="relative mx-auto w-full max-w-[570px] pb-8 pt-6">
              <div className="absolute left-[14%] top-[10%] h-20 w-[74%] rotate-[-16deg] rounded-full bg-[#655ce0]/80" />
              <div className="absolute right-[5%] top-[23%] h-14 w-14 rounded-full bg-[#47c5de]/70" />
              <div className="absolute bottom-[10%] left-[2%] h-12 w-12 rounded-full bg-[#887de8]/70" />
              <div className="relative mx-auto max-w-[500px] rotate-[1deg] rounded-2xl border border-white/20 bg-[#f8f9ff] p-4 text-slate-800 shadow-[0_35px_80px_rgba(9,7,66,.42)] sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e7e9ff] text-[#39328e]"><BarChart3 size={20} /></span><div><p className="text-sm font-bold">Review overview</p><p className="text-xs text-slate-500">Illustrative workspace preview</p></div></div><span className="rounded-full bg-[#e7f7f8] px-3 py-1.5 text-[10px] font-bold text-[#177a84]">DEMO VIEW</span></div>
                <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Transaction activity</p><div className="mt-4 flex h-16 items-end gap-2">{[34, 53, 42, 73, 54, 88, 65, 96, 70, 82, 58, 76].map((height, index) => <span key={index} className="flex-1 rounded-t bg-[#4a43b5]" style={{ height: `${height}%`, opacity: .42 + index * .045 }} />)}</div><p className="mt-2 text-[10px] text-slate-400">Sample visual · no live data</p></div><div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Review workflow</p><div className="mt-4 space-y-3">{[['Received', 'bg-[#3b82a0]'], ['Under review', 'bg-[#d39c34]'], ['Decision recorded', 'bg-[#4d9a71]']].map(([label, color]) => <div className="flex items-center gap-2" key={label}><span className={`h-2 w-2 rounded-full ${color}`} /><span className="text-[11px] font-medium text-slate-600">{label}</span><span className="ml-auto"><CheckCircle2 size={13} className="text-slate-400" /></span></div>)}</div></div></div>
                <div className="mt-3 rounded-xl bg-white px-4 py-3 shadow-sm"><div className="flex items-center justify-between"><div className="flex items-center gap-2 text-xs font-bold"><Database size={14} className="text-[#423b9b]" /> Organisation records</div><span className="text-[10px] text-slate-400">Scoped access</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-[68%] rounded-full bg-gradient-to-r from-[#342d91] to-[#42c6df]" /></div></div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-white" />
      </section>

      <section id="services" className="relative z-10 mx-auto -mt-8 grid max-w-7xl gap-4 px-6 pb-16 sm:grid-cols-3 lg:px-12">
        {capabilities.map(({ icon: Icon, title, detail }, index) => <article key={title} className={`rounded-xl bg-white px-6 py-7 text-center shadow-[0_18px_55px_rgba(31,34,76,.12)] ${index === 1 ? 'sm:-translate-y-3 sm:py-9' : ''}`}><span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#edf4ff] text-[#342d91]"><Icon size={22} /></span><h2 className="mt-4 text-base font-bold text-slate-800">{title}</h2><p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">{detail}</p><Link to="/login" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#312985] hover:text-[#159ab4]">Learn more <ArrowRight size={13} /></Link></article>)}
      </section>

      <section id="about" className="mx-auto grid max-w-7xl gap-10 px-6 pb-20 pt-8 md:grid-cols-2 md:items-center lg:px-12">
        <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#238aa0]">Built for accountable work</p><h2 className="mt-4 max-w-lg text-3xl font-extrabold leading-tight tracking-tight text-[#25226e] sm:text-4xl">Keep the review process clear from start to finish.</h2><p className="mt-4 max-w-lg text-base leading-7 text-slate-600">Bring activity together, review exceptions with context, and retain an auditable record of decisions. Alerts support staff review; they are not findings of fraud.</p></div>
        <div className="space-y-3">{[['Organisation access', 'Members see records within their workspace.'], ['Human review', 'Rules help prioritise attention; staff make decisions.'], ['Traceable casework', 'Notes and state changes are recorded for follow-up.']].map(([title, detail]) => <div key={title} className="flex items-start gap-4 rounded-lg border border-slate-100 bg-white p-4 shadow-sm"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e9f8fa] text-[#198da0]"><CheckCircle2 size={17} /></span><div><h3 className="text-sm font-bold text-slate-800">{title}</h3><p className="mt-1 text-sm text-slate-500">{detail}</p></div></div>)}</div>
      </section>
      <footer className="border-t border-slate-100 bg-[#fafbfe] px-6 py-6 text-center text-xs text-slate-500">Development system · Do not submit production customer or bank data.</footer>
    </main>
  );
}
