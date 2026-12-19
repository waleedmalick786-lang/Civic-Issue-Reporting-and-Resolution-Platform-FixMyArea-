'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { categoryService } from '@/services/categoryService';
import { IssueCategory } from '@/types';
import { Input, Textarea, Button } from '@/components/forms/FormControls';
import { Modal } from '@/components/common/Modal';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { FolderTree, Plus, Pencil, Trash2, Power } from 'lucide-react';

export default function ManageCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<IssueCategory | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | number | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#0D9488');

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await categoryService.getCategories(true);
      setCategories(data);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Unable to load issue categories.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setColor('#0D9488');
    setIsOpen(true);
  };

  const openEditModal = (cat: IssueCategory) => {
    setEditingCategory(cat);
    setName(cat.name);
    setDescription(cat.description);
    setColor(cat.color || '#0D9488');
    setIsOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    setSubmitting(true);
    try {
      if (editingCategory) {
        const updated = await categoryService.updateCategory(editingCategory.id, {
          name: name.trim(),
          description: description.trim(),
          color,
        });
        setCategories((prev) => prev.map((c) => (String(c.id) === String(updated.id) ? updated : c)));
        showToast(`Category "${updated.name}" updated.`, 'success');
      } else {
        const created = await categoryService.createCategory({
          name: name.trim(),
          description: description.trim(),
          iconName: 'Layers',
          color,
        });
        setCategories((prev) => [...prev, created]);
        showToast(`Category "${created.name}" created.`, 'success');
      }
      setIsOpen(false);
      setEditingCategory(null);
      setName('');
      setDescription('');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save category.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (cat: IssueCategory) => {
    const nextActive = !(cat.isActive ?? true);
    setTogglingId(cat.id);
    try {
      const updated = await categoryService.toggleCategoryStatus(cat.id, nextActive);
      setCategories((prev) => prev.map((c) => (String(c.id) === String(updated.id) ? updated : c)));
      showToast(`Category "${updated.name}" ${updated.isActive ? 'activated' : 'deactivated'}.`, 'info');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update category status.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (cat: IssueCategory) => {
    setTogglingId(cat.id);
    try {
      await categoryService.deleteCategory(cat.id);
      setCategories((prev) => prev.filter((c) => String(c.id) !== String(cat.id)));
      showToast(`Category "${cat.name}" deleted.`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Unable to delete category.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Issue Categories..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Taxonomy Control</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Issue Categories</h1>
          <p className="text-sm text-slate-600">Define issue types for citizen reporting and departmental routing.</p>
        </div>

        <Button onClick={openCreateModal} variant="secondary" icon={<Plus className="w-4 h-4" />}>
          Add Category
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <Button type="button" variant="outline" onClick={loadCategories}>
            Retry
          </Button>
        </div>
      )}

      {!error && categories.length === 0 ? (
        <EmptyState
          title="No Issue Categories Found"
          description="Create your first category so citizens can classify civic complaints."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const isActive = cat.isActive ?? true;
            const isBusy = String(togglingId) === String(cat.id);
            return (
              <div
                key={cat.id}
                className={`bg-white p-6 rounded-3xl border shadow-xs flex flex-col justify-between gap-4 ${
                  isActive ? 'border-slate-200/80' : 'border-slate-200 opacity-75'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shrink-0"
                        style={{ backgroundColor: cat.color || '#1E293B' }}
                      >
                        <FolderTree className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">{cat.name}</h3>
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          ID #{cat.id} · {cat.activeIssuesCount ?? 0} Active
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{cat.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(cat)}
                    disabled={isBusy}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(cat)}
                    disabled={isBusy}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 ${
                      isActive
                        ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                        : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" /> {isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    disabled={isBusy}
                    className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={editingCategory ? 'Edit Issue Category' : 'Create New Issue Category'}
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <Input label="Category Name *" value={name} onChange={(e) => setName(e.target.value)} required />
          <Textarea label="Category Description *" value={description} onChange={(e) => setDescription(e.target.value)} required />
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Badge Accent Color</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-10 w-20 rounded-lg border border-slate-200 cursor-pointer bg-white p-1"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" isLoading={submitting}>
              {editingCategory ? 'Update Category' : 'Save Category'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
