import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Boxes, FileCheck2, LockKeyhole, ShieldCheck } from 'lucide-react';
import { login } from '../features/authSlice';
import { Button, Input } from '../components/ui';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, status, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });

  useEffect(() => { if (token) navigate('/dashboard'); }, [token, navigate]);

  const submit = (e) => {
    e.preventDefault();
    dispatch(login(form));
  };

  return (
    <div className="min-h-screen bg-ink-50">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-ink-900 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-brand-700">
                <FileCheck2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-lg font-semibold">BM for SME</p>
                <p className="text-sm text-ink-400">Business Management & Import-Export</p>
              </div>
            </div>

            <div className="mt-24 max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">Operations Console</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight">Control stock, trade documents, and customer orders from one secure workspace.</h1>
              <p className="mt-5 text-base leading-7 text-ink-300">
                A browser-based business system for SME import and export teams handling inventory, partners, shipments, invoices, and reporting.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <LoginMetric icon={Boxes} label="Inventory" value="Live stock" />
            <LoginMetric icon={FileCheck2} label="Documents" value="PDF ready" />
            <LoginMetric icon={ShieldCheck} label="Security" value="RBAC" />
          </div>
        </section>

        <main className="flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-900 text-white">
                  <FileCheck2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-ink-900">BM for SME</p>
                  <p className="text-sm text-ink-500">Import-export operations</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-ink-200 bg-white p-8 shadow-xl shadow-ink-200/60">
              <div className="mb-7">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <LockKeyhole className="h-5 w-5" />
                </div>
                <h1 className="text-2xl font-semibold tracking-tight text-ink-900">Sign in</h1>
                <p className="mt-2 text-sm text-ink-500">Use your assigned company account to continue.</p>
              </div>

              <form onSubmit={submit} className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  autoComplete="email"
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                  required
                />
                {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                <Button type="submit" className="w-full" disabled={status === 'loading'} icon={ArrowRight}>
                  {status === 'loading' ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>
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
      <Icon className="h-5 w-5 text-cyan-300" />
      <p className="mt-4 text-xs uppercase tracking-wide text-ink-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
