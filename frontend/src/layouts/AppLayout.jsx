import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  FileText,
  Gift,
  Home,
  LayoutDashboard,
  Link2,
  Lock,
  Mail,
  Menu,
  MessageSquareWarning,
  ShieldCheck,
  X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { fetchHealth } from '../services/api';

const NAV_GROUPS = [
  {
    label: 'Command',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Scanners',
    items: [
      { to: '/scan/message', label: 'Message Scanner', icon: MessageSquareWarning },
      { to: '/scan/url', label: 'URL Scanner', icon: Link2 },
      { to: '/scan/email', label: 'Email Scanner', icon: Mail },
      { to: '/scan/offer', label: 'Fake Offer Detector', icon: Gift },
    ],
  },
  {
    label: 'Assessment & Help',
    items: [
      { to: '/report', label: 'Analysis Report', icon: FileText },
      { to: '/safety-center', label: 'Safety Center', icon: ShieldCheck },
    ],
  },
];

const ROUTE_TITLES = {
  '/dashboard': 'Threat Command Dashboard',
  '/scan/message': 'Message Scanner',
  '/scan/url': 'URL Scanner',
  '/scan/email': 'Email Scanner',
  '/scan/offer': 'Fake Offer Detector',
  '/report': 'Analysis Report',
  '/safety-center': 'Safety Center',
};

function SidebarContent({ onCloseDrawer }) {
  return (
    <div className="flex h-full flex-col justify-between px-3.5 py-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1.5">
          <Link to="/" aria-label="Return to Landing Page">
            <Logo />
          </Link>
          <button
            type="button"
            onClick={onCloseDrawer}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-abyss-850 hover:text-white lg:hidden"
            aria-label="Close navigation drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-5" aria-label="Workspace navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1.5">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition whitespace-nowrap ${
                        isActive
                          ? 'bg-electric-500/15 text-white border border-electric-500/40 shadow-cyber'
                          : 'text-slate-300 border border-transparent hover:bg-abyss-850 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive
                              ? 'text-electric-400'
                              : 'text-slate-400 group-hover:text-electric-300'
                          }`}
                        />
                        <span className="truncate">{label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-abyss-700/80">
        <div className="rounded-xl border border-abyss-700 bg-abyss-850/90 p-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-200">Privacy Posture</span>
            <Lock className="h-3.5 w-3.5 text-green-400" />
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Session-only history. No auto-visiting links. No credential collection.
          </p>
        </div>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-abyss-700 bg-abyss-850 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-electric-500/40 hover:text-white"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Back to Landing Page</span>
        </Link>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState({
    reachable: false,
    phase: 2,
    aiConfigured: false,
  });
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    fetchHealth().then((status) => {
      if (active) setBackendStatus(status);
    });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleRefreshHealth = async () => {
    const status = await fetchHealth();
    setBackendStatus(status);
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'SCAMSHIELD Workspace';

  return (
    <div className="min-h-screen bg-cyber-grid lg:flex">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:border-r lg:border-slate-700/40 lg:bg-[#070E1C]/80 lg:backdrop-blur-xl">
        <SidebarContent onCloseDrawer={() => setDrawerOpen(false)} />
      </aside>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation menu"
        >
          <div
            className="fixed inset-0 bg-abyss-950/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] border-r border-abyss-700 bg-abyss-900 shadow-2xl">
            <SidebarContent onCloseDrawer={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-700/40 bg-[#070E1C]/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-abyss-700 bg-abyss-850 text-slate-200 transition hover:border-electric-500/40 lg:hidden"
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  SCAMSHIELD AI Workspace
                </p>
                <h2 className="truncate font-display text-sm font-semibold text-white sm:text-base">
                  {pageTitle}
                </h2>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={handleRefreshHealth}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-abyss-700 bg-abyss-850 px-3 py-1 text-xs text-slate-300 transition hover:border-electric-500/45 hover:text-white"
                title="Live Express backend & Gemini AI status (click to refresh)"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    backendStatus.reachable
                      ? backendStatus.aiConfigured
                        ? 'bg-green-400'
                        : 'bg-amber-400'
                      : 'bg-red-400'
                  }`}
                />
                <span className="hidden sm:inline">
                  {backendStatus.reachable
                    ? backendStatus.aiConfigured
                      ? 'AI Engine Ready'
                      : 'Backend Online (Set API Key)'
                    : 'Backend Offline'}
                </span>
                <span className="sm:hidden">
                  {backendStatus.reachable
                    ? backendStatus.aiConfigured
                      ? 'AI Ready'
                      : 'No API Key'
                    : 'Offline'}
                </span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
