'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { userService } from '@/services/userService';
import { formatImageUrl } from '@/services/issueService';
import { Input, Button } from '@/components/forms/FormControls';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { User as UserIcon, Mail, Phone, Save } from 'lucide-react';

export default function ProfileSettingsPage() {
  const { currentUser, role, isInitialized, updateCurrentUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [createdAt, setCreatedAt] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      setLoadingProfile(true);
      setLoadError(null);
      const profile = await userService.getProfile(currentUser.id);
      setName(profile.fullName || '');
      setEmail(profile.email || '');
      setPhone(profile.phone || '');
      setCreatedAt(profile.createdAt || '');
      setAvatarUrl(undefined);
      updateCurrentUser({
        ...currentUser,
        name: profile.fullName,
        email: profile.email,
        phone: profile.phone,
        createdAt: profile.createdAt,
      });
    } catch (err: any) {
      setLoadError(err?.response?.data?.message || 'Unable to load your profile information.');
    } finally {
      setLoadingProfile(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  useEffect(() => {
    if (!isInitialized) return;
    if (!currentUser?.id) {
      setLoadingProfile(false);
      return;
    }
    setName(currentUser.name || '');
    setEmail(currentUser.email || '');
    setPhone(currentUser.phone || '');
    setCreatedAt(currentUser.createdAt || '');
    setAvatarUrl(currentUser.avatar);
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitialized, currentUser?.id, loadProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.id) {
      showToast('Please log in again to update your profile.', 'error');
      return;
    }
    if (!name.trim() || name.trim().length < 2) {
      showToast('Full Name must be at least 2 characters.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const updated = await userService.updateProfile(currentUser.id, {
        fullName: name.trim(),
        phone: phone.trim() || undefined,
      });
      setName(updated.fullName);
      setPhone(updated.phone || '');
      updateCurrentUser({
        ...currentUser,
        name: updated.fullName,
        email: updated.email,
        phone: updated.phone,
        createdAt: updated.createdAt,
      });
      showToast('Profile information updated successfully!', 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!isInitialized || loadingProfile) {
    return <LoadingSpinner label="Loading Profile Settings..." />;
  }

  const displayName = name || currentUser?.name || 'User';
  const resolvedAvatar = formatImageUrl(avatarUrl);
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'U';
  const memberSince = createdAt ? new Date(createdAt).toLocaleDateString() : 'Active Account';

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Account Preferences</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Profile Settings</h1>
        <p className="text-sm text-slate-600">Manage your contact information and security details.</p>
      </div>

      {loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-4">
          <span>{loadError}</span>
          <Button type="button" variant="outline" onClick={loadProfile}>
            Retry
          </Button>
        </div>
      )}

      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        {/* User Badge */}
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          {resolvedAvatar ? (
            <img
              src={resolvedAvatar}
              alt={displayName}
              className="w-16 h-16 rounded-full object-cover border-2 border-teal-500 shadow-sm"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-slate-900 text-white font-bold text-lg flex items-center justify-center border-2 border-teal-500 shadow-sm shrink-0">
              {initials}
            </div>
          )}
          <div>
            <h3 className="font-bold text-slate-900 text-lg">{displayName}</h3>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-teal-100 text-teal-800">
                {role || currentUser?.role} Account
              </span>
              <span className="text-xs text-slate-400">Member since {memberSince}</span>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<UserIcon className="w-4 h-4" />}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={() => {}}
                icon={<Mail className="w-4 h-4" />}
                disabled
              />
              <p className="text-[11px] text-slate-400">Account login email is fixed.</p>
            </div>
            <Input
              label="Phone Number"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              icon={<Phone className="w-4 h-4" />}
              placeholder="+92 300 0000000"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <Button type="submit" variant="secondary" icon={<Save className="w-4 h-4" />} isLoading={saving}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
