'use client';

import React, { useState } from 'react';
import { MOCK_DEPARTMENTS } from '@/mock-data';
import { Department } from '@/types';
import { Input, Button } from '@/components/forms/FormControls';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/context/ToastContext';
import { Building2, Plus, Users, CheckCircle2, Phone, Mail } from 'lucide-react';

export default function ManageDepartmentsPage() {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState<Department[]>(MOCK_DEPARTMENTS);
  const [isOpen, setIsOpen] = useState(false);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [headName, setHeadName] = useState('');

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    const newDept: Department = {
      id: `dept-${Date.now()}`,
      name,
      code,
      headName,
      email: `${code.toLowerCase()}@fixmyarea.gov`,
      phone: '+1 800 555 0000',
      activeOfficersCount: 2,
      activeWorkersCount: 8,
      activeIssuesCount: 0,
      resolvedIssuesCount: 0,
    };
    setDepartments([...departments, newDept]);
    showToast(`Department ${name} added successfully.`, 'success');
    setIsOpen(false);
    setName('');
    setCode('');
    setHeadName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Department Governance</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Departments</h1>
          <p className="text-sm text-slate-600">Configure municipal sectors, heads of department, and workforce allocation.</p>
        </div>

        <Button onClick={() => setIsOpen(true)} variant="secondary" icon={<Plus className="w-4 h-4" />}>
          Add Department
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {departments.map((dept) => (
          <div key={dept.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg leading-tight">{dept.name}</h3>
                  <span className="text-xs font-mono font-bold text-teal-600">{dept.code}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Head of Department</span>
                <span className="font-bold text-slate-900">{dept.headName}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Active Workers</span>
                <span className="font-bold text-teal-700">{dept.activeWorkersCount} Field Workers</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>{dept.activeIssuesCount} Active Issues</span>
              <span className="text-emerald-600 font-bold">{dept.resolvedIssuesCount} Resolved</span>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create New Department">
        <form onSubmit={handleAddDept} className="space-y-4">
          <Input label="Department Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Department Code" value={code} onChange={(e) => setCode(e.target.value)} required />
          <Input label="Department Head Name" value={headName} onChange={(e) => setHeadName(e.target.value)} required />
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save Department
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
