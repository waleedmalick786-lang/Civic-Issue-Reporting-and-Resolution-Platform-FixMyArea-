'use client';

import React, { useState, useEffect } from 'react';
import { userService, AdminUserItem } from '@/services/userService';
import { departmentService } from '@/services/departmentService';
import { Department } from '@/types';
import { DataTable } from '@/components/tables/DataTable';
import { Input, Select, Button } from '@/components/forms/FormControls';
import { ConfirmationModal, Modal } from '@/components/common/Modal';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { Plus, Eye, EyeOff, Ban, CheckCircle } from 'lucide-react';

export default function ManageWorkersPage() {
  const { showToast } = useToast();
  const [workers, setWorkers] = useState<AdminUserItem[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [selectedWorker, setSelectedWorker] = useState<AdminUserItem | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [deptId, setDeptId] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [workerList, deptList] = await Promise.all([
          userService.getUsers('FieldWorker', undefined, true),
          departmentService.getDepartments(),
        ]);
        setWorkers(workerList);
        setDepartments(deptList);
        if (deptList.length > 0) {
          setDeptId(String(deptList[0].id));
        }
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Unable to load field workers or departments.', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [showToast]);

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptId) {
      showToast('Please create or select a department first.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const created = await userService.appointWorker({
        fullName: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        departmentId: Number(deptId),
        password,
      });
      setWorkers((prev) => [created, ...prev]);
      showToast(`Field Worker ${created.fullName} appointed.`, 'success');
      setIsOpen(false);
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to appoint field worker.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!selectedWorker) return;
    const nextActive = !selectedWorker.isActive;
    try {
      await userService.updateUserStatus(selectedWorker.id, nextActive);
      setWorkers((prev) =>
        prev.map((w) => (w.id === selectedWorker.id ? { ...w, isActive: nextActive } : w))
      );
      showToast(
        `Field Worker ${selectedWorker.fullName} ${nextActive ? 'reactivated' : 'suspended'}.`,
        nextActive ? 'success' : 'warning'
      );
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update worker status.', 'error');
    } finally {
      setSelectedWorker(null);
    }
  };

  const columns = [
    { header: 'Worker Name', accessorKey: 'fullName' as const },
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
      header: 'Availability',
      cell: (row: AdminUserItem) => (
        <span className="text-xs font-semibold text-slate-600">
          {row.workerStatus || 'Available'}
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
    {
      header: 'Actions',
      cell: (row: AdminUserItem) => (
        <button
          onClick={() => {
            setSelectedWorker(row);
            setIsStatusModalOpen(true);
          }}
          className={`p-1.5 rounded-lg transition-colors ${
            row.isActive ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-600 hover:bg-emerald-50'
          }`}
          title={row.isActive ? 'Suspend Worker' : 'Reactivate Worker'}
        >
          {row.isActive ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
        </button>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading Field Workers..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Workforce Management</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Field Workers</h1>
          <p className="text-sm text-slate-600">Appoint field workers to municipal departments and manage their active status.</p>
        </div>

        <Button onClick={() => setIsOpen(true)} variant="primary" icon={<Plus className="w-4 h-4" />}>
          Appoint Worker
        </Button>
      </div>

      {workers.length === 0 ? (
        <EmptyState
          title="No Field Workers Yet"
          description="Appoint a Field Worker so department officers can dispatch them to resolve issues."
        />
      ) : (
        <DataTable columns={columns} data={workers} keyExtractor={(w) => w.id} />
      )}

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Appoint Field Worker">
        <form onSubmit={handleAddWorker} className="space-y-4">
          <Input label="Worker Full Name *" value={name} onChange={(e) => setName(e.target.value)} required />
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
              Save Worker
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        onConfirm={handleToggleStatus}
        title={selectedWorker?.isActive ? 'Suspend Field Worker' : 'Reactivate Field Worker'}
        message={
          selectedWorker?.isActive
            ? `Are you sure you want to suspend ${selectedWorker?.fullName}? They will no longer be able to log in or receive tasks.`
            : `Reactivate field worker account for ${selectedWorker?.fullName}?`
        }
        variant={selectedWorker?.isActive ? 'danger' : 'info'}
        confirmText={selectedWorker?.isActive ? 'Suspend' : 'Reactivate'}
      />
    </div>
  );
}
