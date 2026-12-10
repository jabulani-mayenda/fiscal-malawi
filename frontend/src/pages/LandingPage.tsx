import { Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, Bell, Check, ChevronRight, CircleHelp, Clock3, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const transactions = [
  { initials: 'MK', name: 'M. Kachale', reference: 'TXN-24081', amount: 'MWK 248,000', state: 'Review' },
  { initials: 'TN', name: 'T. Nkhoma', reference: 'TXN-24079', amount: 'MWK 84,500', state: 'Cleared' },
  { initials: 'PM', name: 'P. Mbewe', reference: 'TXN-24076', amount: 'MWK 615,000', state: 'Review' },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f3ec] text-[#17251e]">
      <nav className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-6 lg:px-12">
        <Link to="/" className="flex items-center gap-3" aria-label="Fiscal Malawi home">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#184b38] text-[#e4d9aa]"><Activity size={20} /></span>
          <span className="text-sm font-bold tracking-[.16em]">FISCAL <span className="font-medium text-[#718077]">MALAWI</span></span>
        </Link>
        <div className="flex items-center gap-4">
          <a href="#how-it-works" className="hidden text-sm font-medium text-[#66736a] hover:text-[#184b38] sm:block">How it works</a>
          <Link to="/login" className="rounded-full bg-[#184b38] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#23664c]">Team sign in <ArrowRight className="ml-2 inline" size={15} /></Link>
        </div>
      </nav>

      <section className="relative mx-auto grid max-w-[1320px] items-center gap-14 px-6 pb-20 pt-10 lg:grid-cols-[.92fr_1.08fr] lg:px-12 lg:pb-28 lg:pt-16">
        <div className="relative z-10">
          <p className="mb-7 flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#8b7540]"><span className="h-2 w-2 rounded-full bg-[#b68d3c]" /> A clearer view of public finance</p>
          <h1 className="max-w-2xl font-serif text-5xl leading-[1.04] tracking-[-.045em] text-[#18392b] sm:text-6xl lg:text-[4.65rem]">Every transaction deserves a <em className="font-normal text-[#a37d32]">clear account.</em></h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-[#657169]">A practical workspace for authorised teams to review transaction activity, follow up alerts, and keep decisions traceable.</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/login" className="rounded-full bg-[#184b38] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#184b38]/15 transition hover:-translate-y-0.5 hover:bg-[#23664c]">Sign in to your workspace <ArrowRight className="ml-2 inline" size={16} /></Link>
            <a href="#how-it-works" className="px-3 py-3 text-sm font-semibold text-[#50645a]">Explore the workflow <ChevronRight className="ml-1 inline" size={16} /></a>
          </div>
          <div className="mt-9 flex items-start gap-3 border-l-2 border-[#d4c99e] pl-4 text-sm leading-6 text-[#6f786f]"><CircleHelp className="mt-1 shrink-0 text-[#9a8246]" size={17} /><span>Access is provided by your organisation administrator. New accounts are not created from this page.</span></div>
        </div>

        <div className="relative mx-auto w-full max-w-[640px] lg:ml-auto">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#d6dfcc]/70 blur-3xl" />
          <div className="absolute -bottom-14 -left-14 h-56 w-56 rounded-full bg-[#e7dcb6]/70 blur-3xl" />
          <div className="relative rounded-[1.7rem] border border-[#dce1d7] bg-[#fffefa] p-4 shadow-[0_35px_90px_-35px_rgba(22,54,39,.3)] sm:p-6">
            <div className="flex items-center justify-between border-b border-[#edf0e9] pb-5">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf3eb] text-[#32664b]"><ShieldCheck size={19} /></span><div><p className="text-sm font-bold text-[#233a2d]">Review workspace</p><p className="mt-0.5 text-xs text-[#889189]">Lilongwe District · Today</p></div></div>
              <button aria-label="Notifications" className="rounded-full border border-[#e7ebe3] p-2.5 text-[#617266]"><Bell size={17} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3 py-5 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#f4f6ef] p-4"><p className="text-xs font-medium text-[#778378]">Transactions</p><p className="mt-2 text-2xl font-semibold tracking-tight">1,284</p><p className="mt-1 text-xs text-[#698574]">This week</p></div>
              <div className="rounded-2xl bg-[#f4f6ef] p-4"><p className="text-xs font-medium text-[#778378]">In review</p><p className="mt-2 text-2xl font-semibold tracking-tight">18</p><p className="mt-1 text-xs text-[#a37d32]">Needs attention</p></div>
              <div className="col-span-2 rounded-2xl bg-[#edf3eb] p-4 sm:col-span-1"><p className="text-xs font-medium text-[#718174]">Reviewed</p><p className="mt-2 flex items-center gap-2 text-2xl font-semibold tracking-tight">94% <ArrowUpRight size={17} className="text-[#46845c]" /></p><p className="mt-1 text-xs text-[#698574]">Within 24 hours</p></div>
            </div>
            <div className="rounded-2xl border border-[#edf0e9] bg-white">
              <div className="flex items-center justify-between px-4 py-4"><div><h2 className="text-sm font-bold text-[#2b4033]">Recent activity</h2><p className="mt-1 text-xs text-[#919990]">Latest transaction reviews</p></div><span className="rounded-full bg-[#f3f5ef] px-3 py-1.5 text-[11px] font-semibold text-[#627367]">View queue <ArrowRight className="ml-1 inline" size={12} /></span></div>
              {transactions.map((item, index) => <div key={item.reference} className={`flex items-center justify-between gap-3 px-4 py-3.5 ${index < transactions.length - 1 ? 'border-b border-[#f0f1ec]' : ''}`}><div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f2eee1] text-[11px] font-bold text-[#76683c]">{item.initials}</span><div className="min-w-0"><p className="truncate text-xs font-semibold text-[#34473a]">{item.name}</p><p className="mt-1 text-[10px] text-[#969d95]">{item.reference}</p></div></div><div className="text-right"><p className="text-xs font-semibold text-[#34473a]">{item.amount}</p><p className={`mt-1 inline-flex items-center gap-1 text-[10px] font-medium ${item.state === 'Review' ? 'text-[#a47728]' : 'text-[#52815e]'}`}>{item.state === 'Review' ? <Clock3 size={10} /> : <Check size={10} />}{item.state}</p></div></div>)}
            </div>
            <div className="mt-4 flex items-center justify-between px-1 text-[11px] text-[#899289]"><span className="flex items-center gap-1.5"><ArrowDownLeft size={13} /> Activity is reviewed by authorised staff</span><span>MWK</span></div>
          </div>
          <div className="absolute -bottom-7 -left-6 hidden items-center gap-3 rounded-2xl border border-[#e6e8df] bg-white px-4 py-3 shadow-xl sm:flex"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#e8f1e8] text-[#39714f]"><Check size={17} /></span><div><p className="text-xs font-bold text-[#304638]">Decision recorded</p><p className="mt-0.5 text-[10px] text-[#90988f]">Audit trail updated</p></div></div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[#e3e5da] bg-[#eeefe6]">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-6 py-14 sm:grid-cols-3 lg:px-12 lg:py-16">
          {[
            ['01', 'Receive', 'Bring transaction events into one organisation-scoped workspace.'],
            ['02', 'Review', 'Use clear rules and alerts to guide human review.'],
            ['03', 'Record', 'Keep decisions and case activity traceable over time.'],
          ].map(([number, title, detail]) => <article key={number} className="flex gap-4"><span className="font-serif text-2xl italic text-[#a37d32]">{number}</span><div><h2 className="font-serif text-2xl text-[#244333]">{title}</h2><p className="mt-2 max-w-xs text-sm leading-6 text-[#6f786f]">{detail}</p></div></article>)}
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1320px] flex-col gap-3 px-6 py-7 text-xs text-[#879087] sm:flex-row sm:items-center sm:justify-between lg:px-12"><span>© Fiscal Malawi · Accountable review, clearer records.</span><span>Development system. Do not submit production customer or bank data.</span></footer>
    </main>
  );
}
