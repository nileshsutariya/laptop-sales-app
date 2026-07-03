'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';
import Modal from '@/components/Modal';
import FormField, { inputClass } from '@/components/FormField';
import api from '@/lib/api';

const emptyForm = { contactId: '', status: 'DRAFT', notes: '', items: [{ catalogItemId: '', quantity: 1 }] };

const statusColors = {
  DRAFT: 'bg-slate-500/20 text-slate-300',
  SENT: 'bg-brand-500/20 text-brand-300',
  ACCEPTED: 'bg-emerald-500/20 text-emerald-400',
  REJECTED: 'bg-red-500/20 text-red-400',
};

function QuotesContent() {
  const [quotes, setQuotes] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [q, c, k] = await Promise.all([
        api.get('/quotes', { params: { pageSize: 50 } }),
        api.get('/contacts', { params: { pageSize: 100 } }),
        api.get('/catalog', { params: { pageSize: 100 } }),
      ]);
      setQuotes(q.data.data);
      setContacts(c.data.data);
      setCatalog(k.data.data);
    } catch (err) {
      toast.error('Failed to load quotes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (q) => {
    setEditing(q);
    setForm({
      contactId: q.contactId,
      status: q.status,
      notes: q.notes || '',
      items: q.items.map((i) => ({ catalogItemId: i.catalogItemId, quantity: i.quantity })),
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateItem = (idx, field, value) => {
    const items = [...form.items];
    items[idx] = { ...items[idx], [field]: value };
    setForm({ ...form, items });
  };

  const addItemRow = () => setForm({ ...form, items: [...form.items, { catalogItemId: '', quantity: 1 }] });
  const removeItemRow = (idx) => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });

  const estimatedTotal = form.items.reduce((sum, i) => {
    const item = catalog.find((c) => c.id === i.catalogItemId);
    return sum + (item ? Number(item.price) * (Number(i.quantity) || 0) : 0);
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const payload = { ...form, items: form.items.filter((i) => i.catalogItemId) };
      if (editing) {
        await api.put(`/quotes/${editing.id}`, payload);
        toast.success('Quote updated');
      } else {
        await api.post('/quotes', payload);
        toast.success('Quote created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      const res = err.response?.data;
      if (res?.errors) {
        const fieldErrors = {};
        res.errors.forEach((e) => (fieldErrors[e.field] = e.message));
        setErrors(fieldErrors);
      } else {
        toast.error(res?.message || 'Save failed');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this quote?')) return;
    try {
      await api.delete(`/quotes/${id}`);
      toast.success('Quote deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white">Quotes</h1>
        <button onClick={openCreate} className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">
          + New Quote
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900 text-slate-400">
            <tr>
              <th className="px-4 py-3">Quote #</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-950">
            {loading && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">Loading...</td></tr>
            )}
            {!loading && quotes.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No quotes found</td></tr>
            )}
            {quotes.map((q) => (
              <tr key={q.id} className="hover:bg-slate-900/60">
                <td className="px-4 py-3 font-medium text-white">{q.quoteNumber}</td>
                <td className="px-4 py-3 text-slate-300">{q.contact?.firstName} {q.contact?.lastName}</td>
                <td className="px-4 py-3 text-slate-300">${Number(q.totalAmount).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded px-2 py-0.5 text-xs font-semibold ${statusColors[q.status]}`}>{q.status}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(q)} className="mr-3 text-brand-400 hover:text-brand-300">Edit</button>
                  <button onClick={() => handleDelete(q.id)} className="text-red-400 hover:text-red-300">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editing ? `Edit ${editing.quoteNumber}` : 'New Quote'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <FormField label="Contact" error={errors.contactId}>
            <select required className={inputClass} value={form.contactId} onChange={(e) => setForm({ ...form, contactId: e.target.value })}>
              <option value="">Select a contact...</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>{c.firstName} {c.lastName} — {c.company || c.email}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Status" error={errors.status}>
            <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="DRAFT">DRAFT</option>
              <option value="SENT">SENT</option>
              <option value="ACCEPTED">ACCEPTED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </FormField>

          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-slate-300">Line items</label>
            {form.items.map((item, idx) => (
              <div key={idx} className="mb-2 flex gap-2">
                <select
                  className={inputClass}
                  value={item.catalogItemId}
                  onChange={(e) => updateItem(idx, 'catalogItemId', e.target.value)}
                >
                  <option value="">Select laptop...</option>
                  {catalog.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} — ${Number(c.price).toFixed(2)}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  className={`${inputClass} w-24`}
                  value={item.quantity}
                  onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                />
                <button type="button" onClick={() => removeItemRow(idx)} className="px-2 text-red-400 hover:text-red-300">✕</button>
              </div>
            ))}
            <button type="button" onClick={addItemRow} className="text-sm text-brand-400 hover:text-brand-300">+ Add item</button>
            {errors.items && <p className="mt-1 text-xs text-red-400">{errors.items}</p>}
          </div>

          <FormField label="Notes" error={errors.notes}>
            <textarea className={inputClass} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </FormField>

          <div className="mb-4 flex items-center justify-between rounded-md border border-slate-700 bg-slate-800 px-3 py-2">
            <span className="text-sm text-slate-300">Estimated total</span>
            <span className="text-lg font-semibold text-accent-400">${estimatedTotal.toFixed(2)}</span>
          </div>

          <button type="submit" disabled={saving} className="w-full rounded-md bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50">
            {saving ? 'Saving...' : editing ? 'Update quote' : 'Create quote'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default function QuotesPage() {
  return (
    <ProtectedRoute>
      <QuotesContent />
    </ProtectedRoute>
  );
}
