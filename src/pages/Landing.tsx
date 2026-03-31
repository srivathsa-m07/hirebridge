import { useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Terminal } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_hsl(239_84%_67%_/_0.08),transparent_50%)]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">HB</span>
          </div>
          <span className="font-display font-bold text-xl text-foreground">HireBridge</span>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          {['Protocol', 'Impact', 'Access Terminal', 'Initiate Deployment'].map((item) => (
            <button key={item} className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium">
              {item}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/login')} className="btn-secondary text-sm py-2 px-4">
            Login
          </button>
          <button onClick={() => navigate('/signup')} className="btn-primary text-sm py-2 px-4">
            Get Started
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 pb-20">
        <div className="badge-default mb-6 px-4 py-1.5">
          <Zap className="w-3.5 h-3.5 mr-1.5" /> Next-Gen Talent Acquisition
        </div>
        <h1 className="font-display font-black text-5xl md:text-7xl lg:text-8xl text-foreground leading-tight tracking-tight mb-6">
          ORCHESTRATING<br />
          <span className="gradient-text">CAREER ALPHA</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          Enterprise-grade applicant tracking system engineered for precision recruitment.
          Deploy intelligent pipelines that transform hiring into a competitive advantage.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button onClick={() => navigate('/signup')} className="btn-primary flex items-center gap-2 text-base px-8 py-4">
            Deploy Candidate Profile <ArrowRight className="w-5 h-5" />
          </button>
          <button onClick={() => navigate('/login')} className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
            Corporate Integration <Terminal className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-8 pb-24">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: GitIcon, title: 'Pipeline Engine', desc: 'Drag-and-drop candidate pipeline with real-time status tracking and automated stage transitions.' },
            { icon: Shield, title: 'Alpha Compare', desc: 'Side-by-side candidate comparison with weighted scoring algorithms and skill matrix analysis.' },
            { icon: Zap, title: 'Neural Matching', desc: 'AI-powered candidate-job matching with semantic skill parsing and culture fit prediction.' },
          ].map((f) => (
            <div key={f.title} className="glass-card p-8 group hover:border-primary/30 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <f.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function GitIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="18" r="3" /><circle cx="6" cy="6" r="3" />
      <path d="M6 21V9a9 9 0 0 0 9 9" />
    </svg>
  );
}
