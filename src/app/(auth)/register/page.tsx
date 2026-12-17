'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Input, Button } from '@/components/forms/FormControls';
import { BrandLogo } from '@/components/common/BrandLogo';
import { User, Mail, Phone, Lock, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { loginAsRole } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      loginAsRole('Citizen');
      showToast('Registration successful! Welcome to FixMyArea.', 'success');
      router.push('/citizen/dashboard');
    }, 600);
  };

  return (
    <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <BrandLogo showTagline className="justify-center mb-2" />
        <h1 className="text-2xl font-extrabold text-slate-900">Create Citizen Account</h1>
        <p className="text-xs text-slate-500">Join FixMyArea to report and track neighborhood issues</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        <Input
          label="Full Name"
          type="text"
          placeholder="e.g. Alex Johnson"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          icon={<User className="w-4 h-4" />}
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="e.g. alex@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          icon={<Mail className="w-4 h-4" />}
        />

        <Input
          label="Phone Number"
          type="tel"
          placeholder="+1 (555) 000-0000"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          icon={<Phone className="w-4 h-4" />}
        />

        <Input
          label="Password"
          type="password"
          placeholder="Minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          icon={<Lock className="w-4 h-4" />}
        />

        <div className="text-xs text-slate-500 flex items-start gap-2 pt-1">
          <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
          <span>By registering, you agree to our terms of service and civic privacy policy.</span>
        </div>

        <Button type="submit" variant="secondary" className="w-full h-12 text-base" isLoading={loading}>
          Create Account
        </Button>
      </form>

      <div className="text-center pt-2 text-xs text-slate-500">
        Already have an account?{' '}
        <Link href="/login" className="font-bold text-teal-600 hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}
