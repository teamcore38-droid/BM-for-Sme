import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, TrendingUp } from 'lucide-react';
import api from '../api/client';
import { Card, Button, Table, Badge, PageHeader, money, moneyUSD } from '../components/ui';

function toCSV(rows, headers) {
  const head = headers.map((h) => h.label).join(',');
  const body = rows.map((r) => headers.map((h) => JSON.stringify(r[h.key] ?? '')).join(',')).join('\n');
  return head + '\n' + body;
}

function downloadCSV(filename, rows, headers) {
  const blob = new Blob([toCSV(rows, headers)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [tab, setTab] = useState('inventory');
  const [inventory, setInventory] = useState(null);
  const [country, setCountry] = useState([]);
  const [custSales, setCustSales] = useState([]);

  useEffect(() => {
    api.get('/reports/inventory').then((r) => setInventory(r.data));
    api.get('/reports/trade-by-country').then((r) => setCountry(r.data));
    api.get('/reports/customer-sales').then((r) => setCustSales(r.data));
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Trade Volume & Financial Analytics"
        description="Comprehensive audit-ready reports exportable to CSV for Sri Lankan tax filing, bank facilities, and executive management."
      />

      <div className="flex gap-2 border-b border-ink-200 pb-2">
        <Button variant={tab === 'inventory' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('inventory')}>
          Commodity Inventory Valuation
        </Button>
        <Button variant={tab === 'country' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('country')}>
          Cross-Border Trade by Country
        </Button>
        <Button variant={tab === 'customers' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('customers')}>
          Customer Sales & Receivables
        </Button>
      </div>

      {tab === 'inventory' && inventory && (
        <Card
          title="Commodity Inventory Valuation & Stock Asset Report"
          eyebrow="Asset Ledger"
          action={
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
              onClick={() =>
                downloadCSV('sri-lanka-commodity-inventory-report.csv', inventory.rows, [
                  { key: 'sku', label: 'SKU' },
                  { key: 'name', label: 'Commodity' },
                  { key: 'category', label: 'Category' },
                  { key: 'stockQty', label: 'In Stock' },
                  { key: 'costPrice', label: 'Cost Price (LKR)' },
                  { key: 'unitPrice', label: 'Export Price (LKR)' },
                  { key: 'stockValue', label: 'Total Cost Value (LKR)' },
                  { key: 'status', label: 'Threshold Status' },
                ])
              }
            >
              Export CSV
            </Button>
          }
        >
          <div className="flex flex-wrap gap-6 mb-5 text-sm bg-ink-50 p-4 rounded-lg border border-ink-200">
            <div>
              <span className="text-xs text-ink-500 block">Total Inventory Cost Asset:</span>
              <b className="text-lg text-brand-700">{money(inventory.totalStockValue)}</b>
              <span className="text-xs text-ink-400 block">~{moneyUSD(inventory.totalStockValue / 305)}</span>
            </div>
            <div className="border-l border-ink-200 pl-6">
              <span className="text-xs text-ink-500 block">Total Realizable Export Value:</span>
              <b className="text-lg text-emerald-700">{money(inventory.totalRetailValue)}</b>
              <span className="text-xs text-ink-400 block">~{moneyUSD(inventory.totalRetailValue / 305)}</span>
            </div>
          </div>

          <Table
            columns={[
              { key: 'sku', label: 'SKU', render: (r) => <span className="font-mono text-xs">{r.sku}</span> },
              { key: 'name', label: 'Commodity Item' },
              { key: 'category', label: 'Category' },
              { key: 'stockQty', label: 'Stock Qty' },
              { key: 'costPrice', label: 'Cost (LKR)', render: (r) => money(r.costPrice) },
              { key: 'unitPrice', label: 'Selling (LKR)', render: (r) => money(r.unitPrice) },
              { key: 'stockValue', label: 'Valuation (Cost)', render: (r) => <span className="font-bold text-ink-900">{money(r.stockValue)}</span> },
              { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
            ]}
            rows={inventory.rows}
          />
        </Card>
      )}

      {tab === 'country' && (
        <Card
          title="Cross-Border Trade Volume by Partner Country"
          eyebrow="Customs & Bilateral Trade"
          action={
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
              onClick={() =>
                downloadCSV('trade-by-country-report.csv', country, [
                  { key: 'country', label: 'Country' },
                  { key: 'export', label: 'Export Value (LKR)' },
                  { key: 'import', label: 'Import Value (LKR)' },
                  { key: 'count', label: 'Consignment Count' },
                ])
              }
            >
              Export CSV
            </Button>
          }
        >
          <Table
            columns={[
              { key: 'country', label: 'Partner Country' },
              { key: 'export', label: 'Ceylon Exports (LKR)', render: (r) => <span className="font-bold text-emerald-700">{money(r.export)}</span> },
              { key: 'import', label: 'Imports (LKR)', render: (r) => <span className="font-medium text-sky-700">{money(r.import)}</span> },
              { key: 'count', label: 'Consignments', render: (r) => `${r.count} shipments` },
            ]}
            rows={country}
          />
        </Card>
      )}

      {tab === 'customers' && (
        <Card
          title="Customer Sales & Global Buyer Receivables Report"
          eyebrow="Commercial Revenue"
          action={
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
              onClick={() =>
                downloadCSV('customer-sales-report.csv', custSales, [
                  { key: 'name', label: 'Buyer Name' },
                  { key: 'country', label: 'Destination Market' },
                  { key: 'orders', label: 'Total Orders' },
                  { key: 'totalSales', label: 'Total Sales (LKR)' },
                  { key: 'outstanding', label: 'Outstanding Balance (LKR)' },
                ])
              }
            >
              Export CSV
            </Button>
          }
        >
          <Table
            columns={[
              { key: 'name', label: 'Customer / Buyer' },
              { key: 'country', label: 'Destination Country' },
              { key: 'orders', label: 'Orders Fulfilled' },
              { key: 'totalSales', label: 'Total Sales (LKR)', render: (r) => <span className="font-bold text-ink-900">{money(r.totalSales)}</span> },
              { key: 'outstanding', label: 'Outstanding Invoices', render: (r) => (
                <span className={Number(r.outstanding) > 0 ? 'font-bold text-amber-700' : 'text-emerald-700'}>
                  {money(r.outstanding)}
                </span>
              ) },
            ]}
            rows={custSales}
          />
        </Card>
      )}
    </div>
  );
}
