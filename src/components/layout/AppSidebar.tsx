import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Briefcase, GitBranch, Search, FileText, LogOut, User } from 'lucide-react';
import { useStore } from '@/store/useStore';

const recruiterNav = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/recruiter/dashboard' },
  { label: 'Post Job', icon: Briefcase, path: '/recruiter/post-job' },
  { label: 'Pipeline', icon: GitBranch, path: '/recruiter/pipeline' },
];

const studentNav = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/student/dashboard' },
  { label: 'Find Jobs', icon: Search, path: '/student/jobs' },
  { label: 'My Applications', icon: FileText, path: '/student/applications' },
];

export function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useStore((s) => s.user);
  const setUser = useStore((s) => s.setUser);

  const isRecruiter = user?.role === 'recruiter';
  const navItems = isRecruiter ? recruiterNav : studentNav;

  return (
    <aside className="w-64 min-h-screen bg-sidebar flex flex-col border-r border-sidebar-border">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">HB</span>
          </div>
          <span className="font-display font-bold text-lg text-foreground">HireBridge</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 flex flex-col gap-1">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={active ? 'nav-item-active' : 'nav-item'}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Info */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center">
            <User className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => { setUser(null); navigate('/'); }}
          className="nav-item w-full text-destructive hover:text-destructive"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
