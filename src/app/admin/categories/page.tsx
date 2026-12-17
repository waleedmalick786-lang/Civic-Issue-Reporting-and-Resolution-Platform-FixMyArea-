'use client';

import React, { useState } from 'react';
import { ISSUE_CATEGORIES } from '@/constants';
import { IssueCategory } from '@/types';
import { Input, Textarea, Button } from '@/components/forms/FormControls';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/context/ToastContext';
import { FolderTree, Plus, Layers } from 'lucide-react';

export default function ManageCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<IssueCategory[]>(ISSUE_CATEGORIES);
  const [isOpen, setIsOpen] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const newCat: IssueCategory = {
      id: `cat-${Date.now()}`,
      name,
      description,
      iconName: 'Layers',
      color: '#0D9488',
      activeIssuesCount: 0,
    };
    setCategories([...categories, newCat]);
    showToast(`Category "${name}" added!`, 'success');
    setIsOpen(false);
    setName('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Taxonomy Control</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Issue Categories</h1>
          <p className="text-sm text-slate-600">Define issue types for citizen reporting and departmental routing.</p>
        </div>

        <Button onClick={() => setIsOpen(true)} variant="secondary" icon={<Plus className="w-4 h-4" />}>
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: cat.color }}
              >
                <FolderTree className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">{cat.name}</h3>
                <span className="text-[10px] font-mono font-bold text-slate-400">{cat.id}</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{cat.description}</p>
          </div>
        ))}
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create New Issue Category">
        <form onSubmit={handleAddCategory} className="space-y-4">
          <Input label="Category Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Textarea label="Category Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save Category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
