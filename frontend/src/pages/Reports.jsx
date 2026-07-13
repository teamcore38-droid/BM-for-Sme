import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../api/client';
import { Card, Button, Table, Badge, PageHeader, money } from '../components/ui';

function toCSV(rows, headers) {
  const head = headers.map((h) => h.label).join(',');
  const body = rows.map((r) => headers.map((h) => JSON.stringify(r[h.key] ?? '')).join(',')).join('\n');
  return head + '\n' + body;
}
function downloadCSV(filename, rows, headers) {
  const blob = new Blob([toCSV(rows, headers)], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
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
        title="Reports & Analytics"
      />

      <div className="flex gap-2">
        <Button variant={tab === 'inventory' ? 'primary' : 'secondary'} onClick={() => setTab('inventory')}>Inventory Valuation</Button>
        <Button variant={tab === 'country' ? 'primary' : 'secondary'} onClick={() => setTab('country')}>Trade by Country</Button>
        <Button variant={tab === 'customers' ? 'primary' : 'secondary'} onClick={() => setTab('customers')}>Customer Sales</Button>
      </div>

      {tab === 'inventory' && inventory && (
        <Card
          title="Inventory Valuation Report"
          action={<Button variant="secondary" icon={Download} onClick={() => downloadCSV('inventory-report.csv', inventory.rows,
            [{ key: 'sku', label: 'SKU' }, { key: 'name', label: 'Name' }, { key: 'category', label: 'Category' },
             { key: 'stockQty', label: 'Stock' }, { key: 'costPrice', label: 'Cost' }, { key: 'stockValue', label: 'Value' }, { key: 'status', label: 'Status' }])}>
            Export CSV
          </Button>}
        >
          <div className="flex gap-6 mb-4 text-sm">
            <div>Total Stock (Cost) Value: <b className="text-brand-600">{money(inventory.totalStockValue)}</b></div>
            <div>Total Retail Value: <b className="text-green-600">{money(inventory.totalRetailValue)}</b></div>
          </div>
          <Table columns={[
            { key: 'sku', label: 'SKU' },
            { key: 'name', label: 'Product' },
            { key: 'category', label: 'Category' },
            { key: 'stockQty', label: 'Stock' },
            { key: 'costPrice', label: 'Cost', render: (r) => money(r.costPrice) },
            { key: 'stockValue', label: 'Stock Value', render: (r) => money(r.stockValue) },
            { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
          ]} rows={inventory.rows} />
        </Card>
      )}

      {tab === 'country' && (
        <Card
          title="Trade Volume by Country"
          action={<Button variant="secondary" icon={Download} onClick={() => downloadCSV('trade-by-country.csv', country,
            [{ key: 'country', label: 'Country' }, { key: 'import', label: 'Imports' }, { key: 'export', label: 'Exports' }, { key: 'count', label: 'Transactions' }])}>
            Export CSV
          </Button>}
        >
          <Table columns={[
            { key: 'country', label: 'Country' },
            { key: 'import', label: 'Import Value', render: (r) => money(r.import) },
            { key: 'export', label: 'Export Value', render: (r) => money(r.export) },
            { key: 'count', label: 'Transactions' },
          ]} rows={country} />
        </Card>
      )}

      {tab === 'customers' && (
        <Card
          title="Customer Sales Report"
          action={<Button variant="secondary" icon={Download} onClick={() => downloadCSV('customer-sales.csv', custSales,
            [{ key: 'name', label: 'Customer' }, { key: 'country', label: 'Country' }, { key: 'orders', label: 'Orders' }, { key: 'totalSales', label: 'Total Sales' }, { key: 'outstanding', label: 'Outstanding' }])}>
            Export CSV
          </Button>}
        >
          <Table columns={[
            { key: 'name', label: 'Customer' },
            { key: 'country', label: 'Country' },
            { key: 'orders', label: 'Orders' },
            { key: 'totalSales', label: 'Total Sales', render: (r) => money(r.totalSales) },
            { key: 'outstanding', label: 'Outstanding', render: (r) => money(r.outstanding) },
          ]} rows={custSales} />
        </Card>
      )}
    </div>
  );
}
