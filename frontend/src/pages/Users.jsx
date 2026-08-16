import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import api from '../api/client';
import { addToast } from '../features/uiSlice';
import { Card, Button, Input, Select, Table, Badge, Modal, ConfirmDialog, PageHeader } from '../components/ui';

const blank = { name: '', email: '', password: '', role: 'STAFF' };
const ROLES = ['ADMIN', 'MANAGER', 'STAFF'];

export default function Users() {
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(blank);
  const [current, setCurrent] = useState(null);

  const load = () => api.get('/auth/users').then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(blank); setCurrent(null); setOpen(true); };
  const openEdit = (u) => { setForm({ name: u.name, email: u.email, password: '', role: u.role }); setCurrent(u); setOpen(true); };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (current) await api.put(`/auth/users/${current.id}`, { name: form.name, role: form.role, password: form.password || undefined });
      else await api.post('/auth/register', form);
      dispatch(addToast(current ? 'User updated' : 'User account created'));
      setOpen(false);
      load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Failed to save user', 'error'));
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/auth/users/${deleteTarget.id}`);
      dispatch(addToast('User account deleted'));
      setDeleteTarget(null);
      load();
    } catch (err) {
      dispatch(addToast(err.response?.data?.message || 'Failed to delete user', 'error'));
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.put(`/auth/users/${u.id}`, { isActive: !u.isActive });
      load();
      dispatch(addToast(`User ${!u.isActive ? 'activated' : 'deactivated'}`));
    } catch (err) {
      dispatch(addToast('Failed to update status', 'error'));
    }
  };

  const cols = [
    { key: 'name', label: 'Full Name', render: (r) => <span className="font-semibold text-ink-900">{r.name}</span> },
    { key: 'email', label: 'Work Email Address' },
    { key: 'role', label: 'Access Role', render: (r) => <Badge>{r.role}</Badge> },
    { key: 'isActive', label: 'Status', render: (r) => (
      <button
        onClick={() => toggleActive(r)}
        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
          r.isActive ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-ink-100 text-ink-500 hover:bg-ink-200'
        }`}
      >
        {r.isActive ? 'Active' : 'Disabled'}
      </button>
    ) },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex gap-1 justify-end">
        <Button variant="secondary" size="sm" onClick={() => openEdit(r)}>Edit</Button>
        <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(r)}>Delete</Button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="User Access & Security Administration"
        description="Manage organizational accounts, role-based access control (RBAC), and authentication permissions."
        action={<Button onClick={openNew} icon={UserPlus}>Add New User</Button>}
      />
      <Card><Table columns={cols} rows={users} /></Card>

      <Modal open={open} onClose={() => setOpen(false)} title={current ? 'Edit User Profile' : 'Create User Account'}>
        <form onSubmit={save} className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Priyantha Jayasuriya" />
          <Input label="Work Email Address" type="email" value={form.email} disabled={!!current}
            onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="e.g. p.jayasuriya@bms.lk" />
          <Input label={current ? 'New Password (leave blank to keep current)' : 'Password'} type="password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} required={!current} placeholder="••••••••" />
          <Select label="Role Assignment" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {ROLES.map((r) => <option key={r} value={r}>{r} ({r === 'ADMIN' ? 'Full Control' : r === 'MANAGER' ? 'Approvals & Reports' : 'Operations & Logging'})</option>)}
          </Select>
          <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{current ? 'Save Changes' : 'Create User'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete User Account"
        message={`Are you sure you want to delete ${deleteTarget?.name} (${deleteTarget?.email})? This user will lose all system access immediately.`}
        confirmLabel="Delete Account"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
