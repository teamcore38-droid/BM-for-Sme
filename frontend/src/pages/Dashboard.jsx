import { useEffect, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from 'recharts';
import api from '../api/client';
import { Card, Stat, Table, Badge, money } from '../components/ui';

const COLORS = ['#4f46e5', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [byCountry, setByCountry] = useState([]);
  const [trend, setTrend] = useState([]);

  useEffect(() => {
    api.get('/reports/dashboard').then((r) => setData(r.data));
    api.get('/reports/trade-by-country').then((r) => setByCountry(r.data));
    api.get('/reports/monthly-trend').then((r) => setTrend(r.data));
  }, []);

  if (!data) return <p className="text-gray-500">Loading dashboard…</p>;
  const k = data.kpis;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Executive Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total Revenue" value={money(k.revenue)} sub="Confirmed sales orders" />
        <Stat label="Stock Value" value={money(k.stockValue)} sub={`${data.counts.products} products`} accent="text-cyan-600" />
        <Stat label="Receivables" value={money(k.receivables)} sub="Outstanding invoices" accent="text-amber-600" />
        <Stat label="Pending Shipments" value={k.pendingTransactions} sub={`${data.counts.transactions} total transactions`} accent="text-violet-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Monthly Trade & Sales" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => money(v)} />
              <Legend />
              <Line type="monotone" dataKey="import" stroke="#4f46e5" strokeWidth={2} name="Imports" />
              <Line type="monotone" dataKey="export" stroke="#8b5cf6" strokeWidth={2} name="Exports" />
              <Line type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={2} name="Sales" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Import vs Export Value">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Imports', value: k.importValue },
                  { name: 'Exports', value: k.exportValue },
                ]}
                dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label
              >
                <Cell fill="#4f46e5" />
                <Cell fill="#8b5cf6" />
              </Pie>
              <Tooltip formatter={(v) => money(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Trade Volume by Country">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byCountry}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="country" fontSize={11} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v) => money(v)} />
              <Legend />
              <Bar dataKey="import" fill="#4f46e5" name="Imports" />
              <Bar dataKey="export" fill="#8b5cf6" name="Exports" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title={`Low Stock Alerts (${data.lowStock.length})`}>
          <Table
            columns={[
              { key: 'name', label: 'Product' },
              { key: 'sku', label: 'SKU' },
              { key: 'stockQty', label: 'In Stock', render: (r) => <span className="font-medium text-red-600">{r.stockQty}</span> },
              { key: 'minThreshold', label: 'Min' },
              { key: 'status', label: '', render: () => <Badge>LOW</Badge> },
            ]}
            rows={data.lowStock}
            empty="All products are above their reorder threshold."
          />
        </Card>
      </div>
    </div>
  );
}
