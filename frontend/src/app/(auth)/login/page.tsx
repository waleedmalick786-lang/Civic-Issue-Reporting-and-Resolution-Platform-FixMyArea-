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
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { UserRole } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function getRoleDashboardPath(role: UserRole): string {
  switch (role) {
    case 'SuperAdmin':
      return '/admin/dashboard';
    case 'DepartmentOfficer':
      return '/department/dashboard';
    case 'FieldWorker':
      return '/worker/dashboard';
    case 'Citizen':
    default:
      return '/citizen/dashboard';
  }
}

function isRedirectAllowedForRole(redirect: string, role: UserRole): boolean {
  if (!redirect.startsWith('/') || redirect.startsWith('//')) return false;
  if (redirect.startsWith('/admin')) return role === 'SuperAdmin';
  if (redirect.startsWith('/department')) return role === 'DepartmentOfficer';
  if (redirect.startsWith('/worker')) return role === 'FieldWorker';
  if (redirect.startsWith('/citizen')) return role === 'Citizen';
  return true;
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams?.get('redirect');
  const { login } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);

    try {
      const user = await login(data.email.trim(), data.password);
      showToast(`Welcome back, ${user.name || 'User'}!`, 'success');

      if (redirect && isRedirectAllowedForRole(redirect, user.role)) {
        router.push(redirect);
      } else {
        router.push(getRoleDashboardPath(user.role));
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Invalid email address or password.';
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white p-8 sm:p-9 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 space-y-6 animate-fade-in-up">
      <div className="text-center space-y-2.5">
        <BrandLogo showTagline className="justify-center mb-1" />
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Sign in to your account</h1>
        <p className="text-sm text-slate-500">
          Enter your credentials to access your FixMyArea portal
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...register('email')}
          error={errors.email?.message}
          icon={<Mail className="w-4 h-4" />}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Enter your password"
          {...register('password')}
          error={errors.password?.message}
          icon={<Lock className="w-4 h-4" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full h-11.5 text-sm font-bold mt-2"
          isLoading={loading}
          icon={!loading ? <ArrowRight className="w-4 h-4" /> : undefined}
        >
          Sign In
        </Button>
      </form>

      <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
        <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
        <span>Your portal is automatically determined from your verified account role.</span>
      </div>

      <div className="text-center pt-1 text-xs text-slate-500 border-t border-slate-100">
        New to FixMyArea?{' '}
        <Link href="/register" className="font-bold text-teal-700 hover:text-teal-800 hover:underline">
          Register Citizen Account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading Sign In..." />}>
      <LoginFormInner />
    </Suspense>
  );
}
