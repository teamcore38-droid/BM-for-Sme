import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Trash2 } from 'lucide-react';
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
      dispatch(addToast('User saved')); setOpen(false); load();
    } catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };
  const remove = async () => {
    if (!deleteTarget) return;
    try { await api.delete(`/auth/users/${deleteTarget.id}`); dispatch(addToast('User deleted')); setDeleteTarget(null); load(); }
    catch (err) { dispatch(addToast(err.response?.data?.message || 'Failed', 'error')); }
  };
  const toggleActive = async (u) => {
    try { await api.put(`/auth/users/${u.id}`, { isActive: !u.isActive }); load(); }
    catch (err) { dispatch(addToast('Failed', 'error')); }
  };

  const cols = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (r) => <Badge>{r.role}</Badge> },
    { key: 'isActive', label: 'Active', render: (r) => (
      <button onClick={() => toggleActive(r)} className={r.isActive ? 'text-green-600' : 'text-gray-400'}>
        {r.isActive ? 'Active' : 'Disabled'}
      </button>
    ) },
    { key: 'actions', label: '', render: (r) => (
      <div className="flex gap-1 justify-end">
        <Button variant="ghost" onClick={() => openEdit(r)}>Edit</Button>
        <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600" onClick={() => setDeleteTarget(r)}>Delete</Button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="User Management"
        action={<Button onClick={openNew} icon={Plus}>New User</Button>}
      />
      <Card><Table columns={cols} rows={users} /></Card>

      <Modal open={open} onClose={() => setOpen(false)} title={current ? 'Edit User' : 'New User'}>
        <form onSubmit={save} className="space-y-3">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} disabled={!!current}
            onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label={current ? 'New Password (optional)' : 'Password'} type="password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} required={!current} />
          <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete user"
        message={`Delete ${deleteTarget?.name}? This account will no longer be able to access the system.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
