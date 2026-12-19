import React from 'react';
import { ShieldAlert, Target, Award, Users, HeartHandshake, CheckCircle2 } from 'lucide-react';
import { APP_NAME } from '@/constants';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Civic Tech Platform</span>
        <h1 className="text-4xl font-extrabold text-slate-900">About {APP_NAME}</h1>
        <p className="text-base text-slate-600 leading-relaxed">
          FixMyArea is a smart civic engagement platform designed to empower citizens and streamline municipal issue resolution. We make local infrastructure management transparent, accountable, and fast.
        </p>
      </div>

      {/* Vision & Mission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Our Mission</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            To provide citizens with a direct, transparent channel to report neighborhood problems and enable local governments to allocate resources efficiently through data-driven field operations.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#202328] text-[#D98A3C] border border-[#2E323A] flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Our Vision</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            To create responsive, accountable, and technology-empowered communities where every resident can contribute to improving their shared living environment.
          </p>
        </div>
      </div>

      {/* Key Core Values */}
      <div className="bg-navy-900 text-white p-10 md:p-12 rounded-3xl space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-bold">Guided by Core Principles</h2>
          <p className="text-sm text-slate-300">Why communities trust FixMyArea</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-5 rounded-2xl bg-navy-800 border border-navy-700 space-y-2">
            <CheckCircle2 className="w-6 h-6 text-[#D98A3C]" />
            <h3 className="font-bold text-base">Full Transparency</h3>
            <p className="text-xs text-slate-300">Real-time status updates and evidence proof for every reported issue.</p>
          </div>
          <div className="p-5 rounded-2xl bg-navy-800 border border-navy-700 space-y-2">
            <Users className="w-6 h-6 text-[#D98A3C]" />
            <h3 className="font-bold text-base">Citizen Empowerment</h3>
            <p className="text-xs text-slate-300">Giving every resident a voice in community infrastructure upkeep.</p>
          </div>
          <div className="p-5 rounded-2xl bg-navy-800 border border-navy-700 space-y-2">
            <HeartHandshake className="w-6 h-6 text-[#D98A3C]" />
            <h3 className="font-bold text-base">Field Accountability</h3>
            <p className="text-xs text-slate-300">Worker assignment and before-and-after photo verification.</p>
          </div>
          <div className="p-5 rounded-2xl bg-navy-800 border border-navy-700 space-y-2">
            <ShieldAlert className="w-6 h-6 text-[#D98A3C]" />
            <h3 className="font-bold text-base">Data Integrity</h3>
            <p className="text-xs text-slate-300">Precise location tags and spam detection for reliable records.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
