import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, GitBranch, Search, FileText, LogOut, ChevronRight, Zap, Calendar } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { isRecruiterRole } from '@/utils/roles';

const recruiterNav = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/recruiter/dashboard' },
  { label: 'Post Job',  icon: Briefcase,        path: '/recruiter/post-job'  },
  { label: 'Pipeline',  icon: GitBranch,        path: '/recruiter/pipeline'  },
  { label: 'Interviews', icon: Calendar,       path: '/recruiter/interviews' },
];
const studentNav = [
  { label: 'Dashboard',       icon: LayoutDashboard, path: '/student/dashboard'    },
  { label: 'Find Jobs',       icon: Search,          path: '/student/jobs'         },
  { label: 'My Applications', icon: FileText,        path: '/student/applications' },
  { label: 'Interviews',      icon: Calendar,        path: '/student/interviews'   },
];

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const user      = useStore((s) => s.user);
  const setUser   = useStore((s) => s.setUser);

  const isRecruiter = isRecruiterRole(user?.role);
  const navItems    = isRecruiter ? recruiterNav : studentNav;

  const go = (path: string) => {
    navigate(path);
    onNavigate?.();
  };

  return (
    <aside
      className="w-56 min-h-full flex flex-col flex-shrink-0"
      style={{ background: 'hsl(var(--sidebar-background))', borderRight: '1px solid hsl(var(--sidebar-border))' }}
    >
      {/* Logo */}
      <div className="px-4 py-4 flex items-center gap-3" style={{ borderBottom: '1px solid hsl(var(--sidebar-border))' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
             style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))' }}>
          <Zap className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none tracking-tight">HireBridge</p>
          <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--sidebar-foreground))' }}>ATS Platform</p>
        </div>
      </div>

      {/* Role pill */}
      <div className="px-4 pt-4 pb-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: 'hsl(var(--primary) / 0.15)', color: 'hsl(var(--sidebar-primary))' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {isRecruiter ? 'Recruiter' : 'Student'}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 flex flex-col gap-0.5">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-widest"
           style={{ color: 'hsl(var(--sidebar-foreground) / 0.4)' }}>
          Menu
        </p>
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => go(item.path)}
              className={active ? 'nav-item-active' : 'nav-item'}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left text-sm">{item.label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
            </button>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="px-2 pb-3 pt-3" style={{ borderTop: '1px solid hsl(var(--sidebar-border))' }}>
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg mb-1"
             style={{ background: 'hsl(var(--sidebar-accent))' }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-white"
               style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))' }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate leading-none">{user?.name || '—'}</p>
            <p className="text-xs truncate mt-0.5" style={{ color: 'hsl(var(--sidebar-foreground))' }}>{user?.email || ''}</p>
          </div>
        </div>
        <button
          onClick={() => { localStorage.removeItem('token'); setUser(null); navigate('/login'); }}
          className="nav-item text-xs w-full"
          style={{ color: 'hsl(0 72% 60%)' }}
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
