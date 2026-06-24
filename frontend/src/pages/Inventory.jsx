import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Card, Button, Input, Select, Table, Badge, Modal, money } from '../components/ui';

const blankProduct = { sku: '', name: '', description: '', unitPrice: '', costPrice: '', stockQty: '', minThreshold: 10, categoryId: '' };

export default function Inventory() {
  const dispatch = useDispatch();
  const role = useSelector((s) => s.auth.user?.role);
  const canEdit = role === 'ADMIN' || role === 'MANAGER';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [form, setForm] = useState(blankProduct);
  const [adjust, setAdjust] = useState({ type: 'STOCK_IN', quantity: '', reason: '' });
  const [current, setCurrent] = useState(null);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (lowOnly) params.lowStock = 'true';
    api.get('/inventory/products', { params }).then((r) => setProducts(r.data));
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [search, lowOnly]);
  useEffect(() => { api.get('/inventory/categories').then((r) => setCategories(r.data)); }, []);

  const openNew = () => { setForm(blankProduct); setCurrent(null); setEditOpen(true); };
  const openEdit = (p) => {
    setForm({ ...p, categoryId: p.categoryId || '', description: p.description || '' });
    setCurrent(p); setEditOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (current) await api.put(`/inventory/products/${current.id}`, form);
      else await api.post('/inventory/products', form);
      dispatch(addToast(current ? 'Product updated' : 'Product created'));
      setEditOpen(false); load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Save failed', 'error'));
    }
  };

  const remove = async (p) => {
    if (!confirm(`Delete ${p.name}?`)) return;
    try { await api.delete(`/inventory/products/${p.id}`); dispatch(addToast('Product deleted')); load(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Delete failed', 'error')); }
  };

  const openAdjust = (p) => { setCurrent(p); setAdjust({ type: 'STOCK_IN', quantity: '', reason: '' }); setAdjustOpen(true); };
  const saveAdjust = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/inventory/products/${current.id}/adjust`, adjust);
      dispatch(addToast('Stock updated')); setAdjustOpen(false); load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Adjustment failed', 'error'));
    }
  };

  const columns = [
    { key: 'sku', label: 'SKU' },
    { key: 'name', label: 'Product' },
    { key: 'category', label: 'Category', render: (r) => r.category?.name || '-' },
    { key: 'unitPrice', label: 'Unit Price', render: (r) => money(r.unitPrice) },
    { key: 'stockQty', label: 'Stock', render: (r) => (
      <span className={r.stockQty <= r.minThreshold ? 'text-red-600 font-semibold' : ''}>{r.stockQty}</span>
    ) },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.stockQty <= r.minThreshold ? 'LOW' : 'OK'}</Badge> },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex gap-1 justify-end">
        <Button variant="ghost" onClick={() => openAdjust(r)}>Stock</Button>
        {canEdit && <Button variant="ghost" onClick={() => openEdit(r)}>Edit</Button>}
        {canEdit && <Button variant="ghost" className="text-red-600" onClick={() => remove(r)}>Delete</Button>}
      </div>
    ) },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Inventory Management</h2>
        {canEdit && <Button onClick={openNew}>+ New Product</Button>}
      </div>

      <Card>
        <div className="flex flex-wrap gap-3 items-center mb-4">
          <input
            placeholder="Search by name or SKU…"
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-64"
          />
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
            Low stock only
          </label>
          <span className="text-sm text-gray-400 ml-auto">{products.length} products</span>
        </div>
        <Table columns={columns} rows={products} />
      </Card>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={current ? 'Edit Product' : 'New Product'}>
        <form onSubmit={save} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Unit Price" type="number" step="0.01" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} />
            <Input label="Cost Price" type="number" step="0.01" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {!current && <Input label="Opening Stock" type="number" value={form.stockQty} onChange={(e) => setForm({ ...form, stockQty: e.target.value })} />}
            <Input label="Min Threshold" type="number" value={form.minThreshold} onChange={(e) => setForm({ ...form, minThreshold: e.target.value })} />
          </div>
          <Select label="Category" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            <option value="">— None —</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">{current ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title={`Adjust Stock — ${current?.name}`}>
        <form onSubmit={saveAdjust} className="space-y-3">
          <p className="text-sm text-gray-500">Current stock: <b>{current?.stockQty}</b></p>
          <Select label="Movement" value={adjust.type} onChange={(e) => setAdjust({ ...adjust, type: e.target.value })}>
            <option value="STOCK_IN">Stock In (+)</option>
            <option value="STOCK_OUT">Stock Out (−)</option>
            <option value="ADJUSTMENT">Set exact quantity</option>
          </Select>
          <Input label="Quantity" type="number" value={adjust.quantity} onChange={(e) => setAdjust({ ...adjust, quantity: e.target.value })} required />
          <Input label="Reason" value={adjust.reason} onChange={(e) => setAdjust({ ...adjust, reason: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setAdjustOpen(false)}>Cancel</Button>
            <Button type="submit">Apply</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
