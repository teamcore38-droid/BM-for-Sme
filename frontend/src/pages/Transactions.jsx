import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Anchor, Download, FileCheck, FilePlus2, Filter, Globe2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Badge, Button, Card, ConfirmDialog, Input, Modal, PageHeader, Select, Table, Textarea, formatDate, money, moneyUSD } from '../components/ui';

const TXN_STATUSES = ['PENDING', 'IN_TRANSIT', 'AT_CUSTOMS', 'DELIVERED', 'CANCELLED'];
const DOC_TYPES = [
  ['COMMERCIAL_INVOICE', 'Commercial Invoice (Sri Lanka EDB/TIN)'],
  ['PACKING_LIST', 'Freight Packing List (Net/Gross Wt)'],
  ['BILL_OF_LADING', 'Multimodal Bill of Lading (Colombo Port)'],
  ['CERTIFICATE_OF_ORIGIN', 'Certificate of Origin (Dept of Commerce)'],
  ['CUSTOMS_DECLARATION', 'Sri Lanka Customs CUSDEC (ASYCUDA)'],
];

const SRI_LANKAN_PORTS = [
  'Colombo Port (LKCMB)',
  'Hambantota International Port (LKHRI)',
  'Bandaranaike Intl Airport - Air Cargo (LKCMB-AIR)',
  'London Gateway / Southampton (UK)',
  'Port of Rotterdam (Netherlands)',
  'Port of New York / New Jersey (USA)',
  'Jebel Ali Port / Dubai (UAE)',
  'Port of Singapore (SGSIN)',
  'Port of Yokohama / Tokyo (Japan)',
  'Port of Hamburg (Germany)',
];

const SRI_LANKAN_COMMODITY_HS_PRESETS = [
  { label: 'Ceylon Black Tea FBOP/BOP (0902.40.00)', code: '0902.40.00' },
  { label: 'Ceylon Silver Tips / Green Tea (0902.10.00)', code: '0902.10.00' },
  { label: 'Pure Ceylon Alba Cinnamon (0906.11.00)', code: '0906.11.00' },
  { label: 'Ceylon Green Cardamom Jumbo (0908.31.00)', code: '0908.31.00' },
  { label: 'Ceylon Black Pepper FAQ (0904.11.00)', code: '0904.11.00' },
  { label: 'Virgin Coconut Oil Cold-Pressed (1513.11.00)', code: '1513.11.00' },
  { label: 'Coco Peat Hydroponic Blocks (5305.00.00)', code: '5305.00.00' },
  { label: 'Natural Ceylon Blue Sapphire (7103.91.00)', code: '7103.91.00' },
  { label: 'Ethical Cotton Apparel / Garments (6105.10.00)', code: '6105.10.00' },
  { label: 'Natural Crepe Rubber RSS-1 (4001.21.00)', code: '4001.21.00' },
  { label: 'Processing & Tea Machinery (8438.80.00)', code: '8438.80.00' },
  { label: 'Aroma-Barrier Master Sacks (4819.30.00)', code: '4819.30.00' },
];

