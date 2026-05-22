import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Eye, EyeOff } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { signupSchema } from '@/validators/formValidators';
import { toast } from 'sonner';
import { getApiPayload } from '@/utils/apiPayload';

export default function Signup() {
  const navigate = useNavigate();
  const setUser  = useStore((s) => s.setUser);
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [role, setRole]         = useState<'student' | 'recruiter'>('student');
  const [loading, setLoading]   = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = signupSchema.safeParse({ name, email, password, role });
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message || 'Invalid signup details');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.signup(parsed.data);
      const data = getApiPayload<{
        token: string;
        _id: string;
        name: string;
        email: string;
        role: 'student' | 'recruiter';
      }>(res);
      localStorage.setItem('token', data.token);
      setUser({ id: data._id, name: data.name, email: data.email, role: data.role });
      navigate(data.role === 'recruiter' ? '/recruiter/dashboard' : '/student/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-xs">HB</span>
          </div>
          <span className="font-semibold text-foreground">HireBridge</span>
        </div>

        <h1 className="text-xl font-semibold text-foreground mb-1">Create account</h1>
        <p className="text-sm text-muted-foreground mb-6">Fill in your details to get started</p>

        {/* Role selector */}
        <div className="flex gap-2 mb-5 p-1 bg-secondary rounded border border-border">
          {(['student', 'recruiter'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 py-1.5 rounded text-sm font-medium transition-colors ${
                role === r
                  ? 'bg-card text-foreground shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Full name</label>
            <input type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)}
              className="input-dark" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Email address</label>
            <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
              className="input-dark" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={password}
                onChange={(e) => setPassword(e.target.value)} className="input-dark pr-10" required />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-muted-foreground text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
