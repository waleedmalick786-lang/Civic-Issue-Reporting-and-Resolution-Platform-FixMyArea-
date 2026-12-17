'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Input, Button } from '@/components/forms/FormControls';
import { User, Mail, Phone, Lock, Save, ShieldCheck } from 'lucide-react';

export default function ProfileSettingsPage() {
  const { currentUser, role } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(currentUser?.name || 'Alex Johnson');
  const [email, setEmail] = useState(currentUser?.email || 'citizen@fixmyarea.com');
  const [phone, setPhone] = useState(currentUser?.phone || '+1 (555) 234-5678');
  const [loading, setLoading] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      showToast('Profile information updated successfully!', 'success');
    }, 500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Account Preferences</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Profile Settings</h1>
        <p className="text-sm text-slate-600">Manage your contact information and security details.</p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        {/* User Badge */}
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <img
            src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
            alt="Avatar"
            className="w-16 h-16 rounded-full object-cover border-2 border-teal-500 shadow-sm"
          />
          <div>
            <h3 className="font-bold text-slate-900 text-lg">{currentUser?.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-teal-100 text-teal-800">
                {role} Account
              </span>
              <span className="text-xs text-slate-400">Member since Jan 2025</span>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<User className="w-4 h-4" />}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-4 h-4" />}
              required
            />
            <Input
              label="Phone Number"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              icon={<Phone className="w-4 h-4" />}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Button type="submit" variant="secondary" icon={<Save className="w-4 h-4" />} isLoading={loading}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
