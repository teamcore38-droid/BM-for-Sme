import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Anchor, ArrowRight, Boxes, Eye, EyeOff, FileCheck2, LockKeyhole, ShieldCheck, UserCheck } from 'lucide-react';
import { login } from '../features/authSlice';
import { Button, Input } from '../components/ui';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, status, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => { if (token) navigate('/dashboard'); }, [token, navigate]);

  const submit = (e) => {
    e.preventDefault();
    dispatch(login(form));
  };

  const quickFill = (email) => {
    setForm({ email, password: 'password123' });
    dispatch(login({ email, password: 'password123' }));
  };

  return (
    <div className="min-h-screen bg-ink-50">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-slate-950 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between border-r border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold shadow-md">
                <Anchor className="h-6 w-6" />
              </div>
              <div>
                <p className="text-lg font-bold text-white">BM for SME</p>
                <p className="text-xs text-emerald-400 font-medium">Sri Lanka Trade & Operations Suite</p>
              </div>
            </div>

            <div className="mt-20 max-w-xl">
              <span className="inline-flex items-center rounded-full bg-emerald-900/50 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                Ceylon Commodities & Trade Operations
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Unified Business Management for Sri Lankan Export & Import Enterprises.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Streamline Ceylon tea, cinnamon, spice, and coconut inventories with automated Sri Lanka Customs CUSDEC declarations, Colombo Port (LKCMB) logistics, and buyer order tracking.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <LoginMetric icon={Boxes} label="Commodities" value="Ceylon Catalog" />
            <LoginMetric icon={FileCheck2} label="Customs Docs" value="ASYCUDA CUSDEC" />
            <LoginMetric icon={ShieldCheck} label="Security" value="JWT & RBAC" />
          </div>
        </section>

        <main className="flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-md">
            <div className="mb-6 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold">
                  <Anchor className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-ink-900">BM for SME</p>
                  <p className="text-xs text-emerald-700">Sri Lanka Trade Suite</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-ink-200 bg-white p-8 shadow-xl shadow-ink-200/50">
              <div className="mb-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <LockKeyhole className="h-5 w-5" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-ink-900">Sign in to Console</h1>
                <p className="mt-1 text-xs text-ink-500">Enter your credentials or click a demo profile below.</p>
              </div>

              <form onSubmit={submit} className="space-y-4">
                <Input
                  label="Work Email Address"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="admin@bms.com"
                  autoComplete="email"
                  required
                />
                <div className="block">
                  <span className="mb-1 block text-sm font-medium text-ink-700">Password</span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      required
                      className="w-full rounded-md border border-ink-200 bg-white px-3 py-2 pr-10 text-sm text-ink-900 outline-none transition placeholder:text-ink-500 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-ink-100 disabled:text-ink-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 focus:outline-none"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                {error && <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{error}</p>}
                <Button type="submit" className="w-full" disabled={status === 'loading'} icon={ArrowRight}>
                  {status === 'loading' ? 'Authenticating...' : 'Sign in to Trade Hub'}
                </Button>
              </form>

              {/* Quick Demo Logins & Credentials List */}
              <div className="mt-6 border-t border-ink-100 pt-5">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                    Available Login Profiles
                  </p>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    Password: password123
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => quickFill('admin@bms.com')}
                    className="rounded-lg border border-purple-200 bg-purple-50/60 p-2 text-left transition hover:bg-purple-100/70"
                  >
                    <p className="text-xs font-bold text-purple-900">Admin</p>
                    <p className="text-[10px] text-purple-700 truncate font-mono">admin@bms.com</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickFill('manager@bms.com')}
                    className="rounded-lg border border-blue-200 bg-blue-50/60 p-2 text-left transition hover:bg-blue-100/70"
                  >
                    <p className="text-xs font-bold text-blue-900">Manager</p>
                    <p className="text-[10px] text-blue-700 truncate font-mono">manager@bms.com</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickFill('staff@bms.com')}
                    className="rounded-lg border border-ink-200 bg-ink-50 p-2 text-left transition hover:bg-ink-100"
                  >
                    <p className="text-xs font-bold text-ink-900">Staff</p>
                    <p className="text-[10px] text-ink-600 truncate font-mono">staff@bms.com</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function LoginMetric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
      <Icon className="h-5 w-5 text-emerald-400" />
      <p className="mt-4 text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
