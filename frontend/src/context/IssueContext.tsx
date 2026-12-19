'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Issue, IssueStatus, IssuePriority, IssueEvidence, UserRole } from '@/types';
import { MOCK_ISSUES } from '@/mock-data';

interface IssueContextType {
  issues: Issue[];
  isHydrated: boolean;
  addIssue: (
    newIssue: Omit<
      Issue,
      | 'id'
      | 'trackingNumber'
      | 'createdAt'
      | 'updatedAt'
      | 'upvotesCount'
      | 'hasUpvoted'
      | 'timeline'
      | 'comments'
      | 'status'
      | 'priority'
    >
  ) => Issue;
  updateIssueStatus: (id: string, status: IssueStatus, reason?: string) => void;
  assignWorkerToIssue: (id: string, workerId: string, workerName: string, priority?: IssuePriority) => void;
  updateWorkerProgress: (id: string, status: IssueStatus, notes: string) => void;
  submitWorkerEvidence: (id: string, evidence: IssueEvidence) => void;
  toggleUpvote: (id: string) => void;
  addComment: (id: string, commentText: string, authorName: string, authorRole: UserRole) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'fixmyarea_demo_issues_v3';

const IssueContext = createContext<IssueContextType | undefined>(undefined);

export const IssueProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [issues, setIssues] = useState<Issue[]>(MOCK_ISSUES);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  // Hydrate from localStorage after mount to avoid SSR hydration mismatch
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setIssues(parsed);
          }
        }
      } catch {
        // Fallback
      }
      setIsHydrated(true);
    }
  }, []);

  // Sync state changes to localStorage
  useEffect(() => {
    if (isHydrated && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
    }
  }, [issues, isHydrated]);

  const addIssue = (
    input: Omit<
      Issue,
      | 'id'
      | 'trackingNumber'
      | 'createdAt'
      | 'updatedAt'
      | 'upvotesCount'
      | 'hasUpvoted'
      | 'timeline'
      | 'comments'
      | 'status'
      | 'priority'
    >
  ) => {
    const nextNum = issues.length + 1;
    const created: Issue = {
      ...input,
      id: `FMA-2026-0${nextNum}`,
      trackingNumber: `FMA-2026-0${nextNum}`,
      status: 'Pending',
      priority: 'Medium',
      upvotesCount: 1,
      hasUpvoted: true,
      timeline: [
        {
          id: `t-${Date.now()}`,
          title: 'Issue Reported',
          description: 'Submitted by citizen with map coordinates.',
          status: 'Pending',
          timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
          actorName: input.citizenName || 'Citizen',
          actorRole: 'Citizen',
        },
      ],
      comments: [],
      createdAt: new Date().toLocaleDateString(),
      updatedAt: new Date().toLocaleDateString(),
    };

    setIssues((prev) => [created, ...prev]);
    return created;
  };

  const updateIssueStatus = (id: string, status: IssueStatus, reason?: string) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id !== id && i.trackingNumber !== id) return i;
        const updatedTimeline = [
          ...i.timeline,
          {
            id: `t-${Date.now()}`,
            title: `Status Changed to ${status}`,
            description: reason || `Complaint status updated to ${status}.`,
            status,
            timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            actorName: 'Department Officer',
            actorRole: 'DepartmentOfficer' as const,
          },
        ];
        return {
          ...i,
          status,
          rejectionReason: reason || i.rejectionReason,
          timeline: updatedTimeline,
          updatedAt: new Date().toLocaleDateString(),
          resolvedAt: status === 'Resolved' ? new Date().toLocaleDateString() : i.resolvedAt,
        };
      })
    );
  };

  const assignWorkerToIssue = (id: string, workerId: string, workerName: string, priority?: IssuePriority) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id !== id && i.trackingNumber !== id) return i;
        const updatedTimeline = [
          ...i.timeline,
          {
            id: `t-${Date.now()}`,
            title: 'Field Worker Dispatched',
            description: `Assigned to field worker ${workerName}.`,
            status: 'Assigned' as const,
            timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            actorName: 'Department Officer',
            actorRole: 'DepartmentOfficer' as const,
          },
        ];
        return {
          ...i,
          status: 'Assigned' as const,
          priority: priority || i.priority,
          assignedWorkerId: workerId,
          assignedWorkerName: workerName,
          timeline: updatedTimeline,
          updatedAt: new Date().toLocaleDateString(),
        };
      })
    );
  };

  const updateWorkerProgress = (id: string, status: IssueStatus, notes: string) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id !== id && i.trackingNumber !== id) return i;
        const updatedTimeline = [
          ...i.timeline,
          {
            id: `t-${Date.now()}`,
            title: `Worker Progress Note (${status})`,
            description: notes,
            status,
            timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            actorName: i.assignedWorkerName || 'Field Worker',
            actorRole: 'FieldWorker' as const,
          },
        ];
        return {
          ...i,
          status,
          timeline: updatedTimeline,
          updatedAt: new Date().toLocaleDateString(),
        };
      })
    );
  };

  const submitWorkerEvidence = (id: string, evidence: IssueEvidence) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id !== id && i.trackingNumber !== id) return i;
        const updatedTimeline = [
          ...i.timeline,
          {
            id: `t-${Date.now()}`,
            title: 'Work Completed & Evidence Uploaded',
            description: evidence.notes || 'Before-and-after photo verification submitted.',
            status: 'Resolved' as const,
            timestamp: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
            actorName: i.assignedWorkerName || 'Field Worker',
            actorRole: 'FieldWorker' as const,
          },
        ];
        return {
          ...i,
          status: 'Resolved' as const,
          evidence,
          timeline: updatedTimeline,
          updatedAt: new Date().toLocaleDateString(),
          resolvedAt: new Date().toLocaleDateString(),
        };
      })
    );
  };

  const toggleUpvote = (id: string) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const hasUpvoted = !i.hasUpvoted;
        return {
          ...i,
          hasUpvoted,
          upvotesCount: hasUpvoted ? i.upvotesCount + 1 : i.upvotesCount - 1,
        };
      })
    );
  };

  const addComment = (id: string, commentText: string, authorName: string, authorRole: UserRole) => {
    setIssues((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const newComment = {
          id: `c-${Date.now()}`,
          issueId: id,
          authorName,
          authorRole,
          comment: commentText,
          createdAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
        };
        return {
          ...i,
          comments: [newComment, ...i.comments],
        };
      })
    );
  };

  const resetDemoData = () => {
    setIssues(MOCK_ISSUES);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <IssueContext.Provider
      value={{
        issues,
        isHydrated,
        addIssue,
        updateIssueStatus,
        assignWorkerToIssue,
        updateWorkerProgress,
        submitWorkerEvidence,
        toggleUpvote,
        addComment,
        resetDemoData,
      }}
    >
      {children}
    </IssueContext.Provider>
  );
};

export const useIssues = () => {
  const context = useContext(IssueContext);
  if (!context) {
    throw new Error('useIssues must be used within an IssueProvider');
  }
  return context;
};
