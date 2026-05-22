import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, Shield, GitBranch, BarChart3, Users, CheckCircle, Star, ChevronDown, ChevronUp, FileText, Target, Award, TrendingUp, Github, Linkedin, Mail } from 'lucide-react';

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

// ── Reusable section label ────────────────────────────────────────────────────
function SectionLabel({ children }: { children: string }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">
      <span className="w-4 h-px bg-blue-600 dark:bg-blue-400" />
      {children}
      <span className="w-4 h-px bg-blue-600 dark:bg-blue-400" />
    </p>
  );
}

// ── FAQ item ──────────────────────────────────────────────────────────────────
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
        <span className="text-sm font-semibold text-gray-900 dark:text-white">{q}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />}
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-3 animate-fade-in">
          {a}
        </div>
      )}
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 overflow-x-hidden scroll-smooth">

      {/* ── Sticky Navbar ── */}
      <header className="sticky top-0 z-50 border-b border-gray-200/80 dark:border-gray-800/80"
              style={{ background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">

          {/* Logo */}
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow"
                 style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-[15px] tracking-tight text-gray-900 dark:text-white">HireBridge</span>
          </button>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
            {[['Features','features'],['How it works','how-it-works'],['Benefits','benefits'],['FAQ','faq']].map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)}
                className="relative px-3.5 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors font-medium group">
                {label}
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-px bg-blue-600 group-hover:w-4/5 transition-all duration-200" />
              </button>
            ))}
          </nav>

          {/* CTA */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => navigate('/login')}
              className="hidden sm:inline-flex px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all">
              Sign in
            </button>
            <button onClick={() => navigate('/signup')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all hover:opacity-90 active:scale-[0.97]"
              style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', boxShadow: '0 2px 8px rgba(37,99,235,0.4)' }}>
              Get started <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative pt-24 pb-28 px-6 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.18),_transparent_35%),radial-gradient(circle_at_20%_40%,rgba(124,58,237,0.15),transparent_20%),linear-gradient(180deg,rgba(255,255,255,0.95),rgba(248,250,252,0.92))]" />
        <div className="absolute left-1/2 top-12 -translate-x-1/2 w-[420px] h-[420px] rounded-full border border-white/10 opacity-70 blur-3xl" />
        <div className="absolute right-8 top-24 w-[220px] h-[220px] rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute left-10 top-52 w-[180px] h-[180px] rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-96 bg-[radial-gradient(circle,_rgba(37,99,235,0.12),_transparent_55%)] blur-3xl" />
        <div className="relative max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-200/50 bg-blue-50/80 text-blue-700 text-xs font-semibold mb-7 shadow-sm shadow-blue-200/30">
            <Zap className="w-3 h-3" /> AI-powered recruitment orchestration
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight mb-6">
            Hire smarter,{' '}
            <span className="bg-gradient-to-r from-sky-500 to-violet-500 bg-clip-text text-transparent">
              faster, better
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-10 leading-relaxed">
            Deliver enterprise-grade campus hiring with resume parsing, ATS evaluation, and stage-based pipeline automation — all in one premium platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
            <button onClick={() => navigate('/signup')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-semibold text-white rounded-full transition-all duration-200 hover:shadow-xl active:scale-[0.98]"
              style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', boxShadow: '0 14px 40px rgba(37,99,235,0.28)' }}>
              Start for free <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => navigate('/login')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-semibold text-slate-900 bg-white/95 hover:bg-slate-100 rounded-full transition-all duration-200 border border-slate-200 shadow-sm shadow-slate-200/40">
              Sign in to dashboard
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
            {[
              { icon: FileText,   label: 'ATS Resume Parsing',           sub: 'PDF → skills + CGPA' },
              { icon: GitBranch,  label: 'Multi-Round Pipeline',          sub: 'Custom evaluation stages' },
              { icon: Shield,     label: 'Smart Eligibility Filter',      sub: 'CGPA & skill matching' },
              { icon: BarChart3,  label: 'Recruiter Analytics',           sub: 'Real-time funnel data' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex flex-col items-center gap-2 px-4 py-5 rounded-3xl border border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-950/70 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300 shadow-inner">
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white text-center leading-tight">{label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Platform pillars strip ── */}
      <section className="py-10 px-6 border-y border-gray-100 dark:border-gray-900 bg-gray-50/50 dark:bg-gray-900/30">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-center gap-6 md:gap-12 flex-wrap">
            {[
              'Built for modern campus recruitment',
              'ATS-driven workflow automation',
              'Smart recruitment pipeline management',
              'Structured, transparent hiring',
            ].map((text) => (
              <div key={text} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature showcase ── */}
      <section id="features" className="py-20 px-6 bg-slate-50 dark:bg-slate-950/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <SectionLabel>Enterprise features</SectionLabel>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">Premium tools built for campus recruiting</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
              Manage every step from resume parsing to candidate evaluation with intelligent automation and enterprise-grade controls.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: FileText,   title: 'ATS Resume Parsing',        desc: 'Extract skills, CGPA, and work experience from PDF resumes into rich candidate profiles.', accent: 'from-sky-500 to-violet-500' },
              { icon: Shield,     title: 'Smart Filtering',           desc: 'Match candidates using CGPA thresholds and skill alignment so recruiters review the best fits first.', accent: 'from-emerald-500 to-cyan-500' },
              { icon: GitBranch,  title: 'Recruitment Pipeline',      desc: 'Automate stage progression with scoring, tie-break rules, and recruiter approvals for every round.', accent: 'from-violet-500 to-fuchsia-500' },
              { icon: CheckCircle,title: 'Candidate Evaluation',      desc: 'Capture structured feedback and compare candidates with transparent scorecards and notes.', accent: 'from-amber-500 to-orange-500' },
            ].map((feature) => (
              <div key={feature.title} className="group rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-7 shadow-sm hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 overflow-hidden">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className={`w-14 h-14 rounded-3xl bg-gradient-to-br ${feature.accent} p-4 text-white shadow-lg shadow-slate-300/20 flex items-center justify-center`}>
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <div className="rounded-full bg-slate-100 dark:bg-slate-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-300">
                    Enterprise
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="py-20 px-6 bg-slate-950/5 dark:bg-slate-900/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <SectionLabel>How it works</SectionLabel>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">Workflows designed for modern recruiting teams</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 max-w-2xl mx-auto text-sm leading-relaxed">
              Four clear steps to move candidates from resume upload to final selection with consistent evaluation and full transparency.
            </p>
          </div>
          <div className="relative grid gap-6 md:grid-cols-2">
            <div className="absolute inset-x-0 top-20 left-1/2 hidden h-[calc(100%-6rem)] w-px bg-gradient-to-b from-sky-300/80 via-transparent to-sky-300/0 md:block" />
            {[
              { step: '01', icon: FileText,  title: 'Upload Resume',        desc: 'Students upload a PDF resume and HireBridge extracts skills, education, and work history for instant ATS profiling.' },
              { step: '02', icon: Target,    title: 'ATS Evaluation',       desc: 'AI-driven scoring evaluates candidate fit against job requirements with CGPA, skills, and eligibility criteria.' },
              { step: '03', icon: TrendingUp,title: 'Recruitment Rounds',    desc: 'Configure stages, score rounds, and move candidates through technical, HR, and interview workflows.' },
              { step: '04', icon: Award,     title: 'Final Selection',      desc: 'Review ranked candidates with transparent evaluation data and make the final hire with confidence.' },
            ].map((s, i) => (
              <div key={s.step} className="relative rounded-[1.75rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-violet-500 text-white flex items-center justify-center shadow-lg">
                      <span className="text-sm font-black">{s.step}</span>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Step</p>
                      <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                    </div>
                  </div>
                  <div className="w-11 h-11 rounded-3xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-sky-600">
                    <s.icon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why HireBridge ── */}
      <section id="benefits" className="py-20 px-6 bg-slate-50 dark:bg-slate-950/70">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <SectionLabel>Why HireBridge</SectionLabel>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">Enterprise-grade recruitment, simplified</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 max-w-2xl mx-auto text-sm leading-relaxed">
              A centralized, automated platform that reduces manual work and brings transparency to every hiring decision.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: Users,      title: 'Centralized student management',  desc: 'Keep student profiles, eligibility, and stage progress in one secure workspace for campus and placement teams.' },
              { icon: Zap,        title: 'Reduced manual work',            desc: 'Automated resume parsing, eligibility filtering and pipeline updates remove repetitive tasks from your workflow.' },
              { icon: Shield,     title: 'Transparent recruitment',        desc: 'Track every candidate with clear ATS scores, round feedback, and decision history for audit-ready hiring.' },
              { icon: BarChart3,  title: 'Automated evaluation',           desc: 'Use structured scoring and tie-break rules across rounds so decisions stay consistent and fair.' },
            ].map((item) => (
              <div key={item.title} className="rounded-[1.75rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-7 shadow-sm hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-violet-500 text-white mb-5 shadow-lg">
                  <item.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">{item.title}</h3>
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 px-6 bg-gray-50 dark:bg-gray-900/40">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <SectionLabel>Testimonials</SectionLabel>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">What our users say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { name: 'Priya Sharma',   role: 'HR Manager, TechCorp',      text: 'HireBridge cut our hiring time in half. The ATS scoring is incredibly accurate and the pipeline management is seamless.' },
              { name: 'Rahul Verma',    role: 'Campus Recruiter, Infosys',  text: 'We processed 500+ applications in a single cycle without any manual effort. The filtering engine is a game-changer.' },
              { name: 'Ananya Patel',   role: 'Student, IIT Bombay',        text: 'I could see exactly which jobs I was eligible for and my ATS score improved after uploading my resume. Got placed in 2 weeks!' },
            ].map((t) => (
              <div key={t.name} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="flex gap-0.5 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                       style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-20 px-6 bg-slate-950/5 dark:bg-slate-900/60">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14">
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Frequently asked questions</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 text-sm leading-relaxed">
              Everything recruiters and students need to know about HireBridge’s secure, intelligent workflow.
            </p>
          </div>
          <div className="space-y-4">
            {[
              { q: 'How does ATS scoring work?', a: 'HireBridge parses your PDF resume to extract CGPA and skills. It then calculates a profile score (40% CGPA weight + 60% skills weight) and a job-specific ATS score based on skill match and CGPA against job requirements.' },
              { q: 'What file formats are supported for resume upload?', a: 'Currently only PDF format is supported. This ensures consistent text extraction and parsing accuracy.' },
              { q: 'How does the eligibility filter work?', a: 'Students only see jobs where their CGPA meets the minimum requirement AND they match at least 60% of the required skills. This prevents irrelevant applications.' },
              { q: 'Can recruiters customize hiring rounds?', a: 'Yes. When posting a job, recruiters can define any number of custom rounds (e.g., Aptitude, Technical, HR) with individual max scores. The pipeline is automatically generated.' },
              { q: 'How does the tie-breaking rule work?', a: 'When processing a round, if multiple candidates share the same total score at the cutoff position, all tied candidates are promoted — ensuring fairness.' },
              { q: 'Is my data secure?', a: 'All data is stored securely in MongoDB with JWT-based authentication. Passwords are hashed with bcrypt. No data is shared with third parties.' },
            ].map((item) => <FaqItem key={item.q} {...item} />)}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 bg-gray-50 dark:bg-gray-900/40">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">Ready to transform your hiring?</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">Join hundreds of companies using HireBridge to find the best talent faster and fairer.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/signup')}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-bold text-white rounded-xl transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', boxShadow: '0 8px 24px rgba(37,99,235,0.35)' }}>
              Create free account <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => navigate('/login')}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl transition-colors border border-gray-200 dark:border-gray-700">
              Sign in
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
                  <Zap className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-gray-900 dark:text-white">HireBridge</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">AI-powered ATS platform for modern recruitment teams.</p>
              <div className="flex gap-3 mt-4">
                <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"><Github className="w-4 h-4" /></a>
                <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"><Linkedin className="w-4 h-4" /></a>
                <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"><Mail className="w-4 h-4" /></a>
              </div>
            </div>
            {[
              { title: 'Product',  links: [['Features','features'],['How it works','how-it-works'],['Benefits','benefits'],['FAQ','faq']] },
              { title: 'Platform', links: [['For Students','signup'],['For Recruiters','signup'],['Dashboard','login'],['Pipeline','login']] },
              { title: 'Company',  links: [['About','#'],['Privacy Policy','#'],['Terms of Service','#'],['Contact','#']] },
            ].map(({ title, links }) => (
              <div key={title}>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-900 dark:text-white mb-3">{title}</p>
                <ul className="space-y-2">
                  {links.map(([label, target]) => (
                    <li key={label}>
                      <button
                        onClick={() => target.startsWith('#') ? scrollTo(target.slice(1)) : target === 'signup' || target === 'login' ? navigate(`/${target}`) : scrollTo(target)}
                        className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 dark:border-gray-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-400">© {new Date().getFullYear()} HireBridge. All rights reserved.</p>
            <p className="text-xs text-gray-400">Built with ❤️ for smarter hiring</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
