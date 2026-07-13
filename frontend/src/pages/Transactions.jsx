import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, FilePlus2, Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Badge, Button, Card, ConfirmDialog, Input, Modal, PageHeader, Select, Table, Textarea, formatDate, money } from '../components/ui';

const TXN_STATUSES = ['PENDING', 'IN_TRANSIT', 'AT_CUSTOMS', 'DELIVERED', 'CANCELLED'];
const DOC_TYPES = [
  ['COMMERCIAL_INVOICE', 'Commercial Invoice'],
  ['PACKING_LIST', 'Packing List'],
  ['BILL_OF_LADING', 'Bill of Lading'],
  ['CERTIFICATE_OF_ORIGIN', 'Certificate of Origin'],
  ['CUSTOMS_DECLARATION', 'Customs Declaration'],
];

const blank = {
  type: 'IMPORT', status: 'PENDING', value: '', hsCode: '', countryOrigin: '', countryDest: '',
  incoterm: '', dutyRate: '', carrier: '', trackingNo: '', notes: '', supplierId: '', customerId: '',
};

export default function Transactions() {
  const dispatch = useDispatch();
  const canEdit = ['ADMIN', 'MANAGER'].includes(useSelector((s) => s.auth.user?.role));
  const [txns, setTxns] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [filter, setFilter] = useState({ type: '', status: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(blank);
  const [docType, setDocType] = useState('COMMERCIAL_INVOICE');

  const load = () => {
    const params = {};
    if (filter.type) params.type = filter.type;
    if (filter.status) params.status = filter.status;
    api.get('/transactions', { params }).then((r) => setTxns(r.data));
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filter]);
  useEffect(() => {
    api.get('/suppliers').then((r) => setSuppliers(r.data));
    api.get('/customers').then((r) => setCustomers(r.data));
  }, []);

  const openNew = () => { setForm(blank); setFormOpen(true); };

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions', form);
      dispatch(addToast('Transaction created'));
      setFormOpen(false);
      load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Failed', 'error'));
    }
  };

  const setStatus = async (id, status) => {
    try {
      await api.put(`/transactions/${id}/status`, { status });
      dispatch(addToast('Status updated'));
      load();
    } catch (err) {
      dispatch(addToast('Failed', 'error'));
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/transactions/${deleteTarget.id}`);
      dispatch(addToast('Transaction deleted'));
      setDeleteTarget(null);
      load();
    } catch (err) {
      dispatch(addToast('Failed', 'error'));
    }
  };

  const viewDetail = (t) => api.get(`/transactions/${t.id}`).then((r) => setDetail(r.data));

  const genDoc = async () => {
    try {
      await api.post(`/transactions/${detail.id}/documents`, { type: docType });
      dispatch(addToast('Document generated'));
      viewDetail(detail);
    } catch (err) {
      dispatch(addToast('Failed', 'error'));
    }
  };

  const downloadDoc = (d) => {
    const token = localStorage.getItem('bms_token');
    fetch(`${import.meta.env.VITE_API_URL || '/api'}/transactions/documents/${d.id}/download`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = d.fileName;
        a.click();
        URL.revokeObjectURL(url);
      });
  };

  const cols = [
    { key: 'reference', label: 'Reference' },
    { key: 'type', label: 'Type', render: (r) => <Badge>{r.type}</Badge> },
    { key: 'party', label: 'Party', render: (r) => r.supplier?.name || r.customer?.name || '-' },
    { key: 'country', label: 'Country', render: (r) => r.countryOrigin || r.countryDest || '-' },
    { key: 'value', label: 'Value', render: (r) => money(r.value) },
    { key: 'status', label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'docs', label: 'Docs', render: (r) => r._count?.documents ?? 0 },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex items-center justify-end gap-1">
        <Button variant="ghost" size="sm" onClick={() => viewDetail(r)}>View</Button>
        {canEdit && (
          <Select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className="py-1 text-xs">
            {TXN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        )}
        {canEdit && <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600" onClick={() => setDeleteTarget(r)}>Delete</Button>}
      </div>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Import / Export Transactions"
        action={<Button onClick={openNew} icon={Plus}>New Transaction</Button>}
      />

      <Card>
        <div className="mb-4 flex gap-3">
          <Select value={filter.type} onChange={(e) => setFilter({ ...filter, type: e.target.value })} className="w-40">
            <option value="">All types</option>
            <option value="IMPORT">Import</option>
            <option value="EXPORT">Export</option>
          </Select>
          <Select value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })} className="w-44">
            <option value="">All statuses</option>
            {TXN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <span className="ml-auto self-center text-sm text-ink-500">{txns.length} transactions</span>
        </div>
        <Table columns={cols} rows={txns} />
      </Card>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="New Transaction" wide>
        <form onSubmit={save} className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="IMPORT">Import</option>
              <option value="EXPORT">Export</option>
            </Select>
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {TXN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
            <Input label="Value" type="number" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {form.type === 'IMPORT' ? (
              <>
                <Select label="Supplier" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
                  <option value="">Select</option>
                  {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
                <Input label="Country of Origin" value={form.countryOrigin} onChange={(e) => setForm({ ...form, countryOrigin: e.target.value })} />
              </>
            ) : (
              <>
                <Select label="Customer" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                  <option value="">Select</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
                <Input label="Destination Country" value={form.countryDest} onChange={(e) => setForm({ ...form, countryDest: e.target.value })} />
              </>
            )}
            <Input label="HS Code" value={form.hsCode} onChange={(e) => setForm({ ...form, hsCode: e.target.value })} />
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            <Input label="Incoterm" placeholder="FOB / CIF..." value={form.incoterm} onChange={(e) => setForm({ ...form, incoterm: e.target.value })} />
            <Input label="Duty Rate %" type="number" step="0.01" value={form.dutyRate} onChange={(e) => setForm({ ...form, dutyRate: e.target.value })} />
            <Input label="Carrier" value={form.carrier} onChange={(e) => setForm({ ...form, carrier: e.target.value })} />
            <Input label="Tracking No" value={form.trackingNo} onChange={(e) => setForm({ ...form, trackingNo: e.target.value })} />
          </div>
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.reference} wide>
        {detail && (
          <div className="space-y-4">
            <div className="grid gap-3 text-sm md:grid-cols-3">
              <div><span className="text-ink-500">Type:</span> <Badge>{detail.type}</Badge></div>
              <div><span className="text-ink-500">Status:</span> <Badge>{detail.status}</Badge></div>
              <div><span className="text-ink-500">Value:</span> {money(detail.value)}</div>
              <div><span className="text-ink-500">HS Code:</span> {detail.hsCode || '-'}</div>
              <div><span className="text-ink-500">Incoterm:</span> {detail.incoterm || '-'}</div>
              <div><span className="text-ink-500">Duty:</span> {detail.dutyRate != null ? `${detail.dutyRate}%` : '-'}</div>
              <div><span className="text-ink-500">Carrier:</span> {detail.carrier || '-'}</div>
              <div><span className="text-ink-500">Tracking:</span> {detail.trackingNo || '-'}</div>
              <div><span className="text-ink-500">Party:</span> {detail.supplier?.name || detail.customer?.name || '-'}</div>
            </div>
            {detail.notes && <p className="rounded-lg bg-ink-50 p-3 text-sm text-ink-600">{detail.notes}</p>}

            <div className="border-t border-ink-100 pt-3">
              <h4 className="mb-2 font-semibold text-ink-800">Trade Documents</h4>
              <div className="mb-3 flex gap-2">
                <Select value={docType} onChange={(e) => setDocType(e.target.value)} className="w-64">
                  {DOC_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </Select>
                <Button onClick={genDoc} icon={FilePlus2}>Generate PDF</Button>
              </div>
              <Table
                columns={[
                  { key: 'type', label: 'Type', render: (r) => r.type.replace(/_/g, ' ') },
                  { key: 'fileName', label: 'File' },
                  { key: 'generatedDate', label: 'Generated', render: (r) => formatDate(r.generatedDate) },
                  { key: 'dl', label: '', render: (r) => <Button variant="ghost" size="sm" icon={Download} onClick={() => downloadDoc(r)}>Download</Button> },
                ]}
                rows={detail.documents}
                empty="No documents generated yet."
              />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete transaction"
        message={`Delete ${deleteTarget?.reference}? This removes the shipment record and cannot be undone.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
