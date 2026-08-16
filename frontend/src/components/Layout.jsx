import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Anchor,
  BarChart3,
  Boxes,
  Building2,
  FileText,
  Globe2,
  LayoutDashboard,
  LogOut,
  Plane,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { logout } from '../features/authSlice';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/inventory', label: 'Commodity Inventory', icon: Boxes },
  { to: '/suppliers', label: 'Suppliers & Estates', icon: Building2 },
  { to: '/customers', label: 'Customers & Buyers', icon: Users },
  { to: '/transactions', label: 'Trade Desk & CUSDEC', icon: Anchor },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/users', label: 'User Administration', icon: ShieldCheck, roles: ['ADMIN'] },
];

const titles = {
  '/dashboard': 'Sri Lankan SME Executive Dashboard',
  '/inventory': 'Commodity Inventory & Stock Control',
  '/suppliers': 'Supplier & Estate Operations',
  '/customers': 'Customer Sales & Global Invoicing',
  '/transactions': 'Cross-Border Trade Desk & CUSDEC Documents',
  '/reports': 'Trade Volume & Financial Analytics',
  '/users': 'User Access & Security Administration',
};

export default function Layout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((s) => s.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const items = nav.filter((n) => !n.roles || n.roles.includes(user?.role));
  const currentTitle = titles[location.pathname] || 'Sri Lanka Business Management';

  return (
    <div className="flex min-h-screen bg-ink-50">
      <aside className="hidden w-64 shrink-0 border-r border-ink-200 bg-ink-900 text-ink-200 lg:flex lg:flex-col">
        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold shadow-md">
              <Anchor className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-white">BM for SME</h1>
              <p className="text-xs text-emerald-400 font-medium">Sri Lanka Trade Suite</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((n) => {
            const Icon = n.icon;
            return (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 text-emerald-500" />
                {n.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-lg bg-white/5 p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Signed in</p>
              <span className="inline-flex items-center rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                LKCMB
              </span>
            </div>
            <p className="mt-1 truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="text-xs text-ink-400">{user?.role}</p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-ink-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Sri Lanka Trade Operations</p>
                <span className="text-xs text-ink-400">•</span>
                <span className="text-xs text-ink-500">Colombo Port (LKCMB) / Hambantota (LKHRI)</span>
              </div>
              <h2 className="truncate text-lg font-semibold text-ink-900">{currentTitle}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-md border border-ink-200 bg-white px-3 py-2 text-sm font-medium text-ink-700 transition hover:bg-ink-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {items.map((n) => {
              const Icon = n.icon;
              return (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
                      isActive ? 'bg-emerald-600 text-white' : 'bg-ink-100 text-ink-700'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {n.label}
                </NavLink>
              );
            })}
          </nav>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
