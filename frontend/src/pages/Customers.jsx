import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CreditCard, FileText, MessageSquare, Plus, ShoppingBag, Trash2, Users } from 'lucide-react';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Card, Button, Input, Select, Textarea, Table, Badge, Modal, ConfirmDialog, PageHeader, money, moneyUSD, formatDate } from '../components/ui';

const blank = { name: '', country: 'United Kingdom', contactName: '', email: '', phone: '', address: '', creditLimit: '', balance: '' };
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
      dispatch(addToast('Customer profile saved')); setEditOpen(false); loadCustomers();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Save failed', 'error')); }
  };
  const remove = async () => {
    if (!deleteTarget) return;
    try { await api.delete(`/customers/${deleteTarget.id}`); dispatch(addToast('Customer profile deleted')); setDeleteTarget(null); loadCustomers(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Delete failed', 'error')); }
  };
  const viewDetail = (c) => api.get(`/customers/${c.id}`).then((r) => setDetail(r.data));

  const addComm = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/customers/${detail.id}/communications`, comm);
      setComm({ subject: '', note: '' });
      viewDetail(detail);
      dispatch(addToast('Communication note recorded'));
    } catch (err) { dispatch(addToast('Failed to save communication note', 'error')); }
  };

  // Sales order
  const addLine = () => setSo({ ...so, items: [...so.items, { productId: '', quantity: 1, unitPrice: '' }] });
  const setLine = (i, key, val) => {
    const items = so.items.slice();
    items[i] = { ...items[i], [key]: val };
    if (key === 'productId') {
      const p = products.find((x) => x.id === Number(val));
      if (p) items[i].unitPrice = p.unitPrice;
    }
    setSo({ ...so, items });
  };
  const saveSO = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers/orders', so);
      dispatch(addToast('Sales order created'));
      setSoOpen(false);
      setSo({ customerId: '', items: [{ productId: '', quantity: 1, unitPrice: '' }] });
      loadSOs();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };
  const setSOStatus = async (id, status) => {
    try {
      await api.put(`/customers/orders/${id}/status`, { status });
      dispatch(addToast(status === 'FULFILLED' ? 'Order fulfilled & commodity stock deducted' : `Status updated to ${status}`));
      loadSOs();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };

  const saveInvoice = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers/invoices', inv);
      dispatch(addToast('Commercial Invoice generated'));
      setInvOpen(false);
      setInv({ customerId: '', amount: '', dueDate: '' });
      loadInvoices();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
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
      dispatch(addToast('Payment recorded successfully'));
      setPaymentTarget(null);
      setPaymentAmount('');
      loadInvoices();
      loadCustomers();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Payment recording failed', 'error')); }
  };

  const customerCols = [
    { key: 'name', label: 'Buyer / Customer', render: (r) => (
      <div>
        <p className="font-semibold text-ink-900">{r.name}</p>
        <p className="text-[11px] text-ink-500">{r.address || '-'}</p>
      </div>
    ) },
    { key: 'country', label: 'Destination Market', render: (r) => <span className="font-medium text-xs text-ink-700">{r.country || 'Global'}</span> },
    { key: 'contact', label: 'Contact', render: (r) => (
      <div>
        <p className="text-xs font-medium text-ink-900">{r.contactName || '-'}</p>
        <p className="text-[11px] text-ink-500">{r.email || r.phone || ''}</p>
      </div>
    ) },
    { key: 'creditLimit', label: 'Credit Limit', render: (r) => money(r.creditLimit) },
    { key: 'balance', label: 'Receivable Balance', render: (r) => (
      <span className={Number(r.balance) > 0 ? 'font-bold text-amber-700' : 'text-emerald-700'}>
        {money(r.balance)}
      </span>
    ) },
    { key: 'orders', label: 'Sales Orders', render: (r) => `${r._count?.salesOrders ?? 0} orders` },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex gap-1 justify-end">
        <Button variant="secondary" size="sm" onClick={() => viewDetail(r)}>Profile & Log</Button>
        {canEdit && <Button variant="ghost" size="sm" onClick={() => openEdit(r)}>Edit</Button>}
        {canEdit && <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(r)}>Delete</Button>}
      </div>
    ) },
  ];

  const soCols = [
    { key: 'reference', label: 'SO Reference', render: (r) => <span className="font-semibold text-ink-900">{r.reference}</span> },
    { key: 'customer', label: 'Buyer', render: (r) => r.customer?.name },
    { key: 'orderDate', label: 'Order Date', render: (r) => formatDate(r.orderDate) },
    { key: 'totalAmount', label: 'Order Total (LKR)', render: (r) => (
      <div>
        <span className="font-bold text-ink-900">{money(r.totalAmount)}</span>
        <span className="block text-[10px] text-ink-400">~{moneyUSD(Number(r.totalAmount || 0) / 305)}</span>
      </div>
    ) },
    { key: 'status', label: 'Fulfillment Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'actions', label: 'Action', render: (r) => canEdit && (
      <div className="flex items-center gap-1.5 justify-end">
        {r.status !== 'FULFILLED' && r.status !== 'CANCELLED' && (
          <Button variant="emerald" size="sm" onClick={() => setSOStatus(r.id, 'FULFILLED')}>
            Fulfill & Deduct Stock
          </Button>
        )}
        <select
          value={r.status}
          onChange={(e) => setSOStatus(r.id, e.target.value)}
          className="rounded border border-ink-200 bg-white px-2 py-1 text-xs font-medium text-ink-700 outline-none"
        >
          {SO_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    ) },
  ];

  const invCols = [
    { key: 'reference', label: 'Invoice No', render: (r) => <span className="font-semibold text-ink-900">{r.reference}</span> },
    { key: 'customer', label: 'Customer', render: (r) => r.customer?.name },
    { key: 'amount', label: 'Invoice Amount', render: (r) => money(r.amount) },
    { key: 'paidAmount', label: 'Settled', render: (r) => <span className="text-emerald-700 font-medium">{money(r.paidAmount)}</span> },
    { key: 'dueDate', label: 'Due Date', render: (r) => formatDate(r.dueDate) },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'actions', label: '', render: (r) => canEdit && r.status !== 'PAID' && (
      <Button variant="secondary" size="sm" icon={CreditCard} onClick={() => openPayment(r)}>Record Settlement</Button>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Sales & Global Invoicing"
        description="Overseas commodity buyers (UK, USA, UAE, Japan) and domestic distributors, sales order fulfillment, and invoicing."
        action={canEdit && (
          <div className="flex gap-2">
            <Button variant="secondary" icon={ShoppingBag} onClick={() => setSoOpen(true)}>New Sales Order</Button>
            <Button variant="secondary" icon={FileText} onClick={() => setInvOpen(true)}>Create Invoice</Button>
            <Button icon={Plus} onClick={openNew}>Add Customer</Button>
          </div>
        )}
      />

      <div className="flex gap-2 border-b border-ink-200 pb-2">
        <Button variant={tab === 'customers' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('customers')}>
          Customer Directory ({customers.length})
        </Button>
        <Button variant={tab === 'sos' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('sos')}>
          Sales Orders ({sos.length})
        </Button>
        <Button variant={tab === 'invoices' ? 'primary' : 'secondary'} size="sm" onClick={() => setTab('invoices')}>
          Invoices & Payments ({invoices.length})
        </Button>
      </div>

      {tab === 'customers' && <Table columns={customerCols} rows={customers} empty="No customer profiles found." />}
      {tab === 'sos' && <Table columns={soCols} rows={sos} empty="No sales orders recorded yet." />}
      {tab === 'invoices' && <Table columns={invCols} rows={invoices} empty="No customer invoices created yet." />}

      {/* Add/Edit Customer */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={current ? 'Edit Customer' : 'Add Buyer / Customer Profile'} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Customer / Company Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Harrods Fine Teas & Commodities" />
            <Input label="Destination Country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="e.g. United Kingdom" />
            <Input label="Contact Person" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="e.g. Lord Arthur Sterling" />
            <Input label="Email Address" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="e.g. procurement@harrodsfinefoods.co.uk" />
            <Input label="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="e.g. +44 20 7730 1234" />
            <Input label="Credit Limit (LKR Rs.)" type="number" step="0.01" value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: e.target.value })} placeholder="e.g. 35000000.00" />
          </div>
          <Input label="Billing / Delivery Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="e.g. 87-135 Brompton Rd, Knightsbridge, London, UK" />
          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">{current ? 'Save Changes' : 'Register Customer'}</Button>
          </div>
        </form>
      </Modal>

      {/* New Sales Order */}
      <Modal open={soOpen} onClose={() => setSoOpen(false)} title="Create Export / Sales Order" wide>
        <form onSubmit={saveSO} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Select Buyer / Customer" value={so.customerId} onChange={(e) => setSo({ ...so, customerId: e.target.value })} required>
              <option value="">Choose buyer...</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.country})</option>)}
            </Select>
          </div>

          <div className="space-y-3 border-t border-ink-100 pt-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-ink-900">Commodity Line Items</h4>
              <Button type="button" variant="secondary" size="sm" onClick={addLine}>Add Line Item</Button>
            </div>

            {so.items.map((line, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-ink-50 p-2.5 rounded-md border border-ink-200">
                <div className="col-span-6">
                  <Select value={line.productId} onChange={(e) => setLine(idx, 'productId', e.target.value)} required>
                    <option value="">Select commodity / product...</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                  </Select>
                </div>
                <div className="col-span-3">
                  <Input type="number" min="1" placeholder="Qty" value={line.quantity} onChange={(e) => setLine(idx, 'quantity', e.target.value)} required />
                </div>
                <div className="col-span-3">
                  <Input type="number" step="0.01" placeholder="Price (LKR)" value={line.unitPrice} onChange={(e) => setLine(idx, 'unitPrice', e.target.value)} required />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setSoOpen(false)}>Cancel</Button>
            <Button type="submit">Create Sales Order</Button>
          </div>
        </form>
      </Modal>

      {/* New Invoice */}
      <Modal open={invOpen} onClose={() => setInvOpen(false)} title="Issue Commercial Invoice">
        <form onSubmit={saveInvoice} className="space-y-4">
          <Select label="Buyer / Customer" value={inv.customerId} onChange={(e) => setInv({ ...inv, customerId: e.target.value })} required>
            <option value="">Choose customer...</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Invoice Amount (LKR Rs.)" type="number" step="0.01" required value={inv.amount} onChange={(e) => setInv({ ...inv, amount: e.target.value })} placeholder="e.g. 4200000.00" />
          <Input label="Payment Due Date" type="date" value={inv.dueDate} onChange={(e) => setInv({ ...inv, dueDate: e.target.value })} />
          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setInvOpen(false)}>Cancel</Button>
            <Button type="submit">Issue Invoice</Button>
          </div>
        </form>
      </Modal>

      {/* Record Payment */}
      <Modal open={Boolean(paymentTarget)} onClose={() => setPaymentTarget(null)} title={`Record Payment: ${paymentTarget?.reference}`}>
        <form onSubmit={recordPayment} className="space-y-4">
          <div className="rounded-lg bg-ink-50 p-3 text-xs border border-ink-200">
            <p>Invoice Total: <b>{money(paymentTarget?.amount)}</b></p>
            <p>Already Settled: <b>{money(paymentTarget?.paidAmount)}</b></p>
            <p className="text-amber-700 font-bold mt-1">
              Outstanding: {money(Number(paymentTarget?.amount || 0) - Number(paymentTarget?.paidAmount || 0))}
            </p>
          </div>
          <Input label="Payment Amount Received (LKR Rs.)" type="number" step="0.01" required value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} placeholder="e.g. 2000000.00" />
          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setPaymentTarget(null)}>Cancel</Button>
            <Button type="submit">Record Payment</Button>
          </div>
        </form>
      </Modal>

      {/* Customer Detail & Communication Log */}
      {detail && (
        <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={`Buyer Profile: ${detail.name}`} wide>
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg bg-ink-50 p-4 border border-ink-200">
                <p className="text-xs text-ink-500 font-semibold uppercase">Market / Country</p>
                <p className="text-lg font-bold text-ink-900 mt-1">{detail.country || 'Global'}</p>
              </div>
              <div className="rounded-lg bg-ink-50 p-4 border border-ink-200">
                <p className="text-xs text-ink-500 font-semibold uppercase">Credit Limit</p>
                <p className="text-lg font-bold text-ink-900 mt-1">{money(detail.creditLimit)}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-4 border border-amber-200">
                <p className="text-xs text-amber-700 font-semibold uppercase">Current Receivable</p>
                <p className="text-lg font-bold text-amber-900 mt-1">{money(detail.balance)}</p>
              </div>
            </div>

            {/* Communication Log */}
            <div className="rounded-lg border border-ink-200 p-4 bg-ink-50/50 space-y-4">
              <h4 className="text-sm font-semibold text-ink-900 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-brand-600" />
                Customer Communication & Compliance Audit Log
              </h4>

              <form onSubmit={addComm} className="space-y-3">
                <Input placeholder="Subject (e.g. Tea Board Lion Logo / Phytosanitary certificate)" value={comm.subject} onChange={(e) => setComm({ ...comm, subject: e.target.value })} />
                <Textarea placeholder="Note details..." required value={comm.note} onChange={(e) => setComm({ ...comm, note: e.target.value })} />
                <div className="flex justify-end">
                  <Button size="sm" type="submit">Add Log Entry</Button>
                </div>
              </form>

              <div className="space-y-2 pt-2">
                {detail.communications?.map((c) => (
                  <div key={c.id} className="rounded-md border border-ink-200 bg-white p-3 text-xs">
                    <div className="flex justify-between font-semibold text-ink-900">
                      <span>{c.subject || 'Note'}</span>
                      <span className="text-ink-400 font-normal">{new Date(c.createdAt).toLocaleString('en-GB')}</span>
                    </div>
                    <p className="mt-1 text-ink-700">{c.note}</p>
                    <p className="mt-1 text-[10px] text-ink-400">Logged by: {c.user?.name || 'Staff'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Customer Profile"
        message={`Are you sure you want to delete customer ${deleteTarget?.name}?`}
        danger
        onConfirm={remove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
