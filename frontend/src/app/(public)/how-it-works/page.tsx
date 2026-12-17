import React from 'react';
import Link from 'next/link';
import { PlusCircle, CheckCircle2, UserCheck, HardHat, ArrowRight } from 'lucide-react';

export default function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      title: 'Citizen Submits Report',
      description: 'A citizen spots a pothole, broken streetlight, or waste overflow. Using their mobile phone or desktop, they take a photo, pin the location on Leaflet map, and submit a complaint.',
      role: 'Citizen Role',
      icon: PlusCircle,
      color: 'bg-slate-100 text-slate-800',
    },
    {
      num: '02',
      title: 'Department Review & SLA Assignment',
      description: 'The Department Officer receives the incoming complaint, validates the issue details, assigns a priority level, and assigns an available field worker in that sector.',
      role: 'Officer Role',
      icon: UserCheck,
      color: 'bg-slate-100 text-slate-800',
    },
    {
      num: '03',
      title: 'Field Worker Executes & Uploads Proof',
      description: 'The assigned Field Worker arrives at the site, updates the task state to In Progress, performs the physical repair, and uploads before-and-after photo evidence.',
      role: 'Worker Role',
      icon: HardHat,
      color: 'bg-slate-100 text-slate-800',
    },
    {
      num: '04',
      title: 'Closure & Citizen Upvoting/Feedback',
      description: 'The complaint status updates to Resolved. The reporting citizen receives instant notification, views evidence, and provides performance feedback rating.',
      role: 'Citizen & Admin Verification',
      icon: CheckCircle2,
      color: 'bg-slate-100 text-slate-800',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Step-by-Step Workflow</span>
        <h1 className="text-4xl font-extrabold text-slate-900">How FixMyArea Works</h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Our platform connects Citizens, Department Officers, Field Workers, and Super Admins in a unified end-to-end resolution pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.num} className="bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xs relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-6 right-6 text-4xl font-black text-slate-100 font-mono select-none">
                {step.num}
              </div>
              <div className="space-y-4 relative z-10">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${step.color} border border-slate-200`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{step.role}</span>
                <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA Box */}
      <div className="bg-slate-900 rounded-3xl p-8 text-center text-white space-y-4 border border-slate-800">
        <h3 className="text-2xl font-bold">Ready to make an impact in your neighborhood?</h3>
        <p className="text-slate-300 text-sm max-w-lg mx-auto">
          Start reporting issues now or explore existing community reports.
        </p>
        <div className="pt-2 flex justify-center gap-4">
          <Link
            href="/citizen/report-issue"
            className="h-11 px-6 rounded-xl bg-white text-slate-900 font-bold text-sm flex items-center gap-2 hover:bg-slate-100 transition-colors"
          >
            Report Issue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
