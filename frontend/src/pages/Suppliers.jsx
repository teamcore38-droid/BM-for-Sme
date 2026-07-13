import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Card, Button, Input, Select, Table, Badge, Modal, ConfirmDialog, PageHeader, money, formatDate } from '../components/ui';

const blank = { name: '', country: '', contactName: '', email: '', phone: '', address: '', paymentTerms: '' };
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
      dispatch(addToast('Supplier saved')); setEditOpen(false); loadSuppliers();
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
    try { await api.post('/suppliers/orders', po); dispatch(addToast('Purchase order created')); setPoOpen(false);
      setPo({ supplierId: '', expectedDate: '', items: [{ productId: '', quantity: 1, unitPrice: '' }] }); loadPOs(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };
  const setPOStatus = async (id, status) => {
    try { await api.put(`/suppliers/orders/${id}/status`, { status }); dispatch(addToast('Status updated')); loadPOs(); loadSuppliers(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };

  const supplierCols = [
    { key: 'name', label: 'Supplier' },
    { key: 'country', label: 'Country' },
    { key: 'contactName', label: 'Contact' },
    { key: 'paymentTerms', label: 'Terms' },
    { key: 'pos', label: 'POs', render: (r) => r._count?.purchaseOrders ?? 0 },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex gap-1 justify-end">
        <Button variant="ghost" onClick={() => viewDetail(r)}>View</Button>
        {canEdit && <Button variant="ghost" onClick={() => openEdit(r)}>Edit</Button>}
        {canEdit && <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600" onClick={() => setDeleteTarget(r)}>Delete</Button>}
      </div>
    ) },
  ];

  const poCols = [
    { key: 'reference', label: 'Reference' },
    { key: 'supplier', label: 'Supplier', render: (r) => r.supplier?.name },
    { key: 'orderDate', label: 'Date', render: (r) => formatDate(r.orderDate) },
    { key: 'totalAmount', label: 'Total', render: (r) => money(r.totalAmount) },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'actions', label: '', render: (r) => canEdit && (
      <Select value={r.status} onChange={(e) => setPOStatus(r.id, e.target.value)} className="text-xs py-1">
        {PO_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </Select>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Supplier Management"
        action={(
          <div className="flex gap-2">
            {canEdit && tab === 'suppliers' && <Button onClick={openNew} icon={Plus}>New Supplier</Button>}
            {canEdit && tab === 'orders' && <Button onClick={() => setPoOpen(true)} icon={Plus}>New Purchase Order</Button>}
          </div>
        )}
      />

      <div className="flex gap-2">
        <Button variant={tab === 'suppliers' ? 'primary' : 'secondary'} onClick={() => setTab('suppliers')}>Suppliers</Button>
        <Button variant={tab === 'orders' ? 'primary' : 'secondary'} onClick={() => setTab('orders')}>Purchase Orders</Button>
      </div>

      <Card>
        {tab === 'suppliers'
          ? <Table columns={supplierCols} rows={suppliers} />
          : <Table columns={poCols} rows={pos} />}
      </Card>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={current ? 'Edit Supplier' : 'New Supplier'}>
        <form onSubmit={save} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            <Input label="Contact Name" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
            <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Payment Terms" value={form.paymentTerms} onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })} />
          </div>
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.name} wide>
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div><span className="text-gray-500">Country:</span> {detail.country || '-'}</div>
              <div><span className="text-gray-500">Contact:</span> {detail.contactName || '-'}</div>
              <div><span className="text-gray-500">Terms:</span> {detail.paymentTerms || '-'}</div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Stat label="Total Orders" value={detail.metrics.totalOrders} />
              <Stat label="On-Time Delivery" value={detail.metrics.onTimeDeliveryRate != null ? `${detail.metrics.onTimeDeliveryRate}%` : 'N/A'} />
              <Stat label="Outstanding" value={money(detail.metrics.outstandingBalance)} />
            </div>
            <h4 className="font-semibold text-gray-700">Purchase Orders</h4>
            <Table
              columns={[
                { key: 'reference', label: 'Ref' },
                { key: 'orderDate', label: 'Date', render: (r) => formatDate(r.orderDate) },
                { key: 'totalAmount', label: 'Total', render: (r) => money(r.totalAmount) },
                { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
              ]}
              rows={detail.purchaseOrders}
            />
          </div>
        )}
      </Modal>

      <Modal open={poOpen} onClose={() => setPoOpen(false)} title="New Purchase Order" wide>
        <form onSubmit={savePO} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Select label="Supplier" value={po.supplierId} onChange={(e) => setPo({ ...po, supplierId: e.target.value })} required>
              <option value="">Select</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Input label="Expected Date" type="date" value={po.expectedDate} onChange={(e) => setPo({ ...po, expectedDate: e.target.value })} />
          </div>
          <div className="space-y-2">
            <span className="text-sm font-medium text-gray-600">Items</span>
            {po.items.map((it, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-6">
                  <Select value={it.productId} onChange={(e) => setLine(i, 'productId', e.target.value)} required>
                    <option value="">Product</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </Select>
                </div>
                <div className="col-span-2"><Input type="number" placeholder="Qty" value={it.quantity} onChange={(e) => setLine(i, 'quantity', e.target.value)} /></div>
                <div className="col-span-3"><Input type="number" step="0.01" placeholder="Unit price" value={it.unitPrice} onChange={(e) => setLine(i, 'unitPrice', e.target.value)} /></div>
                <div className="col-span-1 text-right text-gray-400">{i + 1}</div>
              </div>
            ))}
            <Button type="button" variant="secondary" onClick={addLine}>+ Add item</Button>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPoOpen(false)}>Cancel</Button>
            <Button type="submit">Create PO</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete supplier"
        message={`Delete ${deleteTarget?.name}? This removes the supplier profile and cannot be undone.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 text-center">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-bold text-gray-800">{value}</p>
    </div>
  );
}
