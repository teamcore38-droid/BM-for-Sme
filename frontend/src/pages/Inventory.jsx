import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertCircle, Boxes, PackagePlus, Pencil, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Badge, Button, Card, ConfirmDialog, Input, Modal, PageHeader, Select, Table, Textarea, money, moneyUSD } from '../components/ui';

const blankProduct = {
  sku: '',
  name: '',
  description: '',
  unitPrice: '',
  costPrice: '',
  stockQty: '',
  minThreshold: 20,
  categoryId: '',
};

export default function Inventory() {
  const dispatch = useDispatch();
  const role = useSelector((s) => s.auth.user?.role);
  const canEdit = role === 'ADMIN' || role === 'MANAGER';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(blankProduct);
  const [adjust, setAdjust] = useState({ type: 'STOCK_IN', quantity: '', reason: '' });
  const [current, setCurrent] = useState(null);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (catFilter) params.categoryId = catFilter;
    if (lowOnly) params.lowStock = 'true';
    api.get('/inventory/products', { params }).then((r) => setProducts(r.data));
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [search, catFilter, lowOnly]);
  useEffect(() => { api.get('/inventory/categories').then((r) => setCategories(r.data)); }, []);

  const openNew = () => { setForm(blankProduct); setCurrent(null); setEditOpen(true); };
  const openEdit = (p) => {
    setForm({
      sku: p.sku,
      name: p.name,
      description: p.description || '',
      unitPrice: p.unitPrice,
      costPrice: p.costPrice,
      stockQty: p.stockQty,
      minThreshold: p.minThreshold,
      categoryId: p.categoryId || '',
    });
    setCurrent(p);
    setEditOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (current) await api.put(`/inventory/products/${current.id}`, form);
      else await api.post('/inventory/products', form);
      dispatch(addToast(current ? 'Commodity updated' : 'Commodity cataloged'));
      setEditOpen(false);
      load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Save failed', 'error'));
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/inventory/products/${deleteTarget.id}`);
      dispatch(addToast('Commodity deleted from catalog'));
      setDeleteTarget(null);
      load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Delete failed', 'error'));
    }
  };

  const openAdjust = (p) => {
    setCurrent(p);
    setAdjust({ type: 'STOCK_IN', quantity: '', reason: '' });
    setAdjustOpen(true);
  };

  const saveAdjust = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/inventory/products/${current.id}/adjust`, adjust);
      dispatch(addToast('Stock level updated & movement logged'));
      setAdjustOpen(false);
      load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Adjustment failed', 'error'));
    }
  };

  const columns = [
    { key: 'sku', label: 'SKU / Code', render: (r) => <span className="font-mono font-semibold text-xs text-ink-900">{r.sku}</span> },
    { key: 'name', label: 'Commodity Name', render: (r) => (
      <div>
        <p className="font-medium text-ink-900">{r.name}</p>
        {r.description && <p className="text-[11px] text-ink-500 truncate max-w-xs">{r.description}</p>}
      </div>
    ) },
    { key: 'category', label: 'Category', render: (r) => (
      <span className="inline-flex rounded bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-700">
        {r.category?.name || '-'}
      </span>
    ) },
    { key: 'costPrice', label: 'Cost (LKR)', render: (r) => money(r.costPrice) },
    { key: 'unitPrice', label: 'Selling / Export Price', render: (r) => (
      <div>
        <span className="font-medium text-ink-900">{money(r.unitPrice)}</span>
        <span className="block text-[11px] text-ink-400">~{moneyUSD(Number(r.unitPrice || 0) / 305)}</span>
      </div>
    ) },
    { key: 'stockQty', label: 'Available Stock', render: (r) => (
      <div className="flex items-center gap-1.5">
        <span className={r.stockQty <= r.minThreshold ? 'font-bold text-red-600' : 'font-semibold text-ink-900'}>
          {r.stockQty}
        </span>
        {r.stockQty <= r.minThreshold && (
          <span className="text-[10px] text-red-600 font-bold bg-red-50 px-1 rounded">LOW</span>
        )}
      </div>
    ) },
    { key: 'minThreshold', label: 'Min Threshold' },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.stockQty <= r.minThreshold ? 'LOW' : 'OK'}</Badge> },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex justify-end gap-1">
        <Button variant="secondary" size="sm" icon={SlidersHorizontal} onClick={() => openAdjust(r)}>Stock</Button>
        {canEdit && <Button variant="ghost" size="sm" icon={Pencil} onClick={() => openEdit(r)}>Edit</Button>}
        {canEdit && <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(r)}>Delete</Button>}
      </div>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Commodity Inventory & Stock Control"
        description="Catalog of Ceylon tea grades, pure cinnamon, spices, coconut coir, gems, and processing equipment with threshold monitoring."
        action={canEdit && <Button icon={PackagePlus} onClick={openNew}>Add Commodity</Button>}
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-ink-400" />
              <input
                type="text"
                placeholder="Search commodities, SKUs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-md border border-ink-200 bg-white py-1.5 pl-8 pr-3 text-xs font-medium text-ink-700 outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-md border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Commodity Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-ink-700 cursor-pointer">
              <input
                type="checkbox"
                checked={lowOnly}
                onChange={(e) => setLowOnly(e.target.checked)}
                className="rounded border-ink-300 text-brand-600 focus:ring-brand-500"
              />
              Show Low Stock Only
            </label>
          </div>

          <div className="text-xs text-ink-500">
            Total Commodities: <b>{products.length}</b>
          </div>
        </div>
      </Card>

      <Table columns={columns} rows={products} empty="No commodities match your filter criteria." />

      {/* Add/Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={current ? 'Edit Commodity Details' : 'Add New Commodity'} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="SKU / Identification Code"
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="e.g. SKU-LK-TEA01"
            />
            <Input
              label="Commodity / Item Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Ceylon Black Tea FBOPF Special (1kg Master Pack)"
            />
            <Select
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
            >
              <option value="">Select Category...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Input
              label="Cost Price (LKR Rs.)"
              type="number"
              step="0.01"
              required
              value={form.costPrice}
              onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
              placeholder="e.g. 2600.00"
            />
            <Input
              label="Unit / Export Price (LKR Rs.)"
              type="number"
              step="0.01"
              required
              value={form.unitPrice}
              onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
              placeholder="e.g. 4200.00"
            />
            {!current && (
              <Input
                label="Opening Stock Quantity"
                type="number"
                value={form.stockQty}
                onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
                placeholder="e.g. 450"
              />
            )}
            <Input
              label="Minimum Reorder Threshold"
              type="number"
              required
              value={form.minThreshold}
              onChange={(e) => setForm({ ...form, minThreshold: e.target.value })}
              placeholder="e.g. 80"
            />
          </div>

          <Textarea
            label="Commodity Description & Origin Details"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="HS Tariff code, growing estate, harvest grade, packaging specifications..."
          />

          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">{current ? 'Save Changes' : 'Create Commodity'}</Button>
          </div>
        </form>
      </Modal>

      {/* Adjust Stock Modal */}
      {current && (
        <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title={`Stock Adjustment: ${current.name}`}>
          <form onSubmit={saveAdjust} className="space-y-4">
            <div className="rounded-lg bg-ink-50 p-3 text-xs border border-ink-200">
              <p>Current In-Stock Quantity: <b className="text-ink-900">{current.stockQty}</b></p>
              <p>Reorder Threshold: <b>{current.minThreshold}</b></p>
            </div>

            <Select
              label="Adjustment Movement Type"
              value={adjust.type}
              onChange={(e) => setAdjust({ ...adjust, type: e.target.value })}
            >
              <option value="STOCK_IN">STOCK_IN (Harvest / Production Receipt / Import Inbound)</option>
              <option value="STOCK_OUT">STOCK_OUT (Consignment Dispatch / Loss)</option>
              <option value="ADJUSTMENT">ADJUSTMENT (Audit Correction / Count Variance)</option>
            </Select>

            <Input
              label="Quantity"
              type="number"
              min="1"
              required
              value={adjust.quantity}
              onChange={(e) => setAdjust({ ...adjust, quantity: e.target.value })}
              placeholder="Enter unit quantity..."
            />

            <Input
              label="Reason / Audit Note"
              required
              value={adjust.reason}
              onChange={(e) => setAdjust({ ...adjust, reason: e.target.value })}
              placeholder="e.g. Received new shipment from Nuwara Eliya Estate"
            />

            <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
              <Button type="button" variant="secondary" onClick={() => setAdjustOpen(false)}>Cancel</Button>
              <Button type="submit">Record Stock Movement</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Commodity"
        message={`Are you sure you want to delete ${deleteTarget?.name} (${deleteTarget?.sku})? This will permanently remove its catalog entry.`}
        danger
        onConfirm={remove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
