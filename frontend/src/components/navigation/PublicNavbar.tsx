'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { Menu, X, PlusCircle, LayoutDashboard, LogIn, UserPlus, LogOut } from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated, role, logout } = useAuth();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/issues', label: 'Public Issues' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/about', label: 'About Us' },
  ];

  const getDashboardPath = () => {
    switch (role) {
      case 'SuperAdmin':
        return '/admin/dashboard';
      case 'DepartmentOfficer':
        return '/department/dashboard';
      case 'FieldWorker':
        return '/worker/dashboard';
      default:
        return '/citizen/dashboard';
    }
  };

  const showLoggedInActions = mounted && isAuthenticated;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <BrandLogo showTagline />

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-semibold transition-colors ${
                    active ? 'text-slate-900 font-bold border-b-2 border-slate-900 pb-1' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {showLoggedInActions ? (
              <div className="flex items-center gap-3">
                {role === 'Citizen' && (
                  <Link
                    href="/citizen/report-issue"
                    className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition-colors shadow-xs"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Report Issue
                  </Link>
                )}
                <Link
                  href={getDashboardPath()}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold text-sm hover:bg-slate-50 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-slate-700" />
                  Dashboard
                </Link>
                <button
                  onClick={logout}
                  title="Sign Out to see Login/Register"
                  className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 font-semibold text-xs transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-slate-700 hover:text-slate-900 font-semibold text-sm transition-colors border border-slate-200 hover:bg-slate-50"
                >
                  <LogIn className="w-4 h-4" />
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition-colors shadow-xs"
                >
                  <UserPlus className="w-4 h-4 text-slate-300" />
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-base font-medium text-slate-700 hover:text-slate-900"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            {showLoggedInActions ? (
              <>
                {role === 'Citizen' && (
                  <Link
                    href="/citizen/report-issue"
                    onClick={() => setMobileOpen(false)}
                    className="w-full h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center font-semibold text-sm"
                  >
                    Report Issue
                  </Link>
                )}
                <Link
                  href={getDashboardPath()}
                  onClick={() => setMobileOpen(false)}
                  className="w-full h-11 rounded-xl border border-slate-200 text-slate-900 flex items-center justify-center font-semibold text-sm"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="w-full h-11 rounded-xl border border-rose-200 text-rose-600 flex items-center justify-center font-semibold text-sm hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full h-11 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center font-semibold text-sm"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center font-semibold text-sm"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
