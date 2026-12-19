'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Input, Button } from '@/components/forms/FormControls';
import { BrandLogo } from '@/components/common/BrandLogo';
import { User, Mail, Phone, Lock, CheckCircle2, Eye, EyeOff } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { registerCitizen } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);

    try {
      const user = await registerCitizen(
        data.name.trim(),
        data.email.trim(),
        data.password,
        data.phone?.trim() ? data.phone.trim() : undefined
      );
      showToast(`Account created for ${user.name}! Welcome to FixMyArea.`, 'success');
      router.push('/citizen/dashboard');
    } catch (err: any) {
      const validationErrors = err.response?.data?.errors;
      const firstValidationMsg = validationErrors
        ? (Object.values(validationErrors).flat()[0] as string)
        : null;
      const errorMsg =
        err.response?.data?.message ||
        firstValidationMsg ||
        'Registration failed. Please check your details and try again.';
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <BrandLogo showTagline className="justify-center mb-2" />
        <h1 className="text-2xl font-extrabold text-slate-900">Create Citizen Account</h1>
        <p className="text-xs text-slate-500">Join FixMyArea to report and track neighborhood issues</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full Name *"
          type="text"
          placeholder="e.g. Alex Johnson"
          {...register('name')}
          error={errors.name?.message}
          icon={<User className="w-4 h-4" />}
        />

        <Input
          label="Email Address *"
          type="email"
          placeholder="e.g. alex@example.com"
          {...register('email')}
          error={errors.email?.message}
          icon={<Mail className="w-4 h-4" />}
        />

        <Input
          label="Phone Number"
          type="tel"
          placeholder="+1 (555) 000-0000"
          {...register('phone')}
          icon={<Phone className="w-4 h-4" />}
        />

        <Input
          label="Password *"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Minimum 6 characters"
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

        <div className="text-xs text-slate-500 flex items-start gap-2 pt-1">
          <CheckCircle2 className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
          <span>By registering, you agree to our terms of service and civic privacy policy.</span>
        </div>

        <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold" isLoading={loading}>
          Create Citizen Account
        </Button>
      </form>

      <div className="text-center pt-2 text-xs text-slate-500">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-slate-900 hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}
