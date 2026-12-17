'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Input, Button } from '@/components/forms/FormControls';
import { BrandLogo } from '@/components/common/BrandLogo';
import { LoadingSpinner } from '@/components/common/EmptyState';
import { Mail, Lock, UserCheck, Shield, HardHat, User as UserIcon } from 'lucide-react';
import { UserRole } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams?.get('redirect');
  const { loginAsRole } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'citizen@fixmyarea.com',
      password: 'password123',
    },
  });

  const currentEmail = watch('email');

  const rolesDemo: { role: UserRole; email: string; label: string; icon: React.ElementType }[] = [
    { role: 'Citizen', email: 'citizen@fixmyarea.com', label: 'Citizen Portal', icon: UserIcon },
    { role: 'DepartmentOfficer', email: 'officer@fixmyarea.com', label: 'Department Officer', icon: UserCheck },
    { role: 'FieldWorker', email: 'worker@fixmyarea.com', label: 'Field Worker', icon: HardHat },
    { role: 'SuperAdmin', email: 'admin@fixmyarea.com', label: 'Super Admin', icon: Shield },
  ];

  const onSubmit = (data: LoginFormValues) => {
    setLoading(true);

    setTimeout(() => {
      setLoading(false);

      let role: UserRole = 'Citizen';
      if (data.email.includes('admin')) role = 'SuperAdmin';
      else if (data.email.includes('officer')) role = 'DepartmentOfficer';
      else if (data.email.includes('worker')) role = 'FieldWorker';

      loginAsRole(role);
      showToast(`Welcome back! Logged in as ${role}.`, 'success');

      if (redirect) {
        router.push(redirect);
      } else {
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
      }
    }, 500);
  };

  // Preset demo credentials into the form fields without auto-logging in
  const fillDemoCredentials = (item: (typeof rolesDemo)[0]) => {
    setValue('email', item.email, { shouldValidate: true });
    setValue('password', 'password123', { shouldValidate: true });
    showToast(`Preset credentials selected for ${item.label}. Click "Sign In" to proceed.`, 'info');
  };

  return (
    <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <BrandLogo showTagline className="justify-center mb-2" />
        <h1 className="text-2xl font-extrabold text-slate-900">Sign in to FixMyArea</h1>
        <p className="text-xs text-slate-500">Enter your credentials and click Sign In</p>
      </div>

      {/* Quick Preset Selector */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block text-center">
          ⚡ Demo Email Presets (Click to autofill)
        </span>
        <div className="grid grid-cols-2 gap-2">
          {rolesDemo.map((item) => {
            const Icon = item.icon;
            const isSelected = currentEmail?.toLowerCase() === item.email.toLowerCase();
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => fillDemoCredentials(item)}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                  isSelected ? 'border-slate-900 bg-slate-200/80 font-bold' : 'border-slate-200 bg-white hover:border-slate-400'
                }`}
              >
                <Icon className="w-4 h-4 text-slate-700 shrink-0" />
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">{item.label}</p>
                  <p className="text-[10px] text-slate-400 truncate">{item.role}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form with Zod Validation */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email Address *"
          type="email"
          {...register('email')}
          error={errors.email?.message}
          icon={<Mail className="w-4 h-4" />}
        />

        <Input
          label="Password *"
          type="password"
          {...register('password')}
          error={errors.password?.message}
          icon={<Lock className="w-4 h-4" />}
        />

        <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold" isLoading={loading}>
          Sign In
        </Button>
      </form>

      <div className="text-center pt-2 text-xs text-slate-500">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-bold text-slate-900 hover:underline">
          Register Citizen Account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Login..." />}>
      <LoginFormInner />
    </Suspense>
  );
}
