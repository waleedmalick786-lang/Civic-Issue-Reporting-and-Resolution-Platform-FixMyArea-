'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { issueService } from '@/services/issueService';
import { categoryService } from '@/services/categoryService';
import { IssueCard } from '@/components/issues/IssueCard';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { RainOverlay } from '@/components/common/RainOverlay';
import { Issue, IssueCategory } from '@/types';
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
  const [issues, setIssues] = useState<Issue[]>([]);
  const [categories, setCategories] = useState<IssueCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadPublicData() {
      try {
        setLoading(true);
        setError(null);
        const [issuesData, categoriesData] = await Promise.all([
          issueService.getIssues(),
          categoryService.getCategories(),
        ]);
        if (active) {
          setIssues(issuesData);
          setCategories(categoriesData);
        }
      } catch (err: any) {
        if (active) {
          setError(err?.response?.data?.message || 'Unable to load live civic data right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPublicData();
    return () => {
      active = false;
    };
  }, []);

  const latestIssues = issues.slice(0, 3);
  const resolvedCount = issues.filter((i) => i.status === 'Resolved').length;
  const activeCount = issues.filter(
    (i) => i.status === 'InProgress' || i.status === 'Assigned' || i.status === 'UnderReview'
  ).length;

  return (
    <div className="space-y-20 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#111316]/75 backdrop-blur-[1.5px] text-[#F2F0EC] pt-16 pb-24 px-4 sm:px-6 lg:px-8 border-b border-[#262930]">
        <RainOverlay density="normal" />
        {/* Subtle Warm Amber & Crimson Ambient Glow */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#C93B3B]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 w-[28rem] h-[28rem] rounded-full bg-[#D98A3C]/10 blur-3xl" />

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1C1F24] border border-[#2E323A] text-[#D49B54] text-xs font-semibold uppercase tracking-wider animate-pop-up">
              <span className="w-2 h-2 rounded-full bg-[#C93B3B] animate-pulse" />
              <Zap className="w-3.5 h-3.5 text-[#D98A3C]" /> Smart Civic Management
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight animate-pop-up-1">
              Make Your <span className="text-[#D98A3C]">Neighborhood</span>{' '}
              <span className="underline decoration-[#C93B3B]/70 decoration-4 underline-offset-8">Better.</span>
            </h1>

            <p className="text-lg text-[#A0A5AE] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal animate-pop-up-2">
              FixMyArea bridges citizens and municipal authorities. Report civic issues with map coordinates, track live resolution status, and build stronger communities.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 animate-pop-up-3">
              <Link
                href="/citizen/report-issue"
                className="w-full sm:w-auto h-13 px-8 rounded-2xl bg-[#D98A3C] hover:bg-[#E0913E] text-[#141517] font-bold text-base flex items-center justify-center gap-2.5 shadow-lg shadow-black/30 transition-all hover:-translate-y-0.5 hover:scale-[1.02]"
              >
                <PlusCircle className="w-5 h-5 text-[#141517]" />
                Report an Issue
              </Link>
              <Link
                href="/issues"
                className="w-full sm:w-auto h-13 px-8 rounded-2xl border border-[#32363E] hover:border-[#D98A3C]/60 bg-[#1B1E23] text-[#F2F0EC] font-bold text-base flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
              >
                Explore Public Issues
                <ArrowRight className="w-4 h-4 text-[#D98A3C]" />
              </Link>
            </div>

            {/* Quick Metrics Counter */}
            <div className="pt-8 border-t border-[#262930] grid grid-cols-3 gap-4 text-center lg:text-left animate-pop-up-3">
              <div>
                <p className="text-2xl font-bold text-[#F2F0EC]">{loading ? '—' : issues.length}</p>
                <p className="text-xs text-[#8A909A]">Reported Issues</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#D98A3C]">{loading ? '—' : activeCount}</p>
                <p className="text-xs text-[#8A909A]">Active In Progress</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#C93B3B]">{loading ? '—' : resolvedCount}</p>
                <p className="text-xs text-[#8A909A]">Issues Resolved</p>
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="relative mx-auto lg:mx-0 w-full max-w-md lg:max-w-none animate-pop-up-2">
            <div className="bg-[#181A1E] rounded-3xl p-6 border border-[#2C3038] shadow-2xl relative z-10 hover:border-[#D98A3C]/40 transition-colors">
              <div className="flex items-center justify-between pb-4 border-b border-[#262930] mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#C93B3B]" />
                  <div className="w-3 h-3 rounded-full bg-[#D98A3C]" />
                  <div className="w-3 h-3 rounded-full bg-[#4B5563]" />
                </div>
                <span className="inline-flex items-center gap-2 text-xs text-[#D49B54] font-mono font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#C93B3B] animate-ping" />
                  LIVE MONITORING
                </span>
              </div>
              <div className="h-72 rounded-2xl overflow-hidden relative border border-[#2C3038]">
                <LeafletMap issues={issues} height="100%" />
              </div>
              <div className="mt-4 p-3 bg-[#121417] rounded-xl border border-[#262930] flex items-center justify-between text-xs text-[#B0B5BE]">
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#D98A3C]" />
                  <span>Live Municipal Coverage Map</span>
                </span>
                <span className="font-bold text-[#F2F0EC] px-2.5 py-0.5 rounded-full bg-[#C93B3B]/20 border border-[#C93B3B]/40">
                  {loading ? 'Loading...' : `${issues.length} Total Reports`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
            {error}
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 animate-pop-up">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D49B54]">Simple 3-Step Process</span>
          <h2 className="text-3xl font-extrabold text-[#F2F0EC] mt-2">How FixMyArea Works</h2>
          <p className="text-sm text-[#A0A5AE] mt-3">
            From reporting a problem to verifying evidence of resolution, transparent civic management in three steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#181A1E] p-8 rounded-3xl border border-[#2A2D33] shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#D98A3C]/50 transition-all duration-300 text-center animate-pop-up-1">
            <div className="w-16 h-16 rounded-2xl bg-[#202328] text-[#D98A3C] flex items-center justify-center mx-auto mb-6 border border-[#2E323A]">
              <PlusCircle className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-[#D49B54] uppercase">Step 1</span>
            <h3 className="text-xl font-bold text-[#F2F0EC] mt-1 mb-3">Report the Issue</h3>
            <p className="text-sm text-[#A0A5AE] leading-relaxed">
              Snap a photo, pick your exact map location, and select a category. Submissions take less than 60 seconds.
            </p>
          </div>

          <div className="bg-[#181A1E] p-8 rounded-3xl border border-[#2A2D33] shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#C93B3B]/50 transition-all duration-300 text-center animate-pop-up-2">
            <div className="w-16 h-16 rounded-2xl bg-[#202328] text-[#C93B3B] flex items-center justify-center mx-auto mb-6 border border-[#2E323A]">
              <Activity className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-[#C93B3B] uppercase">Step 2</span>
            <h3 className="text-xl font-bold text-[#F2F0EC] mt-1 mb-3">Track Progress</h3>
            <p className="text-sm text-[#A0A5AE] leading-relaxed">
              Departments review complaints, assign field workers, and update real-time progress timelines.
            </p>
          </div>

          <div className="bg-[#181A1E] p-8 rounded-3xl border border-[#2A2D33] shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#D98A3C]/50 transition-all duration-300 text-center animate-pop-up-3">
            <div className="w-16 h-16 rounded-2xl bg-[#202328] text-[#D98A3C] flex items-center justify-center mx-auto mb-6 border border-[#2E323A]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-[#D49B54] uppercase">Step 3</span>
            <h3 className="text-xl font-bold text-[#F2F0EC] mt-1 mb-3">Verified Resolution</h3>
            <p className="text-sm text-[#A0A5AE] leading-relaxed">
              Field workers upload before-and-after photo evidence. Citizens confirm resolution and provide feedback.
            </p>
          </div>
        </div>
      </section>

      {/* ISSUE CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D49B54]">Categories</span>
            <h2 className="text-3xl font-extrabold text-[#F2F0EC] mt-1">What You Can Report</h2>
          </div>
          <Link href="/issues" className="text-sm font-bold text-[#D98A3C] hover:underline mt-4 md:mt-0 flex items-center gap-1">
            Browse all categories <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-[#A0A5AE]">Loading issue categories...</p>
        ) : categories.length === 0 ? (
          <p className="text-sm text-[#A0A5AE]">No active categories available yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => (
              <Link
                key={cat.id}
                href={`/issues?category=${encodeURIComponent(cat.name)}`}
                className="bg-[#181A1E] p-6 rounded-2xl border border-[#2A2D33] shadow-xs hover:shadow-lg hover:-translate-y-1 hover:border-[#D98A3C]/50 transition-all duration-200 flex items-start gap-4 group animate-pop-up"
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-[#202328] border border-[#2E323A] flex items-center justify-center text-[#D98A3C] group-hover:bg-[#D98A3C] group-hover:text-[#141517] transition-colors shrink-0">
                  <FileCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-[#F2F0EC] text-base group-hover:text-[#D98A3C] transition-colors">{cat.name}</h3>
                  <p className="text-xs text-[#8A909A] mt-1 leading-relaxed">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* LATEST REPORTED ISSUES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D49B54]">Community Activity</span>
            <h2 className="text-3xl font-extrabold text-[#F2F0EC] mt-1">Recently Reported Issues</h2>
          </div>
          <Link href="/issues" className="text-sm font-bold text-[#D98A3C] hover:underline mt-4 md:mt-0 flex items-center gap-1">
            View all public issues <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-[#A0A5AE]">Loading recent reported issues...</p>
        ) : latestIssues.length === 0 ? (
          <p className="text-sm text-[#A0A5AE]">No public issues reported yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestIssues.map((issue) => (
              <div key={issue.id} className="animate-pop-up">
                <IssueCard issue={issue} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-[#181A1E] rounded-3xl p-10 md:p-14 text-[#F2F0EC] shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 border border-[#2C3038] animate-pop-up">
          <RainOverlay density="soft" />
          <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#C93B3B]/10 blur-3xl" />
          <div className="space-y-3 max-w-xl text-center md:text-left relative z-10">
            <h2 className="text-3xl font-bold tracking-tight">Spotted a problem in your neighborhood?</h2>
            <p className="text-[#A0A5AE] text-sm leading-relaxed">
              Don&apos;t wait for someone else to act. Report potholes, streetlights, or sanitation issues today and track progress live.
            </p>
          </div>
          <Link
            href="/citizen/report-issue"
            className="relative z-10 h-14 px-8 rounded-2xl bg-[#D98A3C] hover:bg-[#E0913E] text-[#141517] font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-transform hover:scale-105 shrink-0"
          >
            <PlusCircle className="w-5 h-5" />
            Report Issue Now
          </Link>
        </div>
      </section>
    </div>
  );
}