const blank = {
  type: 'EXPORT', status: 'PENDING', value: '', hsCode: '0902.40.00', countryOrigin: 'Sri Lanka', countryDest: 'United Kingdom',
  incoterm: 'FOB Colombo Port (LKCMB)', dutyRate: '0.0', carrier: 'Maersk Line Lanka', trackingNo: '', notes: '', supplierId: '', customerId: '',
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
      dispatch(addToast('Sri Lankan trade transaction recorded'));
      setFormOpen(false);
      load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Failed to save transaction', 'error'));
    }
  };

  const setStatus = async (id, status) => {
    try {
      await api.put(`/transactions/${id}/status`, { status });
      dispatch(addToast(`Shipment status updated to ${status}`));
      load();
      if (detail && detail.id === id) {
        viewDetail({ id });
      }
    } catch (err) {
      dispatch(addToast('Failed to update status', 'error'));
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/transactions/${deleteTarget.id}`);
      dispatch(addToast('Transaction record deleted'));
      setDeleteTarget(null);
      load();
    } catch (err) {
      dispatch(addToast('Failed to delete transaction', 'error'));
    }
  };

  const viewDetail = (t) => api.get(`/transactions/${t.id}`).then((r) => setDetail(r.data));

  const genDoc = async () => {
    try {
      await api.post(`/transactions/${detail.id}/documents`, { type: docType });
      dispatch(addToast('Official trade PDF generated'));
      viewDetail(detail);
      load();
    } catch (err) {
      dispatch(addToast('Failed to generate PDF', 'error'));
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
    { key: 'reference', label: 'Consignment Ref', render: (r) => <span className="font-semibold text-ink-900">{r.reference}</span> },
    { key: 'type', label: 'Trade Flow', render: (r) => <Badge>{r.type}</Badge> },
    { key: 'party', label: 'Trade Partner', render: (r) => r.supplier?.name || r.customer?.name || '-' },
    { key: 'port', label: 'Route / Ports', render: (r) => (
      <span className="text-xs">
        {r.type === 'EXPORT' ? `LKCMB → ${r.countryDest || 'Global'}` : `${r.countryOrigin || 'Global'} → LKCMB`}
      </span>
    ) },
    { key: 'hsCode', label: 'HS Tariff', render: (r) => <span className="font-mono text-xs text-ink-600">{r.hsCode || '-'}</span> },
    { key: 'value', label: 'Declared Value', render: (r) => (
      <div>
        <span className="font-medium text-ink-900">{money(r.value)}</span>
        <span className="block text-[11px] text-ink-400">~{moneyUSD(Number(r.value || 0) / 305)}</span>
      </div>
    ) },
    { key: 'status', label: 'CUSDEC Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'docs', label: 'Compiled PDFs', render: (r) => (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-200">
        <FileCheck className="h-3.5 w-3.5" /> {r._count?.documents ?? 0} docs
      </span>
    ) },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex justify-end gap-1.5">
        <Button variant="secondary" size="sm" onClick={() => viewDetail(r)}>View & PDFs</Button>
        {canEdit && (
          <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(r)}>
            Delete
          </Button>
        )}
      </div>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Cross-Border Trade Desk & CUSDEC Documents"
        description="Manage Sri Lankan import-export consignments, customs clearance status, Incoterms, and automated statutory PDF compilations."
        action={canEdit && <Button icon={Plus} onClick={openNew}>Create Trade Consignment</Button>}
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-ink-500">
              <Filter className="h-3.5 w-3.5" /> Filters:
            </div>
            <select
              value={filter.type}
              onChange={(e) => setFilter({ ...filter, type: e.target.value })}
              className="rounded-md border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Trade Types (Export & Import)</option>
              <option value="EXPORT">Outbound Ceylon Exports</option>
              <option value="IMPORT">Inbound Cargo & Inputs</option>
            </select>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              className="rounded-md border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Shipment & Customs Statuses</option>
              {TXN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="text-xs text-ink-500">
            Showing <b>{txns.length}</b> trade records
          </div>
        </div>
      </Card>

      <Table columns={cols} rows={txns} empty="No trade consignments match the current filters." />

      {/* Create Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Record New Trade Consignment" wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Trade Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="EXPORT">EXPORT (Sri Lanka Outbound Produce)</option>
              <option value="IMPORT">IMPORT (Inbound Raw Materials / Machinery)</option>
            </Select>

            <Select label="Initial Shipment / CUSDEC Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {TXN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>

            {form.type === 'EXPORT' ? (
              <Select label="Consignee / Overseas Customer" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required>
                <option value="">Select overseas customer...</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.country})</option>)}
              </Select>
            ) : (
              <Select label="Shipper / Supplier" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} required>
                <option value="">Select supplier / estate...</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.country})</option>)}
              </Select>
            )}

            <Input
              label="Declared Value (LKR Rs.)"
              type="number"
              step="0.01"
              required
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              placeholder="e.g. 8500000.00"
            />

            <div>
              <label className="mb-1 block text-sm font-medium text-ink-700">Sri Lankan Commodity HS Tariff Code</label>
              <div className="flex gap-2">
                <input
                  className="w-full rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                  value={form.hsCode}
                  onChange={(e) => setForm({ ...form, hsCode: e.target.value })}
                  placeholder="e.g. 0902.40.00"
                />
              </div>
              <select
                className="mt-1 w-full text-xs text-ink-500 bg-ink-50 border border-ink-200 rounded p-1"
                onChange={(e) => e.target.value && setForm({ ...form, hsCode: e.target.value })}
              >
                <option value="">Quick Select Commodity HS Code...</option>
                {SRI_LANKAN_COMMODITY_HS_PRESETS.map((p) => (
                  <option key={p.code} value={p.code}>{p.label}</option>
                ))}
              </select>
            </div>

            <Input
              label="Incoterms / Delivery Rule"
              value={form.incoterm}
              onChange={(e) => setForm({ ...form, incoterm: e.target.value })}
              placeholder="e.g. FOB Colombo Port (LKCMB)"
            />

            <Input
              label="Country of Origin"
              value={form.countryOrigin}
              onChange={(e) => setForm({ ...form, countryOrigin: e.target.value })}
              placeholder="e.g. Sri Lanka"
            />

            <Input
              label="Destination Country"
              value={form.countryDest}
              onChange={(e) => setForm({ ...form, countryDest: e.target.value })}
              placeholder="e.g. United Kingdom"
            />

            <Input
              label="Assessed Duty / Tariff Rate (%)"
              type="number"
              step="0.1"
              value={form.dutyRate}
              onChange={(e) => setForm({ ...form, dutyRate: e.target.value })}
              placeholder="e.g. 0.0 for preferential GSP"
            />

            <Input
              label="Shipping Carrier / Vessel"
              value={form.carrier}
              onChange={(e) => setForm({ ...form, carrier: e.target.value })}
              placeholder="e.g. Maersk Line Lanka / MSC"
            />

            <Input
              label="Tracking / Bill of Lading No."
              value={form.trackingNo}
              onChange={(e) => setForm({ ...form, trackingNo: e.target.value })}
              placeholder="e.g. MSKU9048123"
            />
          </div>

          <Textarea
            label="Customs & Consignment Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Special packing notes, Tea Board inspection Lion logo cert, phytosanitary requirements, EDB Reg reference..."
          />

          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit">Save Consignment</Button>
          </div>
        </form>
      </Modal>

      {/* Transaction Details & PDF Generation Modal */}
      {detail && (
        <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={`Trade Consignment: ${detail.reference}`} wide>
          <div className="space-y-6">
            <div className="rounded-lg bg-ink-900 p-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge>{detail.type}</Badge>
                  <span className="text-xs text-slate-300">Filing Date: {formatDate(detail.date)}</span>
                </div>
                <h3 className="text-xl font-bold mt-1 text-white">{detail.reference}</h3>
                <p className="text-sm text-slate-300">
                  Trade Partner: <b>{detail.customer?.name || detail.supplier?.name || 'N/A'}</b> ({detail.countryDest || detail.countryOrigin || 'International'})
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Declared Value</p>
                <p className="text-2xl font-bold text-emerald-400">{money(detail.value)}</p>
                <p className="text-xs text-slate-300">Approx. {moneyUSD(Number(detail.value || 0) / 305)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-ink-50 p-4 rounded-lg border border-ink-200">
              <div>
                <span className="block text-ink-500 font-semibold uppercase">HS Tariff Code</span>
                <span className="font-mono font-bold text-ink-900">{detail.hsCode || '-'}</span>
              </div>
              <div>
                <span className="block text-ink-500 font-semibold uppercase">Incoterm</span>
                <span className="font-semibold text-ink-900">{detail.incoterm || 'FOB Colombo'}</span>
              </div>
              <div>
                <span className="block text-ink-500 font-semibold uppercase">Carrier / Vessel</span>
                <span className="font-semibold text-ink-900">{detail.carrier || '-'}</span>
              </div>
              <div>
                <span className="block text-ink-500 font-semibold uppercase">B/L / Tracking</span>
                <span className="font-mono font-semibold text-ink-900">{detail.trackingNo || '-'}</span>
              </div>
            </div>

            {/* Status Change */}
            <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-lg border border-ink-200">
              <span className="text-sm font-semibold text-ink-700">Update Customs & Shipment Status:</span>
              <div className="flex gap-1.5 flex-wrap">
                {TXN_STATUSES.map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatus(detail.id, st)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md border transition ${
                      detail.status === st
                        ? 'bg-ink-900 text-white border-ink-900 shadow-sm'
                        : 'bg-ink-50 text-ink-700 border-ink-200 hover:bg-ink-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* PDF Generation Section */}
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-ink-900 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Automated Sri Lankan Trade Document Compilation
                  </h4>
                  <p className="text-xs text-ink-600">
                    Compile certified PDFs conforming to Sri Lanka Customs ASYCUDA CUSDEC, EDB, and Department of Commerce regulations.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="flex-1 rounded-md border border-ink-300 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {DOC_TYPES.map(([val, lbl]) => (
                    <option key={val} value={val}>{lbl}</option>
                  ))}
                </select>
                <Button variant="primary" icon={FilePlus2} onClick={genDoc}>
                  Compile PDF Document
                </Button>
              </div>

              {/* Generated Documents List */}
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-700">Available Document Repository ({detail.documents?.length || 0})</p>
                {detail.documents?.length === 0 ? (
                  <p className="text-xs text-ink-500 italic">No trade documents generated yet. Select a document type above and click 'Compile PDF Document'.</p>
                ) : (
                  <div className="divide-y divide-ink-100 rounded-md border border-ink-200 bg-white">
                    {detail.documents?.map((d) => (
                      <div key={d.id} className="flex items-center justify-between p-3 text-xs">
                        <div>
                          <p className="font-bold text-ink-900">{d.type.replace(/_/g, ' ')}</p>
                          <p className="font-mono text-ink-500">{d.fileName}</p>
                          <p className="text-[11px] text-ink-400">Generated: {new Date(d.generatedDate).toLocaleString('en-GB')}</p>
                        </div>
                        <Button variant="secondary" size="sm" icon={Download} onClick={() => downloadDoc(d)}>
                          Download PDF
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Trade Consignment"
        message={`Are you sure you want to delete consignment ${deleteTarget?.reference}? This will also delete all associated trade PDFs and document logs.`}
        danger
        onConfirm={remove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
