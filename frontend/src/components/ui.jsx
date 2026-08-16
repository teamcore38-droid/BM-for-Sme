import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AlertTriangle, X } from 'lucide-react';
import { removeToast } from '../features/uiSlice';

const cx = (...parts) => parts.filter(Boolean).join(' ');

export function Card({ title, eyebrow, action, children, className = '', compact = false }) {
  return (
    <section className={cx('bg-white rounded-lg border border-ink-200 shadow-sm', className)}>
      {(title || action || eyebrow) && (
        <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-5 py-4">
          <div>
            {eyebrow && <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">{eyebrow}</p>}
            {title && <h3 className="text-sm font-semibold text-ink-900">{title}</h3>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={compact ? 'p-3' : 'p-5'}>{children}</div>
    </section>
  );
}

export function Button({ children, variant = 'primary', size = 'md', icon: Icon, className = '', ...props }) {
  const styles = {
    primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 focus:ring-brand-200',
    secondary: 'border border-ink-200 bg-white text-ink-700 hover:bg-ink-50 focus:ring-ink-200',
    danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 focus:ring-red-200',
    ghost: 'bg-transparent text-ink-600 hover:bg-ink-100 focus:ring-ink-200',
    quiet: 'bg-ink-100 text-ink-700 hover:bg-ink-200 focus:ring-ink-200',
    emerald: 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 focus:ring-emerald-200',
  };
  const sizes = {
    sm: 'h-8 px-2.5 text-xs',
    md: 'h-9 px-3.5 text-sm',
    lg: 'h-10 px-4 text-sm',
    icon: 'h-9 w-9 p-0',
  };
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium transition focus:outline-none focus:ring-4 disabled:pointer-events-none disabled:opacity-50',
        styles[variant] || styles.primary,
        sizes[size],
        className
      )}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Input({ label, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-sm font-medium text-ink-700">{label}</span>}
      <input
        className={cx(
          'w-full rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none transition placeholder:text-ink-500 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-ink-100 disabled:text-ink-500',
          className
        )}
        {...props}
      />
    </label>
  );
}

export function Select({ label, children, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-sm font-medium text-ink-700">{label}</span>}
      <select
        className={cx(
          'w-full rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-ink-100',
          className
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, className = '', ...props }) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-sm font-medium text-ink-700">{label}</span>}
      <textarea
        className={cx(
          'min-h-24 w-full rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none transition placeholder:text-ink-500 focus:border-brand-500 focus:ring-4 focus:ring-brand-100',
          className
        )}
        {...props}
      />
    </label>
  );
}

const badgeColors = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  DRAFT: 'bg-ink-100 text-ink-700 ring-ink-200',
  APPROVED: 'bg-blue-50 text-blue-700 ring-blue-200',
  RECEIVED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  IN_TRANSIT: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
  AT_CUSTOMS: 'bg-amber-50 text-amber-800 ring-amber-300 font-semibold',
  DELIVERED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-red-50 text-red-700 ring-red-200',
  QUOTATION: 'bg-ink-100 text-ink-700 ring-ink-200',
  CONFIRMED: 'bg-blue-50 text-blue-700 ring-blue-200',
  FULFILLED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  PAID: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  UNPAID: 'bg-red-50 text-red-700 ring-red-200',
  PARTIAL: 'bg-amber-50 text-amber-700 ring-amber-200',
  OVERDUE: 'bg-red-50 text-red-700 ring-red-200',
  IMPORT: 'bg-sky-50 text-sky-700 ring-sky-200 font-semibold',
  EXPORT: 'bg-emerald-50 text-emerald-800 ring-emerald-300 font-semibold',
  LOW: 'bg-red-50 text-red-700 ring-red-200 font-bold',
  OK: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  ADMIN: 'bg-purple-50 text-purple-700 ring-purple-200',
  MANAGER: 'bg-blue-50 text-blue-700 ring-blue-200',
  STAFF: 'bg-ink-100 text-ink-700 ring-ink-200',
  LKCMB: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  LKHRI: 'bg-amber-50 text-amber-700 ring-amber-200',
  BIA: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
};

export function Badge({ children, className = '' }) {
  const color = badgeColors[children] || 'bg-ink-100 text-ink-700 ring-ink-200';
  return (
    <span className={cx('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset', color, className)}>
      {children}
    </span>
  );
}

export function Modal({ open, onClose, title, children, wide = false, footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4" onClick={onClose}>
      <div
        className={cx(
          'max-h-[90vh] w-full overflow-hidden rounded-lg bg-white shadow-2xl ring-1 ring-black/5',
          wide ? 'max-w-4xl' : 'max-w-lg'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink-100 bg-white px-5 py-4">
          <h3 className="text-base font-semibold text-ink-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[calc(90vh-8rem)] overflow-y-auto p-5">{children}</div>
        {footer && <div className="border-t border-ink-100 bg-ink-50 px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <div className="flex gap-4">
        <div className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600')}>
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm leading-6 text-ink-600">{message}</p>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>{cancelLabel}</Button>
        <Button type="button" variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

export function Table({ columns, rows = [], empty = 'No records found.' }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-ink-100">
      <table className="w-full text-sm">
        <thead className="bg-ink-50">
          <tr className="border-b border-ink-100 text-left text-xs font-semibold uppercase tracking-wide text-ink-500">
            {columns.map((c) => (
              <th key={c.key} className="whitespace-nowrap px-4 py-3">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100 bg-white">
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-ink-500">{empty}</td></tr>
          ) : (
            rows.map((row, i) => (
              <tr key={row.id ?? i} className="transition hover:bg-brand-50/40">
                {columns.map((c) => (
                  <td key={c.key} className="whitespace-nowrap px-4 py-3 text-ink-700">
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function Stat({ label, value, sub, accent = 'text-brand-700' }) {
  return (
    <div className="rounded-lg border border-ink-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-ink-500">{label}</p>
      <p className={cx('mt-2 text-2xl font-semibold', accent)}>{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-500">{sub}</p>}
    </div>
  );
}

export function PageHeader({ title, description, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink-900">{title}</h2>
        {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Toasts() {
  const toasts = useSelector((s) => s.ui.toasts);
  const dispatch = useDispatch();
  return (
    <div className="fixed bottom-4 right-4 z-[60] space-y-2">
      {toasts.map((t) => <Toast key={t.id} toast={t} onDone={() => dispatch(removeToast(t.id))} />)}
    </div>
  );
}

function Toast({ toast, onDone }) {
  useEffect(() => {
    const id = setTimeout(onDone, 3000);
    return () => clearTimeout(id);
  }, [onDone]);
  const color = toast.type === 'error' ? 'bg-red-600' : 'bg-ink-900';
  return <div className={cx(color, 'rounded-md px-4 py-2.5 text-sm text-white shadow-xl')}>{toast.message}</div>;
}

/** Formats a numeric value as Sri Lankan Rupees (Rs.) */
export const money = (n) =>
  'Rs. ' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Formats a numeric value as USD ($) */
export const moneyUSD = (n) =>
  '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Dual currency display (Rs. and approx USD) */
export const moneyDual = (n, rate = 305) => {
  const numVal = Number(n || 0);
  const usd = numVal / rate;
  return `Rs. ${numVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ($${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;
};

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB') : '-');
