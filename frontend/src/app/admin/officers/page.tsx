'use client';

import React, { useState } from 'react';
import { MOCK_USERS, MOCK_DEPARTMENTS } from '@/mock-data';
import { DataTable } from '@/components/tables/DataTable';
import { Input, Select, Button } from '@/components/forms/FormControls';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/context/ToastContext';
import { UserCheck, Plus, Search } from 'lucide-react';
import { User } from '@/types';

export default function ManageOfficersPage() {
  const { showToast } = useToast();
  const [officers, setOfficers] = useState<User[]>(
    MOCK_USERS.filter((u) => u.role === 'DepartmentOfficer' || u.role === 'SuperAdmin')
  );
  const [isOpen, setIsOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [deptId, setDeptId] = useState(MOCK_DEPARTMENTS[0].id);

  const handleAddOfficer = (e: React.FormEvent) => {
    e.preventDefault();
    const dept = MOCK_DEPARTMENTS.find((d) => d.id === deptId);
    const newOfficer: User = {
      id: `officer-${Date.now()}`,
      name,
      email,
      role: 'DepartmentOfficer',
      departmentId: deptId,
      departmentName: dept?.name,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setOfficers([...officers, newOfficer]);
    showToast(`Department Officer ${name} created.`, 'success');
    setIsOpen(false);
    setName('');
    setEmail('');
  };

  const columns = [
    { header: 'Officer Name', accessorKey: 'name' as const },
    { header: 'Email', accessorKey: 'email' as const },
    {
      header: 'Department',
      cell: (row: User) => (
        <span className="text-xs font-bold text-navy-900 bg-slate-100 px-2.5 py-1 rounded-lg">
          {row.departmentName || 'Super Administration'}
        </span>
      ),
    },
    { header: 'Appointed Date', accessorKey: 'createdAt' as const },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Personnel Management</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Department Officers</h1>
          <p className="text-sm text-slate-600">Assign officers to municipal departments to review citizen complaints.</p>
        </div>

        <Button onClick={() => setIsOpen(true)} variant="secondary" icon={<Plus className="w-4 h-4" />}>
          Appoint Officer
        </Button>
      </div>

      <DataTable columns={columns} data={officers} keyExtractor={(o) => o.id} />

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Appoint Department Officer">
        <form onSubmit={handleAddOfficer} className="space-y-4">
          <Input label="Officer Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Select
            label="Assigned Department"
            value={deptId}
            onChange={(e) => setDeptId(e.target.value)}
            options={MOCK_DEPARTMENTS.map((d) => ({ value: d.id, label: d.name }))}
          />
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save Officer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
