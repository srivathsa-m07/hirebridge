import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { Eye, EyeOff } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { loginSchema } from '@/validators/formValidators';
import { toast } from 'sonner';
import { getApiPayload } from '@/utils/apiPayload';
import { isRecruiterRole, recruiterDashboardPath } from '@/utils/roles';

export default function Login() {
  const navigate = useNavigate();
  const setUser  = useStore((s) => s.setUser);
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.errors[0]?.message || 'Invalid login details');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.login(parsed.data);
      const data = getApiPayload<{
        token: string;
        _id: string;
        name: string;
        email: string;
        role: string;
      }>(res);
      localStorage.setItem('token', data.token);
      setUser({ id: data._id, name: data.name, email: data.email, role: data.role });
      navigate(isRecruiterRole(data.role) ? '/recruiter/dashboard' : recruiterDashboardPath(data.role));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div className="hidden lg:flex w-80 flex-col justify-between p-8 border-r border-border bg-card">
        <div>
          <div className="flex items-center gap-2 mb-10">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-xs">HB</span>
            </div>
            <span className="font-semibold text-foreground">HireBridge</span>
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Applicant Tracking System</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Streamline your hiring pipeline with AI-powered ATS scoring, automated candidate ranking, and structured interview rounds.
          </p>
        </div>
        <div className="space-y-3">
          {['Resume parsing & ATS scoring', 'Eligibility-based job matching', 'Multi-round pipeline management', 'Automated candidate filtering'].map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-xs">HB</span>
            </div>
            <span className="font-semibold text-foreground">HireBridge</span>
          </div>

          <h1 className="text-xl font-semibold text-foreground mb-1">Sign in</h1>
          <p className="text-sm text-muted-foreground mb-6">Enter your credentials to access your account</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-dark"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-dark pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary hover:underline font-medium">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
