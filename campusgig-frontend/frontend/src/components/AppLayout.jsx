import { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutGrid, KanbanSquare, MessageSquare, User, LogOut, Briefcase, Menu, X, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as messagesApi from '../api/messages';
import NotificationBell from './NotificationBell';

const navItems = [
  { to: '/feed', label: 'Home', icon: Home },
  { to: '/gigs', label: 'Browse Gigs', icon: LayoutGrid },
  { to: '/board', label: 'My Board', icon: KanbanSquare },
  { to: '/messages', label: 'Messages', icon: MessageSquare, badgeKey: 'messages' },
  { to: '/profile', label: 'Profile', icon: User },
];

const UNREAD_POLL_MS = 15000;

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);

  // Close the mobile drawer automatically whenever the route changes
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  const fetchUnread = useCallback(async () => {
    try {
      const res = await messagesApi.getUnreadCount();
      setUnreadMessages(res.data.count);
    } catch {
      // non-critical
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchUnread();
    const interval = setInterval(fetchUnread, UNREAD_POLL_MS);
    return () => clearInterval(interval);
  }, [user, fetchUnread, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = (
    <>
      <div className="px-6 py-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Briefcase size={22} className="text-campus-blue" />
          <span className="font-display text-xl font-semibold text-campus-blue">CampusGig</span>
        </div>
        <button
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1 text-ink-soft hover:text-ink"
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map(({ to, label, icon: Icon, badgeKey }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-action-blue/10 text-action-blue'
                  : 'text-ink-soft hover:bg-slate-50 hover:text-ink'
              }`
            }
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            {badgeKey === 'messages' && unreadMessages > 0 && (
              <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-semibold text-white bg-status-rejected rounded-full">
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4 pt-3 border-t border-border-soft">
        <div className="px-3 py-2 mb-1">
          <p className="text-sm font-medium text-ink truncate">{user?.name}</p>
          <p className="text-xs text-ink-soft capitalize">{user?.role}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-ink-soft hover:bg-slate-50 hover:text-status-rejected transition-colors cursor-pointer"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-paper">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-surface border-r border-border-soft flex-col">
        {SidebarContent}
      </aside>

      {/* Mobile drawer + backdrop */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-64 bg-surface border-r border-border-soft flex flex-col z-50">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 bg-surface border-b border-border-soft flex items-center justify-between px-4 lg:px-6">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden p-2 -ml-2 text-ink-soft hover:text-ink"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2 lg:hidden">
            <Briefcase size={18} className="text-campus-blue" />
            <span className="font-display text-base font-semibold text-campus-blue">CampusGig</span>
          </div>
          <NotificationBell />
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
