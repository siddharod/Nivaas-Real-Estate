import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookmarkCheck,
  Building2,
  ChevronDown,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PlusCircle,
  Shield,
  Sparkles,
  Sun,
  TrendingUp,
  User as UserIcon,
  X,
} from 'lucide-react';
import { notificationApi } from '../../api/marketplaceApi';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';

const aiHubEnabled = import.meta.env.VITE_ENABLE_AI_HUB === 'true';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { socket } = useSocket();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadNotifications(0);
      return;
    }
    notificationApi
      .list(1, 5)
      .then((res) => setUnreadNotifications(res.unreadCount))
      .catch(() => undefined);
  }, [isAuthenticated, location.pathname]);

  useEffect(() => {
    if (!socket) return;
    const onNew = () => setUnreadNotifications((c) => c + 1);
    socket.on('notification:new', onNew);
    return () => {
      socket.off('notification:new', onNew);
    };
  }, [socket]);

  const handleLogout = async () => {
    try {
      await logout();
      setMenuOpen(false);
      setMobileOpen(false);
      showToast('You have been signed out.', 'info');
      navigate('/');
    } catch {
      showToast('Unable to sign out right now.', 'error');
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-terracotta' : 'text-ink/80 hover:text-ink'
    }`;

  const currentPurpose = new URLSearchParams(location.search).get('purpose');
  const isExplore = location.pathname === '/explore';

  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-forest text-white">
            <Building2 className="h-5 w-5" />
          </span>
          <div className="leading-none">
            <span className="font-serif text-xl font-semibold tracking-wide text-ink">
              NIVAAS
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.18em] text-muted sm:block">
              Find a place. Find your space.
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          <Link
            to="/explore"
            className={`text-sm font-medium transition-colors ${
              isExplore && !currentPurpose
                ? 'text-terracotta'
                : 'text-ink/80 hover:text-ink'
            }`}
          >
            Explore
          </Link>
          <Link
            to="/explore?purpose=sale"
            className={`text-sm font-medium transition-colors ${
              isExplore && currentPurpose === 'sale'
                ? 'text-terracotta'
                : 'text-ink/80 hover:text-ink'
            }`}
          >
            Buy
          </Link>
          <Link
            to="/explore?purpose=rent"
            className={`text-sm font-medium transition-colors ${
              isExplore && currentPurpose === 'rent'
                ? 'text-terracotta'
                : 'text-ink/80 hover:text-ink'
            }`}
          >
            Rent
          </Link>
          <NavLink to="/price-intelligence" className={navLinkClass}>
            Price Insights
          </NavLink>
          <NavLink to="/compare" className={navLinkClass}>
            Compare
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
          {aiHubEnabled && (
            <NavLink
              to="/ai-hub"
              className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/30 bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Hub
            </NavLink>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="rounded-lg border border-sand bg-canvas p-2 text-ink transition-colors hover:bg-subtle"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          {isAuthenticated && user ? (
            <>
              <Link
                to="/messages"
                aria-label="Messages"
                className="hidden rounded-lg border border-sand bg-canvas p-2 text-ink transition-colors hover:bg-subtle sm:inline-flex"
              >
                <MessageSquare className="h-4 w-4" />
              </Link>

              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative rounded-lg border border-sand bg-canvas p-2 text-ink transition-colors hover:bg-subtle"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </Link>

              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-lg border border-sand bg-canvas px-3 py-1.5 text-sm font-medium text-ink hover:bg-subtle"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-terracotta text-xs font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" />
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 mt-2 w-60 rounded-xl border border-sand bg-surface p-1.5 shadow-elevated"
                  >
                    <div className="border-b border-sand px-3 py-2">
                      <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                      <p className="truncate text-xs capitalize text-muted">
                        {user.role} &bull; {user.email}
                      </p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                    >
                      <UserIcon className="h-4 w-4 text-muted" />
                      Dashboard
                    </Link>
                    <Link
                      to="/messages"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                    >
                      <MessageSquare className="h-4 w-4 text-muted" />
                      Messages
                    </Link>
                    <Link
                      to="/saved-searches"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                    >
                      <BookmarkCheck className="h-4 w-4 text-muted" />
                      Saved Searches
                    </Link>
                    {(user.role === 'seller' || user.role === 'agent' || user.role === 'admin') && (
                      <>
                        <Link
                          to="/my-listings"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                        >
                          <Building2 className="h-4 w-4 text-muted" />
                          My Listings &amp; Verification
                        </Link>
                        <Link
                          to="/properties/create"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                        >
                          <PlusCircle className="h-4 w-4 text-muted" />
                          List a Property
                        </Link>
                      </>
                    )}
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                    >
                      <UserIcon className="h-4 w-4 text-muted" />
                      Profile Settings
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-forest hover:bg-subtle"
                      >
                        <Shield className="h-4 w-4" />
                        Admin Console
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-subtle dark:text-red-400"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg border border-sand p-2 text-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-sand bg-surface px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Explore Properties
            </Link>
            <Link to="/explore?purpose=sale" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Buy Homes
            </Link>
            <Link to="/explore?purpose=rent" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Rent Homes
            </Link>
            <Link to="/price-intelligence" onClick={() => setMobileOpen(false)} className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta">
              <TrendingUp className="h-4 w-4" /> Price Intelligence &amp; EMI
            </Link>
            <Link to="/compare" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Compare Properties
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              About Nivaas
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Contact
            </Link>
            <div className="my-1 border-t border-sand" />
            {isAuthenticated && user ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
                  Dashboard ({user.name})
                </Link>
                <Link to="/messages" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
                  Messages
                </Link>
                <Link to="/saved-searches" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
                  Saved Searches
                </Link>
                <Link to="/notifications" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
                  Notifications ({unreadNotifications})
                </Link>
                {(user.role === 'seller' || user.role === 'agent' || user.role === 'admin') && (
                  <>
                    <Link to="/my-listings" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
                      My Listings
                    </Link>
                    <Link to="/properties/create" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-terracotta">
                      List a Property
                    </Link>
                  </>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-forest">
                    Admin Console
                  </Link>
                )}
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left text-sm font-medium text-red-600 dark:text-red-400"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="primary" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
