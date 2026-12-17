'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Input, Button } from '@/components/forms/FormControls';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Mail, Lock, UserCheck, Shield, HardHat, User as UserIcon, ArrowRight } from 'lucide-react';
import { UserRole } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const { loginAsRole } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('citizen@fixmyarea.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);

  const rolesDemo: { role: UserRole; email: string; label: string; icon: React.ElementType }[] = [
    { role: 'Citizen', email: 'citizen@fixmyarea.com', label: 'Citizen Portal', icon: UserIcon },
    { role: 'DepartmentOfficer', email: 'officer@fixmyarea.com', label: 'Department Officer', icon: UserCheck },
    { role: 'FieldWorker', email: 'worker@fixmyarea.com', label: 'Field Worker', icon: HardHat },
    { role: 'SuperAdmin', email: 'admin@fixmyarea.com', label: 'Super Admin', icon: Shield },
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      // Determine role from demo email
      let role: UserRole = 'Citizen';
      if (email.includes('admin')) role = 'SuperAdmin';
      else if (email.includes('officer')) role = 'DepartmentOfficer';
      else if (email.includes('worker')) role = 'FieldWorker';

      loginAsRole(role);
      showToast(`Welcome back! Logged in as ${role}.`, 'success');

      switch (role) {
        case 'SuperAdmin':
          router.push('/admin/dashboard');
          break;
        case 'DepartmentOfficer':
          router.push('/department/dashboard');
          break;
        case 'FieldWorker':
          router.push('/worker/dashboard');
          break;
        default:
          router.push('/citizen/dashboard');
      }
    }, 600);
  };

  const selectDemoUser = (item: typeof rolesDemo[0]) => {
    setEmail(item.email);
    loginAsRole(item.role);
    showToast(`Quick Selected Demo Role: ${item.label}`, 'info');
  };

  return (
    <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <BrandLogo showTagline className="justify-center mb-2" />
        <h1 className="text-2xl font-extrabold text-slate-900">Sign in to FixMyArea</h1>
        <p className="text-xs text-slate-500">Access your complaint management portal</p>
      </div>

      {/* Quick Demo Credentials */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block text-center">
          ⚡ Quick Demo One-Click Login
        </span>
        <div className="grid grid-cols-2 gap-2">
          {rolesDemo.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => selectDemoUser(item)}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white hover:border-teal-500 text-left transition-all"
              >
                <Icon className="w-4 h-4 text-teal-600 shrink-0" />
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">{item.label}</p>
                  <p className="text-[10px] text-slate-400 truncate">{item.role}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          icon={<Mail className="w-4 h-4" />}
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          icon={<Lock className="w-4 h-4" />}
        />

        <Button type="submit" variant="primary" className="w-full h-12 text-base" isLoading={loading}>
          Sign In
        </Button>
      </form>

      <div className="text-center pt-2 text-xs text-slate-500">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-bold text-teal-600 hover:underline">
          Register Citizen Account
        </Link>
      </div>
    </div>
  );
}
