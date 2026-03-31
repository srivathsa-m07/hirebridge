import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const setUser = useStore((s) => s.setUser);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState<'student' | 'recruiter'>('student');

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setUser({ id: '1', name: name || 'New User', email: email || 'user@hirebridge.io', role });
    navigate(role === 'recruiter' ? '/recruiter/dashboard' : '/student/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden px-4">
      <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

      <div className="glass-card w-full max-w-md p-8 relative z-10">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">HB</span>
          </div>
          <span className="font-display font-bold text-xl text-foreground">HireBridge</span>
        </div>

        <h2 className="font-display font-bold text-2xl text-foreground text-center mb-2">Deploy Profile</h2>
        <p className="text-sm text-muted-foreground text-center mb-6">Create your HireBridge identity</p>

        <div className="flex gap-2 mb-6">
          {(['student', 'recruiter'] as const).map((r) => (
            <button key={r} onClick={() => setRole(r)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                role === r ? 'gradient-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)}
              className="input-dark w-full pl-10" />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)}
              className="input-dark w-full pl-10" />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type={showPw ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="input-dark w-full pl-10 pr-10" />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button type="submit" className="btn-primary w-full mt-2">Create Account</button>
        </form>

        <p className="text-sm text-muted-foreground text-center mt-6">
          Already deployed? <Link to="/login" className="text-primary hover:underline font-medium">Access Terminal</Link>
        </p>
      </div>
    </div>
  );
}
