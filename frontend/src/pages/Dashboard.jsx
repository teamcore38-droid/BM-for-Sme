import { useEffect, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from 'recharts';
import { Anchor, ArrowUpRight, CheckCircle, Clock, Globe, Package, TrendingUp } from 'lucide-react';
import api from '../api/client';
import { Card, Stat, Table, Badge, PageHeader, money, moneyUSD } from '../components/ui';

const COLORS = ['#059669', '#0284c7', '#d97706', '#8b5cf6', '#ef4444', '#64748b'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [byCountry, setByCountry] = useState([]);
  const [trend, setTrend] = useState([]);

  useEffect(() => {
    api.get('/reports/dashboard').then((r) => setData(r.data));
    api.get('/reports/trade-by-country').then((r) => setByCountry(r.data));
    api.get('/reports/monthly-trend').then((r) => setTrend(r.data));
  }, []);

  if (!data) return <p className="text-ink-500">Loading Sri Lankan trade analytics...</p>;
  const k = data.kpis;

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 p-6 text-white shadow-lg border border-emerald-800/40">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                <CheckCircle className="h-3.5 w-3.5" /> EDB & Sri Lanka Customs Compliant
              </span>
              <span className="text-xs text-slate-400">Primary Hub: Colombo Port (LKCMB)</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Sri Lanka SME Trade & Operations Hub
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Real-time monitoring of Ceylon commodities, international consignments, CUSDEC declarations, and estate fulfillment.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <div className="rounded-lg bg-white/10 px-3 py-2 border border-white/10">
              <span className="block text-slate-400">Indicative Forex</span>
              <span className="font-semibold text-emerald-300">1 USD ≈ Rs. 305.00</span>
            </div>
            <div className="rounded-lg bg-white/10 px-3 py-2 border border-white/10">
              <span className="block text-slate-400">Customs Port Status</span>
              <span className="font-semibold text-sky-300">LKCMB Normal (ASYCUDA)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          label="Total Trade Revenue"
          value={money(k.revenue)}
          sub={`Approx. ${moneyUSD(k.revenue / 305)} (Confirmed Orders)`}
          accent="text-emerald-700 font-bold"
        />
        <Stat
          label="Commodity Stock Value"
          value={money(k.stockValue)}
          sub={`${data.counts.products} commodities cataloged`}
          accent="text-sky-700 font-bold"
        />
        <Stat
          label="Trade Receivables"
          value={money(k.receivables)}
          sub="Outstanding buyer invoices"
          accent="text-amber-700 font-bold"
        />
        <Stat
          label="Active Port Shipments"
          value={k.pendingTransactions}
          sub={`${data.counts.transactions} total consignments`}
          accent="text-indigo-700 font-bold"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Monthly Trade & Sales Trends (LKR)" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" fontSize={12} stroke="#64748b" />
              <YAxis fontSize={12} stroke="#64748b" />
              <Tooltip formatter={(v) => money(v)} />
              <Legend />
              <Line type="monotone" dataKey="export" stroke="#059669" strokeWidth={2.5} name="Ceylon Exports" />
              <Line type="monotone" dataKey="import" stroke="#0284c7" strokeWidth={2} name="Imports / Machinery" />
              <Line type="monotone" dataKey="sales" stroke="#d97706" strokeWidth={2} name="Total Sales Orders" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Export vs. Import Trade Distribution">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Ceylon Exports', value: k.exportValue },
                  { name: 'Imports & Inputs', value: k.importValue },
                ]}
                dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label
              >
                <Cell fill="#059669" />
                <Cell fill="#0284c7" />
              </Pie>
              <Tooltip formatter={(v) => money(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Cross-Border Trade Volume by Country">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byCountry}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="country" fontSize={11} stroke="#64748b" />
              <YAxis fontSize={12} stroke="#64748b" />
              <Tooltip formatter={(v) => money(v)} />
              <Legend />
              <Bar dataKey="export" fill="#059669" name="Ceylon Exports (Rs.)" />
              <Bar dataKey="import" fill="#0284c7" name="Imports (Rs.)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title={`Low Stock Commodity Alerts (${data.lowStock.length})`}>
          <Table
            columns={[
              { key: 'name', label: 'Commodity' },
              { key: 'sku', label: 'SKU' },
              { key: 'stockQty', label: 'Current Stock', render: (r) => <span className="font-semibold text-red-600">{r.stockQty}</span> },
              { key: 'minThreshold', label: 'Min Threshold' },
              { key: 'status', label: 'Alert', render: () => <Badge>LOW</Badge> },
            ]}
            rows={data.lowStock}
            empty="All commodities and stock batches are above minimum reorder thresholds."
          />
        </Card>
      </div>
    </div>
  );
}
