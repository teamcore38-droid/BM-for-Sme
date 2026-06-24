import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/authSlice';

const nav = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/inventory', label: 'Inventory', icon: '▣' },
  { to: '/suppliers', label: 'Suppliers', icon: '⛟' },
  { to: '/customers', label: 'Customers', icon: '☺' },
  { to: '/transactions', label: 'Import / Export', icon: '✈' },
  { to: '/reports', label: 'Reports', icon: '◑' },
  { to: '/users', label: 'Users', icon: '⚙', roles: ['ADMIN'] },
];

export default function Layout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const items = nav.filter((n) => !n.roles || n.roles.includes(user?.role));

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-60 bg-gray-900 text-gray-300 flex flex-col shrink-0">
        <div className="px-5 py-4 border-b border-gray-800">
          <h1 className="text-white font-bold text-lg leading-tight">BMS</h1>
          <p className="text-xs text-gray-500">Import-Export System</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {items.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  isActive ? 'bg-brand-500 text-white' : 'hover:bg-gray-800'
                }`
              }
            >
              <span className="w-5 text-center">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-gray-800 text-xs text-gray-500">
          v1.0 · Academic project
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
          <div className="text-sm text-gray-500">Business Management &amp; Import-Export</div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-400">{user?.role}</p>
            </div>
            <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700 font-medium">
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
