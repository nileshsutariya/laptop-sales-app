'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';
import Modal from '@/components/Modal';
import FormField, { inputClass } from '@/components/FormField';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

const emptyForm = { barcode: '', name: '', price: '', description: '', imageUrl: '', rating: 0, stock: 0 };

function Stars({ rating }) {
  return (
    <span className="text-accent-400">
      {'★'.repeat(Math.round(rating))}
      <span className="text-slate-700">{'★'.repeat(5 - Math.round(rating))}</span>
      <span className="ml-1 text-xs text-slate-400">({rating.toFixed(1)})</span>
    </span>
  );
}

function CatalogContent() {
  const { user } = useAuth();
  const isAdmin = user.role === 'ADMIN';
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/catalog', { params: { search, pageSize: 50 } });
      setItems(data.data);
    } catch (err) {
      toast.error('Failed to load catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      barcode: item.barcode,
      name: item.name,
      price: item.price,
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      rating: item.rating,
      stock: item.stock,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (editing) {
        await api.put(`/catalog/${editing.id}`, form);
        toast.success('Item updated');
      } else {
        await api.post('/catalog', form);
        toast.success('Item created');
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
    if (!confirm('Delete this catalog item?')) return;
    try {
      await api.delete(`/catalog/${id}`);
      toast.success('Item deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-white">Laptop Catalog</h1>
        <div className="flex gap-3">
          <input
            placeholder="Search catalog..."
            className={`${inputClass} w-64`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {isAdmin && (
            <button onClick={openCreate} className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">
              + New Item
            </button>
          )}
        </div>
      </div>

      {loading && <p className="text-slate-500">Loading...</p>}
      {!loading && items.length === 0 && <p className="text-slate-500">No catalog items found</p>}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            <div className="relative h-40 w-full bg-slate-800">
              {item.imageUrl && (
                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" unoptimized />
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-white">{item.name}</h3>
                <span className="text-lg font-bold text-accent-400">${Number(item.price).toFixed(2)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">Barcode: {item.barcode} · Stock: {item.stock}</p>
              <p className="mt-2 line-clamp-2 text-sm text-slate-400">{item.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <Stars rating={item.rating} />
                {isAdmin && (
                  <div className="flex gap-3 text-sm">
                    <button onClick={() => openEdit(item)} className="text-brand-400 hover:text-brand-300">Edit</button>
                    <button onClick={() => handleDelete(item.id)} className="text-red-400 hover:text-red-300">Delete</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit Item' : 'New Catalog Item'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Barcode" error={errors.barcode}>
              <input required className={inputClass} value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} />
            </FormField>
            <FormField label="Price ($)" error={errors.price}>
              <input type="number" step="0.01" required className={inputClass} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Name" error={errors.name}>
            <input required className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>
          <FormField label="Description" error={errors.description}>
            <textarea className={inputClass} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
          <FormField label="Image URL" error={errors.imageUrl}>
            <input className={inputClass} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Rating (0-5)" error={errors.rating}>
              <input type="number" min="0" max="5" step="0.1" className={inputClass} value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
            </FormField>
            <FormField label="Stock" error={errors.stock}>
              <input type="number" min="0" className={inputClass} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </FormField>
          </div>
          <button type="submit" disabled={saving} className="mt-2 w-full rounded-md bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50">
            {saving ? 'Saving...' : editing ? 'Update item' : 'Create item'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <ProtectedRoute>
      <CatalogContent />
    </ProtectedRoute>
  );
}
