'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Issue, IssueStatus, IssuePriority } from '@/types';
import { MOCK_ISSUES } from '@/mock-data';

interface IssueContextType {
  issues: Issue[];
  addIssue: (newIssue: Omit<Issue, 'id' | 'trackingNumber' | 'createdAt' | 'updatedAt' | 'upvotesCount' | 'hasUpvoted' | 'timeline' | 'comments' | 'status' | 'priority'>) => Issue;
  updateIssueStatus: (id: string, status: IssueStatus, reason?: string) => void;
  assignWorkerToIssue: (id: string, workerId: string, workerName: string, priority?: IssuePriority) => void;
  toggleUpvote: (id: string) => void;
  addComment: (id: string, commentText: string, authorName: string, authorRole: any) => void;
}

const IssueContext = createContext<IssueContextType | undefined>(undefined);

export const IssueProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [issues, setIssues] = useState<Issue[]>(MOCK_ISSUES);

  const addIssue = (input: Omit<Issue, 'id' | 'trackingNumber' | 'createdAt' | 'updatedAt' | 'upvotesCount' | 'hasUpvoted' | 'timeline' | 'comments' | 'status' | 'priority'>) => {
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
            actorName: 'System / Officer',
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

  const addComment = (id: string, commentText: string, authorName: string, authorRole: any) => {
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

  return (
    <IssueContext.Provider
      value={{
        issues,
        addIssue,
        updateIssueStatus,
        assignWorkerToIssue,
        toggleUpvote,
        addComment,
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
