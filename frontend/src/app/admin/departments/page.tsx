'use client';

import React, { useState, useEffect } from 'react';
import { departmentService } from '@/services/departmentService';
import { Department } from '@/types';
import { Input, Button } from '@/components/forms/FormControls';
import { Modal } from '@/components/common/Modal';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { Building2, Plus } from 'lucide-react';

export default function ManageDepartmentsPage() {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [headName, setHeadName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    async function loadDepartments() {
      try {
        setLoading(true);
        const data = await departmentService.getDepartments();
        setDepartments(data);
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Unable to load departments.', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadDepartments();
  }, [showToast]);

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await departmentService.createDepartment({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        headName: headName.trim() || undefined,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      setDepartments((prev) => [...prev, created]);
      showToast(`Department ${created.name} added successfully.`, 'success');
      setIsOpen(false);
      setName('');
      setCode('');
      setHeadName('');
      setEmail('');
      setPhone('');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to create department.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Departments..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Department Governance</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Departments</h1>
          <p className="text-sm text-slate-600">Configure municipal sectors, heads of department, and workforce allocation.</p>
        </div>

        <Button onClick={() => setIsOpen(true)} variant="primary" icon={<Plus className="w-4 h-4" />}>
          Add Department
        </Button>
      </div>

      {departments.length === 0 ? (
        <EmptyState
          title="No Departments Configured"
          description="Create your first municipal department to assign officers and field workers."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {departments.map((dept) => (
            <div key={dept.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center font-bold">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg leading-tight">{dept.name}</h3>
                    <span className="text-xs font-mono font-bold text-teal-700">{dept.code}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Head of Department</span>
                  <span className="font-bold text-slate-900">{dept.headName || 'Unassigned'}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Active Workforce</span>
                  <span className="font-bold text-teal-700">
                    {dept.activeOfficersCount ?? 0} Officers · {dept.activeWorkersCount ?? 0} Workers
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{dept.activeIssuesCount ?? 0} Active Issues</span>
                <span className="text-emerald-700 font-bold">{dept.resolvedIssuesCount ?? 0} Resolved</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create New Department">
        <form onSubmit={handleAddDept} className="space-y-4">
          <Input label="Department Name *" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Roads & Infrastructure" required />
          <Input label="Department Code *" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. ROADS" required />
          <Input label="Department Head Name" value={headName} onChange={(e) => setHeadName(e.target.value)} placeholder="e.g. Sarah Jenkins" />
          <Input label="Department Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="roads@fixmyarea.gov" />
          <Input label="Department Phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 800 555 0100" />
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Save Department
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
