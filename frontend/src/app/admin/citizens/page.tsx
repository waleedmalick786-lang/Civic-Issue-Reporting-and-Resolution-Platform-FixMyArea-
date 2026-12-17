'use client';

import React, { useState } from 'react';
import { MOCK_USERS } from '@/mock-data';
import { DataTable } from '@/components/tables/DataTable';
import { Input, Button } from '@/components/forms/FormControls';
import { ConfirmationModal, Modal } from '@/components/common/Modal';
import { useToast } from '@/context/ToastContext';
import { Search, UserPlus, ShieldAlert, CheckCircle, Ban } from 'lucide-react';
import { User } from '@/types';

export default function ManageCitizensPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isBanModalOpen, setIsBanModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleBanUser = () => {
    if (selectedUser) {
      setUsers((prev) => prev.filter((u) => u.id !== selectedUser.id));
      showToast(`User ${selectedUser.name} suspended.`, 'warning');
      setSelectedUser(null);
    }
  };

  const handleAddCitizen = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: newName,
      email: newEmail,
      role: 'Citizen',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUsers([newUser, ...users]);
    showToast(`Citizen ${newName} created successfully.`, 'success');
    setIsAddModalOpen(false);
    setNewName('');
    setNewEmail('');
  };

  const columns = [
    { header: 'Name', accessorKey: 'name' as const },
    { header: 'Email Address', accessorKey: 'email' as const },
    {
      header: 'Role',
      cell: (row: User) => (
        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-700">
          {row.role}
        </span>
      ),
    },
    { header: 'Registered On', accessorKey: 'createdAt' as const },
    {
      header: 'Actions',
      cell: (row: User) => (
        <button
          onClick={() => {
            setSelectedUser(row);
            setIsBanModalOpen(true);
          }}
          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
          title="Suspend User"
        >
          <Ban className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">User Administration</span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Citizens</h1>
          <p className="text-sm text-slate-600">Overview and user access governance for registered citizens.</p>
        </div>

        <Button onClick={() => setIsAddModalOpen(true)} variant="secondary" icon={<UserPlus className="w-4 h-4" />}>
          Add New Citizen
        </Button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search citizen by name or email..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm focus:outline-hidden"
          />
        </div>
      </div>

      <DataTable columns={columns} data={filteredUsers} keyExtractor={(u) => u.id} />

      {/* Ban Confirmation Modal */}
      <ConfirmationModal
        isOpen={isBanModalOpen}
        onClose={() => setIsBanModalOpen(false)}
        onConfirm={handleBanUser}
        title="Suspend Citizen Account"
        message={`Are you sure you want to suspend account for ${selectedUser?.name}? They will lose access to report complaints.`}
      />

      {/* Add Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Register Citizen Account">
        <form onSubmit={handleAddCitizen} className="space-y-4">
          <Input label="Full Name" value={newName} onChange={(e) => setNewName(e.target.value)} required />
          <Input label="Email Address" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
