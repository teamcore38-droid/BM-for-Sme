import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Building2, FileCheck, PackagePlus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Card, Button, Input, Select, Table, Badge, Modal, ConfirmDialog, PageHeader, money, moneyUSD, formatDate } from '../components/ui';

const blank = { name: '', country: 'Sri Lanka', contactName: '', email: '', phone: '', address: '', paymentTerms: 'Net 30' };
const PO_STATUSES = ['DRAFT', 'PENDING', 'APPROVED', 'RECEIVED', 'CANCELLED'];

export default function Suppliers() {
  const dispatch = useDispatch();
  const canEdit = ['ADMIN', 'MANAGER'].includes(useSelector((s) => s.auth.user?.role));
  const [tab, setTab] = useState('suppliers');

  const [suppliers, setSuppliers] = useState([]);
  const [pos, setPos] = useState([]);
  const [products, setProducts] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [poOpen, setPoOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(blank);
  const [current, setCurrent] = useState(null);
  const [po, setPo] = useState({ supplierId: '', expectedDate: '', items: [{ productId: '', quantity: 1, unitPrice: '' }] });

  const loadSuppliers = () => api.get('/suppliers').then((r) => setSuppliers(r.data));
  const loadPOs = () => api.get('/suppliers/orders').then((r) => setPos(r.data));
  useEffect(() => { loadSuppliers(); loadPOs(); api.get('/inventory/products').then((r) => setProducts(r.data)); }, []);

  const openNew = () => { setForm(blank); setCurrent(null); setEditOpen(true); };
  const openEdit = (s) => { setForm({ ...blank, ...s }); setCurrent(s); setEditOpen(true); };
  const save = async (e) => {
    e.preventDefault();
    try {
      if (current) await api.put(`/suppliers/${current.id}`, form);
      else await api.post('/suppliers', form);
      dispatch(addToast('Supplier record saved')); setEditOpen(false); loadSuppliers();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Save failed', 'error')); }
  };
  const remove = async () => {
    if (!deleteTarget) return;
    try { await api.delete(`/suppliers/${deleteTarget.id}`); dispatch(addToast('Supplier deleted')); setDeleteTarget(null); loadSuppliers(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Delete failed', 'error')); }
  };
  const viewDetail = (s) => api.get(`/suppliers/${s.id}`).then((r) => setDetail(r.data));

  // Purchase orders
  const addLine = () => setPo({ ...po, items: [...po.items, { productId: '', quantity: 1, unitPrice: '' }] });
  const setLine = (i, key, val) => {
    const items = po.items.slice();
    items[i] = { ...items[i], [key]: val };
    if (key === 'productId') {
      const p = products.find((x) => x.id === Number(val));
      if (p) items[i].unitPrice = p.costPrice;
    }
    setPo({ ...po, items });
  };
  const savePO = async (e) => {
    e.preventDefault();
    try {
      await api.post('/suppliers/orders', po);
      dispatch(addToast('Purchase order created successfully'));
      setPoOpen(false);
      setPo({ supplierId: '', expectedDate: '', items: [{ productId: '', quantity: 1, unitPrice: '' }] });
      loadPOs();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };
  const setPOStatus = async (id, status) => {
    try {
      await api.put(`/suppliers/orders/${id}/status`, { status });
      dispatch(addToast(status === 'RECEIVED' ? 'PO received & stock auto-incremented' : `PO status updated to ${status}`));
      loadPOs();
      loadSuppliers();
    } catch (err) { dispatch(addToast('Failed', 'error')); }
  };

  const supplierCols = [
    { key: 'name', label: 'Supplier / Estate', render: (r) => (
      <div>
        <p className="font-semibold text-ink-900">{r.name}</p>
        <p className="text-[11px] text-ink-500">{r.address || '-'}</p>
      </div>
    ) },
    { key: 'country', label: 'Origin Country', render: (r) => <span className="font-medium text-xs text-ink-700">{r.country || 'Sri Lanka'}</span> },
    { key: 'contactName', label: 'Contact Person', render: (r) => (
      <div>
        <p className="text-xs font-medium text-ink-900">{r.contactName || '-'}</p>
        <p className="text-[11px] text-ink-500">{r.email || r.phone || ''}</p>
      </div>
    ) },
    { key: 'paymentTerms', label: 'Payment Terms', render: (r) => <Badge>{r.paymentTerms || 'Net 30'}</Badge> },
    { key: 'pos', label: 'Issued POs', render: (r) => (
      <span className="font-semibold text-xs text-ink-700">{r._count?.purchaseOrders ?? 0} orders</span>
    ) },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex gap-1 justify-end">
        <Button variant="secondary" size="sm" onClick={() => viewDetail(r)}>Performance</Button>
        {canEdit && <Button variant="ghost" size="sm" onClick={() => openEdit(r)}>Edit</Button>}
        {canEdit && <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(r)}>Delete</Button>}
      </div>
    ) },
  ];

  const poCols = [
    { key: 'reference', label: 'PO Reference', render: (r) => <span className="font-semibold text-ink-900">{r.reference}</span> },
    { key: 'supplier', label: 'Supplier / Estate', render: (r) => r.supplier?.name },
    { key: 'orderDate', label: 'Order Date', render: (r) => formatDate(r.orderDate) },
    { key: 'totalAmount', label: 'Order Total (LKR)', render: (r) => (
      <div>
        <span className="font-bold text-ink-900">{money(r.totalAmount)}</span>
        <span className="block text-[10px] text-ink-400">~{moneyUSD(Number(r.totalAmount || 0) / 305)}</span>
      </div>
    ) },
    { key: 'status', label: 'PO Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'actions', label: 'Workflow Action', render: (r) => canEdit && (
      <div className="flex items-center gap-1.5 justify-end">
        {r.status !== 'RECEIVED' && r.status !== 'CANCELLED' && (
          <Button variant="emerald" size="sm" onClick={() => setPOStatus(r.id, 'RECEIVED')}>
            Mark Received
          </Button>
        )}
        <select
          value={r.status}
          onChange={(e) => setPOStatus(r.id, e.target.value)}
          className="rounded border border-ink-200 bg-white px-2 py-1 text-xs font-medium text-ink-700 outline-none"
        >
          {PO_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Supplier & Estate Operations"
        description="Maintain partnerships with Nuwara Eliya tea estates, Matale spice growers, coconut mills, and overseas industrial suppliers."
        action={canEdit && (
          <div className="flex gap-2">
            <Button variant="secondary" icon={ShoppingCart} onClick={() => setPoOpen(true)}>Create Purchase Order</Button>
            <Button icon={Plus} onClick={openNew}>Add Supplier</Button>
          </div>
        )}
      />

      <div className="flex gap-2 border-b border-ink-200 pb-2">
        <Button variant={tab === 'suppliers' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('suppliers')}>
          Supplier & Estate Directory ({suppliers.length})
        </Button>
        <Button variant={tab === 'pos' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('pos')}>
          Purchase Orders ({pos.length})
        </Button>
      </div>

      {tab === 'suppliers' ? (
        <Table columns={supplierCols} rows={suppliers} empty="No supplier or estate records found." />
      ) : (
        <Table columns={poCols} rows={pos} empty="No purchase orders issued yet." />
      )}

      {/* Add/Edit Supplier */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={current ? 'Edit Supplier' : 'Register Supplier / Estate'} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Supplier / Company Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Nuwara Eliya High-Grown Estates PLC" />
            <Input label="Origin Country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="e.g. Sri Lanka" />
            <Input label="Contact Person" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="e.g. Dhammika Bandara" />
            <Input label="Email Address" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="e.g. supply@nuwaraeliyateas.lk" />
            <Input label="Phone / Mobile" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="e.g. +94 52 222 3411" />
            <Input label="Payment Terms" value={form.paymentTerms} onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })} placeholder="e.g. Net 30 / LC" />
          </div>
          <Input label="Physical Address / Estate Location" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="e.g. Radella Estate, Nuwara Eliya, Sri Lanka" />
          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">{current ? 'Save Changes' : 'Register Supplier'}</Button>
          </div>
        </form>
      </Modal>

      {/* Create PO */}
      <Modal open={poOpen} onClose={() => setPoOpen(false)} title="Issue New Purchase Order (PO)" wide>
        <form onSubmit={savePO} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Select Supplier / Estate" value={po.supplierId} onChange={(e) => setPo({ ...po, supplierId: e.target.value })} required>
              <option value="">Choose supplier...</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.country})</option>)}
            </Select>
            <Input label="Expected Delivery Date" type="date" value={po.expectedDate} onChange={(e) => setPo({ ...po, expectedDate: e.target.value })} />
          </div>

          <div className="space-y-3 border-t border-ink-100 pt-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-ink-900">Order Items & Quantities</h4>
              <Button type="button" variant="secondary" size="sm" onClick={addLine}>Add Item Line</Button>
            </div>

            {po.items.map((line, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-ink-50 p-2.5 rounded-md border border-ink-200">
                <div className="col-span-6">
                  <Select value={line.productId} onChange={(e) => setLine(idx, 'productId', e.target.value)} required>
                    <option value="">Select commodity / material...</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                  </Select>
                </div>
                <div className="col-span-3">
                  <Input type="number" min="1" placeholder="Qty" value={line.quantity} onChange={(e) => setLine(idx, 'quantity', e.target.value)} required />
                </div>
                <div className="col-span-3">
                  <Input type="number" step="0.01" placeholder="Cost (LKR)" value={line.unitPrice} onChange={(e) => setLine(idx, 'unitPrice', e.target.value)} required />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setPoOpen(false)}>Cancel</Button>
            <Button type="submit">Issue Purchase Order</Button>
          </div>
        </form>
      </Modal>

      {/* Supplier Performance Detail */}
      {detail && (
        <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={`Supplier Overview: ${detail.name}`} wide>
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg bg-ink-50 p-4 border border-ink-200">
                <p className="text-xs text-ink-500 font-semibold uppercase">Total Orders</p>
                <p className="text-2xl font-bold text-ink-900 mt-1">{detail.metrics?.totalOrders ?? 0}</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-4 border border-emerald-200">
                <p className="text-xs text-emerald-700 font-semibold uppercase">On-Time Delivery</p>
                <p className="text-2xl font-bold text-emerald-800 mt-1">
                  {detail.metrics?.onTimeDeliveryRate != null ? `${detail.metrics.onTimeDeliveryRate}%` : 'N/A'}
                </p>
              </div>
              <div className="rounded-lg bg-amber-50 p-4 border border-amber-200">
                <p className="text-xs text-amber-700 font-semibold uppercase">Outstanding Balance</p>
                <p className="text-xl font-bold text-amber-900 mt-1">{money(detail.metrics?.outstandingBalance)}</p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-ink-900 mb-2">Order History</h4>
              <Table
                columns={[
                  { key: 'reference', label: 'PO Ref' },
                  { key: 'orderDate', label: 'Date', render: (r) => formatDate(r.orderDate) },
                  { key: 'totalAmount', label: 'Amount', render: (r) => money(r.totalAmount) },
                  { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
                ]}
                rows={detail.purchaseOrders || []}
                empty="No purchase orders on file for this supplier."
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Supplier"
        message={`Are you sure you want to delete supplier ${deleteTarget?.name}?`}
        danger
        onConfirm={remove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
