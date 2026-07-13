import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CreditCard, Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Card, Button, Input, Select, Textarea, Table, Badge, Modal, ConfirmDialog, PageHeader, money, formatDate } from '../components/ui';

const blank = { name: '', country: '', contactName: '', email: '', phone: '', address: '', creditLimit: '', balance: '' };
const SO_STATUSES = ['QUOTATION', 'CONFIRMED', 'FULFILLED', 'CANCELLED'];

export default function Customers() {
  const dispatch = useDispatch();
  const canEdit = ['ADMIN', 'MANAGER'].includes(useSelector((s) => s.auth.user?.role));
  const [tab, setTab] = useState('customers');

  const [customers, setCustomers] = useState([]);
  const [sos, setSos] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [soOpen, setSoOpen] = useState(false);
  const [invOpen, setInvOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [form, setForm] = useState(blank);
  const [current, setCurrent] = useState(null);
  const [comm, setComm] = useState({ subject: '', note: '' });
  const [so, setSo] = useState({ customerId: '', items: [{ productId: '', quantity: 1, unitPrice: '' }] });
  const [inv, setInv] = useState({ customerId: '', amount: '', dueDate: '' });

  const loadCustomers = () => api.get('/customers').then((r) => setCustomers(r.data));
  const loadSOs = () => api.get('/customers/orders').then((r) => setSos(r.data));
  const loadInvoices = () => api.get('/customers/invoices').then((r) => setInvoices(r.data));
  useEffect(() => { loadCustomers(); loadSOs(); loadInvoices(); api.get('/inventory/products').then((r) => setProducts(r.data)); }, []);

  const openNew = () => { setForm(blank); setCurrent(null); setEditOpen(true); };
  const openEdit = (c) => { setForm({ ...blank, ...c }); setCurrent(c); setEditOpen(true); };
  const save = async (e) => {
    e.preventDefault();
    try {
      if (current) await api.put(`/customers/${current.id}`, form);
      else await api.post('/customers', form);
      dispatch(addToast('Customer saved')); setEditOpen(false); loadCustomers();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Save failed', 'error')); }
  };
  const remove = async () => {
    if (!deleteTarget) return;
    try { await api.delete(`/customers/${deleteTarget.id}`); dispatch(addToast('Customer deleted')); setDeleteTarget(null); loadCustomers(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Delete failed', 'error')); }
  };
  const viewDetail = (c) => api.get(`/customers/${c.id}`).then((r) => setDetail(r.data));

  const addComm = async (e) => {
    e.preventDefault();
    try { await api.post(`/customers/${detail.id}/communications`, comm); setComm({ subject: '', note: '' });
      viewDetail(detail); dispatch(addToast('Note added')); }
    catch (err) { dispatch(addToast('Failed', 'error')); }
  };

  // Sales order
  const addLine = () => setSo({ ...so, items: [...so.items, { productId: '', quantity: 1, unitPrice: '' }] });
  const setLine = (i, key, val) => {
    const items = so.items.slice();
    items[i] = { ...items[i], [key]: val };
    if (key === 'productId') { const p = products.find((x) => x.id === Number(val)); if (p) items[i].unitPrice = p.unitPrice; }
    setSo({ ...so, items });
  };
  const saveSO = async (e) => {
    e.preventDefault();
    try { await api.post('/customers/orders', so); dispatch(addToast('Sales order created')); setSoOpen(false);
      setSo({ customerId: '', items: [{ productId: '', quantity: 1, unitPrice: '' }] }); loadSOs(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };
  const setSOStatus = async (id, status) => {
    try { await api.put(`/customers/orders/${id}/status`, { status }); dispatch(addToast('Status updated')); loadSOs(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };

  const saveInvoice = async (e) => {
    e.preventDefault();
    try { await api.post('/customers/invoices', inv); dispatch(addToast('Invoice created')); setInvOpen(false);
      setInv({ customerId: '', amount: '', dueDate: '' }); loadInvoices(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };
  const openPayment = (i) => {
    setPaymentTarget(i);
    setPaymentAmount('');
  };

  const recordPayment = async (e) => {
    e.preventDefault();
    if (!paymentTarget) return;
    try {
      await api.put(`/customers/invoices/${paymentTarget.id}/payment`, { amount: paymentAmount });
      dispatch(addToast('Payment recorded'));
      setPaymentTarget(null);
      setPaymentAmount('');
      loadInvoices();
    }
    catch (err) { dispatch(addToast('Failed', 'error')); }
  };

  const customerCols = [
    { key: 'name', label: 'Customer' },
    { key: 'country', label: 'Country' },
    { key: 'creditLimit', label: 'Credit Limit', render: (r) => money(r.creditLimit) },
    { key: 'balance', label: 'Balance', render: (r) => money(r.balance) },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex gap-1 justify-end">
        <Button variant="ghost" onClick={() => viewDetail(r)}>View</Button>
        {canEdit && <Button variant="ghost" onClick={() => openEdit(r)}>Edit</Button>}
        {canEdit && <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600" onClick={() => setDeleteTarget(r)}>Delete</Button>}
      </div>
    ) },
  ];
  const soCols = [
    { key: 'reference', label: 'Reference' },
    { key: 'customer', label: 'Customer', render: (r) => r.customer?.name },
    { key: 'orderDate', label: 'Date', render: (r) => formatDate(r.orderDate) },
    { key: 'totalAmount', label: 'Total', render: (r) => money(r.totalAmount) },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'actions', label: '', render: (r) => canEdit && (
      <Select value={r.status} onChange={(e) => setSOStatus(r.id, e.target.value)} className="text-xs py-1">
        {SO_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </Select>
    ) },
  ];
  const invCols = [
    { key: 'reference', label: 'Invoice' },
    { key: 'customer', label: 'Customer', render: (r) => r.customer?.name },
    { key: 'amount', label: 'Amount', render: (r) => money(r.amount) },
    { key: 'paidAmount', label: 'Paid', render: (r) => money(r.paidAmount) },
    { key: 'dueDate', label: 'Due', render: (r) => formatDate(r.dueDate) },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'actions', label: '', render: (r) => canEdit && r.status !== 'PAID' && (
      <Button variant="ghost" size="sm" icon={CreditCard} onClick={() => openPayment(r)}>Record Payment</Button>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Management"
        action={(
          <div className="flex gap-2">
            {canEdit && tab === 'customers' && <Button onClick={openNew} icon={Plus}>New Customer</Button>}
            {tab === 'orders' && <Button onClick={() => setSoOpen(true)} icon={Plus}>New Sales Order</Button>}
            {canEdit && tab === 'invoices' && <Button onClick={() => setInvOpen(true)} icon={Plus}>New Invoice</Button>}
          </div>
        )}
      />

      <div className="flex gap-2">
        <Button variant={tab === 'customers' ? 'primary' : 'secondary'} onClick={() => setTab('customers')}>Customers</Button>
        <Button variant={tab === 'orders' ? 'primary' : 'secondary'} onClick={() => setTab('orders')}>Sales Orders</Button>
        <Button variant={tab === 'invoices' ? 'primary' : 'secondary'} onClick={() => setTab('invoices')}>Invoices</Button>
      </div>

      <Card>
        {tab === 'customers' && <Table columns={customerCols} rows={customers} />}
        {tab === 'orders' && <Table columns={soCols} rows={sos} />}
        {tab === 'invoices' && <Table columns={invCols} rows={invoices} />}
      </Card>

      {/* Customer form */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={current ? 'Edit Customer' : 'New Customer'}>
        <form onSubmit={save} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            <Input label="Contact Name" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
            <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Credit Limit" type="number" value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: e.target.value })} />
          </div>
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>

      {/* Customer detail */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.name} wide>
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-3 text-sm">
              <div><span className="text-gray-500">Country:</span> {detail.country || '-'}</div>
              <div><span className="text-gray-500">Email:</span> {detail.email || '-'}</div>
              <div><span className="text-gray-500">Credit:</span> {money(detail.creditLimit)}</div>
              <div><span className="text-gray-500">Balance:</span> {money(detail.balance)}</div>
            </div>
            <h4 className="font-semibold text-gray-700">Sales Orders</h4>
            <Table columns={[
              { key: 'reference', label: 'Ref' },
              { key: 'orderDate', label: 'Date', render: (r) => formatDate(r.orderDate) },
              { key: 'totalAmount', label: 'Total', render: (r) => money(r.totalAmount) },
              { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
            ]} rows={detail.salesOrders} />

            <h4 className="font-semibold text-gray-700">Communication Log</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {detail.communications.length === 0 && <p className="text-sm text-gray-400">No communications yet.</p>}
              {detail.communications.map((c) => (
                <div key={c.id} className="bg-gray-50 rounded-lg p-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">{c.subject || 'Note'}</span>
                    <span className="text-xs text-gray-400">{formatDate(c.createdAt)} - {c.user?.name}</span>
                  </div>
                  <p className="text-gray-600">{c.note}</p>
                </div>
              ))}
            </div>
            <form onSubmit={addComm} className="space-y-2 border-t pt-3">
              <Input placeholder="Subject" value={comm.subject} onChange={(e) => setComm({ ...comm, subject: e.target.value })} />
              <Textarea placeholder="Add a note..." value={comm.note} onChange={(e) => setComm({ ...comm, note: e.target.value })} required />
              <div className="text-right"><Button type="submit">Add Note</Button></div>
            </form>
          </div>
        )}
      </Modal>

      {/* Sales order */}
      <Modal open={soOpen} onClose={() => setSoOpen(false)} title="New Sales Order" wide>
        <form onSubmit={saveSO} className="space-y-3">
          <Select label="Customer" value={so.customerId} onChange={(e) => setSo({ ...so, customerId: e.target.value })} required>
            <option value="">Select</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <div className="space-y-2">
            <span className="text-sm font-medium text-gray-600">Items</span>
            {so.items.map((it, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-6">
                  <Select value={it.productId} onChange={(e) => setLine(i, 'productId', e.target.value)} required>
                    <option value="">Product</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} (stock {p.stockQty})</option>)}
                  </Select>
                </div>
                <div className="col-span-2"><Input type="number" placeholder="Qty" value={it.quantity} onChange={(e) => setLine(i, 'quantity', e.target.value)} /></div>
                <div className="col-span-3"><Input type="number" step="0.01" placeholder="Price" value={it.unitPrice} onChange={(e) => setLine(i, 'unitPrice', e.target.value)} /></div>
                <div className="col-span-1 text-right text-gray-400">{i + 1}</div>
              </div>
            ))}
            <Button type="button" variant="secondary" onClick={addLine}>+ Add item</Button>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setSoOpen(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>

      {/* Invoice */}
      <Modal open={invOpen} onClose={() => setInvOpen(false)} title="New Invoice">
        <form onSubmit={saveInvoice} className="space-y-3">
          <Select label="Customer" value={inv.customerId} onChange={(e) => setInv({ ...inv, customerId: e.target.value })} required>
            <option value="">Select</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Amount" type="number" step="0.01" value={inv.amount} onChange={(e) => setInv({ ...inv, amount: e.target.value })} required />
          <Input label="Due Date" type="date" value={inv.dueDate} onChange={(e) => setInv({ ...inv, dueDate: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setInvOpen(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!paymentTarget} onClose={() => setPaymentTarget(null)} title={`Record Payment - ${paymentTarget?.reference}`}>
        <form onSubmit={recordPayment} className="space-y-3">
          <div className="rounded-lg border border-ink-200 bg-ink-50 p-3 text-sm text-ink-600">
            Outstanding amount: <b className="text-ink-900">{money(Number(paymentTarget?.amount || 0) - Number(paymentTarget?.paidAmount || 0))}</b>
          </div>
          <Input
            label="Payment Amount"
            type="number"
            step="0.01"
            min="0"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPaymentTarget(null)}>Cancel</Button>
            <Button type="submit" icon={CreditCard}>Record Payment</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete customer"
        message={`Delete ${deleteTarget?.name}? This removes the customer profile and cannot be undone.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
