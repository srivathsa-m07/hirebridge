import { useEffect, useRef, useState } from 'react';
import { Bell, Sun, Moon, Settings, LogOut, User, X, Check, ChevronDown, Menu } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { toast } from 'sonner';
import { useNotifications } from '@/hooks/useNotifications';
import { notificationService } from '@/services/notification.service';

interface NavbarProps {
  title?: string;
  subtitle?: string;
  onMenuClick?: () => void;
}

export function Navbar({ title, subtitle, onMenuClick }: NavbarProps) {
  const navigate  = useNavigate();
  const user      = useStore((s) => s.user);
  const setUser   = useStore((s) => s.setUser);
  const [notifCategory, setNotifCategory] = useState<string>('');
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const { items: notifs, unread, markAllRead: markAllReadApi, refresh: refreshNotifs } = useNotifications(
    Boolean(token && user),
    notifCategory || undefined
  );

  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  useEffect(() => {
    dark ? document.documentElement.classList.add('dark') : document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const [showNotifs, setShowNotifs] = useState(false);
  const notifsRef = useRef<HTMLDivElement>(null);

  // Settings modal
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'profile' | 'password'>('profile');
  const [newName, setNewName]         = useState(user?.name || '');
  const [oldPw, setOldPw]             = useState('');
  const [newPw, setNewPw]             = useState('');
  const [saving, setSaving]           = useState(false);

  // Profile dropdown
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifsRef.current && !notifsRef.current.contains(e.target as Node)) setShowNotifs(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => { markAllReadApi(); };
  const markOneRead = async (id: string) => {
    await notificationService.markRead(id);
    refreshNotifs();
  };

  const handleSaveProfile = async () => {
    if (!newName.trim()) { toast.error('Name cannot be empty'); return; }
    setSaving(true);
    try {
      // Optimistic update — no dedicated endpoint needed, update store
      setUser({ ...user!, name: newName.trim() });
      toast.success('Profile updated');
      setShowSettings(false);
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (!oldPw || !newPw) { toast.error('Fill in both fields'); return; }
    if (newPw.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSaving(true);
    try {
      await authService.changePassword(oldPw, newPw);
      toast.success('Password changed');
      setOldPw(''); setNewPw('');
      setShowSettings(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setSaving(false); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  return (
    <>
      <header className="h-12 border-b border-border bg-card flex items-center justify-between px-5 flex-shrink-0 relative z-30">
        {/* Left: title */}
        <div className="flex items-center gap-2 min-w-0">
          {onMenuClick && (
            <button type="button" onClick={onMenuClick} className="btn-ghost p-1.5 md:hidden" aria-label="Open menu">
              <Menu className="w-4 h-4" />
            </button>
          )}
          {title && <h1 className="text-sm font-semibold text-foreground truncate">{title}</h1>}
          {subtitle && (
            <>
              <span className="text-muted-foreground text-sm">/</span>
              <span className="text-xs text-muted-foreground truncate">{subtitle}</span>
            </>
          )}
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1">
          {/* Theme toggle */}
          <button onClick={() => setDark((d) => !d)} className="btn-ghost p-1.5" title={dark ? 'Light mode' : 'Dark mode'}>
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifsRef}>
            <button onClick={() => { setShowNotifs((v) => !v); setShowProfile(false); }} className="btn-ghost p-1.5 relative" title="Notifications">
              <Bell className="w-4 h-4" />
              {unread > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-destructive text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {unread}
                </span>
              )}
            </button>
            {showNotifs && (
              <div className="absolute right-0 top-full mt-1 w-72 glass-card shadow-lg z-50 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-border gap-2">
                  <span className="text-xs font-semibold text-foreground">Notifications</span>
                  <select
                    className="input-dark text-[10px] py-0.5 max-w-[100px]"
                    value={notifCategory}
                    onChange={(e) => setNotifCategory(e.target.value)}
                  >
                    <option value="">All</option>
                    <option value="pipeline">Pipeline</option>
                    <option value="application">Applications</option>
                    <option value="interview">Interviews</option>
                    <option value="collaboration">Team</option>
                  </select>
                  <button onClick={markAllRead} className="text-xs text-primary hover:underline flex-shrink-0">Mark all read</button>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifs.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">No notifications</p>
                  ) : notifs.map((n) => (
                    <div key={n.id} className={`flex items-start gap-2.5 px-3 py-2.5 border-b border-border last:border-0 hover:bg-secondary/50 transition-colors ${!n.read ? 'bg-primary/5' : ''}`}>
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${n.read ? 'bg-muted' : 'bg-primary'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground flex items-center gap-1">
                          {n.title}
                          {n.priority === 'high' && <span className="text-[9px] text-destructive font-bold">!</span>}
                        </p>
                        <p className="text-xs text-muted-foreground leading-snug mt-0.5">{n.message}</p>
                      </div>
                      {!n.read && (
                        <button onClick={() => markOneRead(n.id)} className="text-muted-foreground hover:text-foreground flex-shrink-0">
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Settings */}
          <button onClick={() => { setShowSettings(true); setShowProfile(false); setShowNotifs(false); }} className="btn-ghost p-1.5" title="Settings">
            <Settings className="w-4 h-4" />
          </button>

          {/* Profile dropdown */}
          <div className="relative ml-1" ref={profileRef}>
            <button
              onClick={() => { setShowProfile((v) => !v); setShowNotifs(false); }}
              className="flex items-center gap-1.5 hover:bg-secondary rounded px-1.5 py-1 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-xs font-semibold text-white flex-shrink-0">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>
            {showProfile && (
              <div className="absolute right-0 top-full mt-1 w-48 glass-card shadow-lg z-50 overflow-hidden">
                <div className="px-3 py-2.5 border-b border-border">
                  <p className="text-xs font-semibold text-foreground truncate">{user?.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
                <div className="py-1">
                  <button onClick={() => { setShowSettings(true); setShowProfile(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-foreground hover:bg-secondary transition-colors">
                    <User className="w-3.5 h-3.5" /> View Profile
                  </button>
                  <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-destructive hover:bg-secondary transition-colors">
                    <LogOut className="w-3.5 h-3.5" /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) setShowSettings(false); }}>
          <div className="glass-card w-full max-w-md mx-4 shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Settings</h2>
              <button onClick={() => setShowSettings(false)} className="btn-ghost p-1"><X className="w-4 h-4" /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border">
              {(['profile', 'password'] as const).map((tab) => (
                <button key={tab} onClick={() => setSettingsTab(tab)}
                  className={`flex-1 py-2.5 text-xs font-medium transition-colors ${settingsTab === tab ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="px-5 py-5">
              {settingsTab === 'profile' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1.5">Full Name</label>
                    <input className="input-dark" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Your name" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1.5">Email</label>
                    <input className="input-dark opacity-60 cursor-not-allowed" value={user?.email || ''} disabled />
                    <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1.5">Role</label>
                    <input className="input-dark opacity-60 cursor-not-allowed" value={user?.role || ''} disabled />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={handleSaveProfile} disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : 'Save Changes'}</button>
                    <button onClick={() => setShowSettings(false)} className="btn-secondary">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1.5">Current Password</label>
                    <input type="password" className="input-dark" value={oldPw} onChange={(e) => setOldPw(e.target.value)} placeholder="••••••••" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1.5">New Password</label>
                    <input type="password" className="input-dark" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="••••••••" />
                    <p className="text-xs text-muted-foreground mt-1">Minimum 6 characters</p>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={handleChangePassword} disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : 'Change Password'}</button>
                    <button onClick={() => setShowSettings(false)} className="btn-secondary">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
