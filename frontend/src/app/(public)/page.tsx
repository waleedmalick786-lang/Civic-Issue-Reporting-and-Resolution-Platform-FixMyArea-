'use client';

import React from 'react';
import Link from 'next/link';
import { ISSUE_CATEGORIES } from '@/constants';
import { useIssues } from '@/context/IssueContext';
import { IssueCard } from '@/components/issues/IssueCard';
import { LeafletMap } from '@/components/maps/LeafletMap';
import {
  ArrowRight,
  PlusCircle,
  MapPin,
  CheckCircle2,
  Activity,
  FileCheck,
  Zap,
} from 'lucide-react';

export default function LandingPage() {
  const { issues } = useIssues();
  const latestIssues = issues.slice(0, 3);
  const resolvedCount = issues.filter((i) => i.status === 'Resolved').length;
  const activeCount = issues.filter((i) => i.status === 'InProgress' || i.status === 'Assigned' || i.status === 'UnderReview').length;

  return (
    <div className="space-y-20 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-900 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-slate-300" /> Smart Civic Management
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Make Your <span className="text-slate-400">Neighborhood</span> Better.
            </h1>

            <p className="text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              FixMyArea bridges citizens and municipal authorities. Report civic issues with map coordinates, track live resolution status, and build stronger communities.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                href="/citizen/report-issue"
                className="w-full sm:w-auto h-13 px-8 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-base flex items-center justify-center gap-2.5 shadow-lg transition-all hover:-translate-y-0.5"
              >
                <PlusCircle className="w-5 h-5 text-slate-900" />
                Report an Issue
              </Link>
              <Link
                href="/issues"
                className="w-full sm:w-auto h-13 px-8 rounded-2xl border border-slate-700 hover:border-slate-500 bg-slate-800 text-white font-bold text-base flex items-center justify-center gap-2 transition-all"
              >
                Explore Public Issues
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Quick Metrics Counter */}
            <div className="pt-8 border-t border-slate-800 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <p className="text-2xl font-bold text-white">{issues.length}</p>
                <p className="text-xs text-slate-400">Reported Issues</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-teal-400">{activeCount}</p>
                <p className="text-xs text-slate-400">Active In Progress</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-400">{resolvedCount}</p>
                <p className="text-xs text-slate-400">Issues Resolved</p>
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="relative mx-auto lg:mx-0 w-full max-w-md lg:max-w-none">
            <div className="bg-slate-800 rounded-3xl p-6 border border-slate-700 shadow-2xl relative z-10">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-slate-600" />
                  <div className="w-3 h-3 rounded-full bg-slate-500" />
                  <div className="w-3 h-3 rounded-full bg-slate-400" />
                </div>
                <span className="text-xs text-slate-300 font-mono font-semibold">LIVE MONITORING</span>
              </div>
              <div className="h-72 rounded-2xl overflow-hidden relative border border-slate-700">
                <LeafletMap issues={issues} height="100%" />
              </div>
              <div className="mt-4 p-3 bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>Central Ward Active Cluster</span>
                </span>
                <span className="font-bold text-slate-200">{issues.length} Active Issues</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Simple 3-Step Process</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-2">How FixMyArea Works</h2>
          <p className="text-sm text-slate-600 mt-3">
            From reporting a problem to verifying evidence of resolution, transparent civic management in three steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center mx-auto mb-6 border border-slate-200">
              <PlusCircle className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-slate-500 uppercase">Step 1</span>
            <h3 className="text-xl font-bold text-slate-900 mt-1 mb-3">Report the Issue</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Snap a photo, pick your exact map location, and select a category. Submissions take less than 60 seconds.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center mx-auto mb-6 border border-slate-200">
              <Activity className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-slate-500 uppercase">Step 2</span>
            <h3 className="text-xl font-bold text-slate-900 mt-1 mb-3">Track Progress</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Departments review complaints, assign field workers, and update real-time progress timelines.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center mx-auto mb-6 border border-slate-200">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-slate-500 uppercase">Step 3</span>
            <h3 className="text-xl font-bold text-slate-900 mt-1 mb-3">Verified Resolution</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Field workers upload before-and-after photo evidence. Citizens confirm resolution and provide feedback.
            </p>
          </div>
        </div>
      </section>

      {/* ISSUE CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Categories</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">What You Can Report</h2>
          </div>
          <Link href="/issues" className="text-sm font-bold text-slate-900 hover:underline mt-4 md:mt-0 flex items-center gap-1">
            Browse all categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ISSUE_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex items-start gap-4 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 group-hover:bg-slate-900 group-hover:text-white transition-colors shrink-0">
                <FileCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base group-hover:text-slate-700 transition-colors">{cat.name}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{cat.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LATEST REPORTED ISSUES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Community Activity</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Recently Reported Issues</h2>
          </div>
          <Link href="/issues" className="text-sm font-bold text-slate-900 hover:underline mt-4 md:mt-0 flex items-center gap-1">
            View all public issues <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-10 md:p-14 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 border border-slate-800">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <h2 className="text-3xl font-bold tracking-tight">Spotted a problem in your neighborhood?</h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Don&apos;t wait for someone else to act. Report potholes, streetlights, or sanitation issues today and track progress live.
            </p>
          </div>
          <Link
            href="/citizen/report-issue"
            className="h-14 px-8 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-105 shrink-0"
          >
            <PlusCircle className="w-5 h-5" />
            Report Issue Now
          </Link>
        </div>
      </section>
    </div>
  );
}
