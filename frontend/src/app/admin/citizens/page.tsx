'use client';

import React, { useState, useEffect } from 'react';
import { userService, AdminUserItem } from '@/services/userService';
import { DataTable } from '@/components/tables/DataTable';
import { ConfirmationModal } from '@/components/common/Modal';
import { LoadingSpinner, EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { Search, Ban, CheckCircle } from 'lucide-react';

export default function ManageCitizensPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  useEffect(() => {
    async function loadCitizens() {
      try {
        setLoading(true);
        const data = await userService.getUsers('Citizen', undefined, true);
        setUsers(data);
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Unable to load citizens.', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadCitizens();
  }, [showToast]);

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggleStatus = async () => {
    if (!selectedUser) return;
    const nextActive = !selectedUser.isActive;
    try {
      await userService.updateUserStatus(selectedUser.id, nextActive);
      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? { ...u, isActive: nextActive } : u))
      );
      showToast(
        `Citizen ${selectedUser.fullName} ${nextActive ? 'reactivated' : 'suspended'}.`,
        nextActive ? 'success' : 'warning'
      );
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update user status.', 'error');
    } finally {
      setSelectedUser(null);
    }
  };

  const columns = [
    { header: 'Name', accessorKey: 'fullName' as const },
    { header: 'Email Address', accessorKey: 'email' as const },
    {
      header: 'Status',
      cell: (row: AdminUserItem) => (
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-md ${
            row.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {row.isActive ? 'Active' : 'Suspended'}
        </span>
      ),
    },
    {
      header: 'Registered On',
      cell: (row: AdminUserItem) => (
        <span className="text-xs text-slate-600">{new Date(row.createdAt).toLocaleDateString()}</span>
      ),
    },
    {
      header: 'Actions',
      cell: (row: AdminUserItem) => (
        <button
          onClick={() => {
            setSelectedUser(row);
            setIsStatusModalOpen(true);
          }}
          className={`p-1.5 rounded-lg transition-colors ${
            row.isActive ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-600 hover:bg-emerald-50'
          }`}
          title={row.isActive ? 'Suspend User' : 'Reactivate User'}
        >
          {row.isActive ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
        </button>
      ),
    },
  ];

  if (loading) {
    return <LoadingSpinner label="Loading Registered Citizens..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-700">User Administration</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Citizens</h1>
        <p className="text-sm text-slate-600">Overview and account access governance for registered citizens.</p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search citizen by name or email..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:border-teal-700"
          />
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <EmptyState title="No Citizens Found" description="No registered citizens match your search." />
      ) : (
        <DataTable columns={columns} data={filteredUsers} keyExtractor={(u) => u.id} />
      )}

      <ConfirmationModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        onConfirm={handleToggleStatus}
        title={selectedUser?.isActive ? 'Suspend Citizen Account' : 'Reactivate Citizen Account'}
        message={
          selectedUser?.isActive
            ? `Are you sure you want to suspend ${selectedUser?.fullName}? They will lose access to submit new complaints.`
            : `Reactivate account for ${selectedUser?.fullName}?`
        }
        variant={selectedUser?.isActive ? 'danger' : 'info'}
        confirmText={selectedUser?.isActive ? 'Suspend' : 'Reactivate'}
      />
    </div>
  );
}
