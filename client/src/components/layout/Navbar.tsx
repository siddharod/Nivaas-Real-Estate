import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  Shield,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';

const aiHubEnabled = import.meta.env.VITE_ENABLE_AI_HUB === 'true';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>
          <NavLink to="/explore?purpose=sale" className={navLinkClass}>
            Buy
          </NavLink>
          <NavLink to="/explore?purpose=rent" className={navLinkClass}>
            Rent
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
        <div className="flex items-center gap-2.5">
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
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-lg border border-sand bg-canvas px-3 py-1.5 text-sm font-medium text-ink hover:bg-subtle"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-terracotta text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>

              {menuOpen && (
                <div
                  onMouseLeave={() => setMenuOpen(false)}
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-sand bg-surface p-1.5 shadow-elevated"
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
                  {(user.role === 'seller' || user.role === 'agent' || user.role === 'admin') && (
                    <Link
                      to="/properties/create"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-subtle"
                    >
                      <PlusCircle className="h-4 w-4 text-muted" />
                      List a Property
                    </Link>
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
            className="rounded-lg border border-sand p-2 text-ink md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-sand bg-surface px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="text-sm font-medium">
              Explore Properties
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
