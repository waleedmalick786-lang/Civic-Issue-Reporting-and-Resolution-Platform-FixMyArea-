import React from 'react';
import { IssueTimelineEvent } from '@/types';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface IssueTimelineProps {
  events: IssueTimelineEvent[];
}

export const IssueTimeline: React.FC<IssueTimelineProps> = ({ events }) => {
  if (!events || events.length === 0) {
    return <p className="text-xs text-slate-500 italic">No status updates recorded yet.</p>;
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {events.map((event, idx) => {
          const isLast = idx === events.length - 1;
          const isResolved = event.status === 'Resolved';

          return (
            <li key={event.id || idx}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex space-x-3 items-start">
                  <div>
                    <span
                      className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                        isResolved
                          ? 'bg-emerald-500 text-white'
                          : idx === events.length - 1
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isResolved ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900">{event.title}</h4>
                      <span className="text-xs text-slate-400 font-mono">
                        {event.timestamp ? new Date(event.timestamp).toLocaleString() : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{event.description}</p>
                    <div className="mt-2 text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {event.actorRole}: {event.actorName}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
