'use client';

import React, { useState, useEffect } from 'react';
import { userService, AdminUserItem } from '@/services/userService';
import { departmentService } from '@/services/departmentService';
import { Department } from '@/types';
import { DataTable } from '@/components/tables/DataTable';
import { Input, Select, Button } from '@/components/forms/FormControls';
import { Modal } from '@/components/common/Modal';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { Plus, Eye, EyeOff } from 'lucide-react';

export default function ManageOfficersPage() {
  const { showToast } = useToast();
  const [officers, setOfficers] = useState<AdminUserItem[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [deptId, setDeptId] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [officerList, deptList] = await Promise.all([
          userService.getUsers('DepartmentOfficer'),
          departmentService.getDepartments(),
        ]);
        setOfficers(officerList);
        setDepartments(deptList);
        if (deptList.length > 0) {
          setDeptId(String(deptList[0].id));
        }
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Unable to load officers or departments.', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [showToast]);

  const handleAddOfficer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptId) {
      showToast('Please create or select a department first.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const created = await userService.appointOfficer({
        fullName: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        departmentId: Number(deptId),
        password,
      });
      setOfficers((prev) => [created, ...prev]);
      showToast(`Department Officer ${created.fullName} appointed.`, 'success');
      setIsOpen(false);
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to appoint officer.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { header: 'Officer Name', accessorKey: 'fullName' as const },
    { header: 'Email', accessorKey: 'email' as const },
    {
      header: 'Department',
      cell: (row: AdminUserItem) => (
        <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
          {row.departmentName || 'Unassigned'}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (row: AdminUserItem) => (
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
            row.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {row.isActive ? 'Active' : 'Suspended'}
        </span>
      ),
    },
    {
      header: 'Appointed Date',
      cell: (row: AdminUserItem) => (
        <span className="text-xs text-slate-600">{new Date(row.createdAt).toLocaleDateString()}</span>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading Department Officers..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Personnel Management</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Department Officers</h1>
          <p className="text-sm text-slate-600">Assign officers to municipal departments to review citizen complaints.</p>
        </div>

        <Button onClick={() => setIsOpen(true)} variant="primary" icon={<Plus className="w-4 h-4" />}>
          Appoint Officer
        </Button>
      </div>

      {officers.length === 0 ? (
        <EmptyState
          title="No Department Officers Yet"
          description="Appoint a Department Officer so they can review and dispatch incoming complaints."
        />
      ) : (
        <DataTable columns={columns} data={officers} keyExtractor={(o) => o.id} />
      )}

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Appoint Department Officer">
        <form onSubmit={handleAddOfficer} className="space-y-4">
          <Input label="Officer Full Name *" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Email Address *" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Phone Number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input
            label="Initial Password *"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
          />
          <Select
            label="Assigned Department *"
            value={deptId}
            onChange={(e) => setDeptId(e.target.value)}
            options={
              departments.length > 0
                ? departments.map((d) => ({ value: String(d.id), label: d.name }))
                : [{ value: '', label: 'No departments available' }]
            }
          />
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting} disabled={departments.length === 0}>
              Save Officer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
