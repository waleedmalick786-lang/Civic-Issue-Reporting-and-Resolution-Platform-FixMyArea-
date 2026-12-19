import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { IssueProvider } from '@/context/IssueContext';
import { AmbientBackground } from '@/components/common/AmbientBackground';
import { StaggerMouseTrail } from '@/components/common/StaggerMouseTrail';
import { APP_NAME, APP_TAGLINE } from '@/constants';

export const metadata: Metadata = {
  title: `${APP_NAME} - ${APP_TAGLINE}`,
  description: 'Smart Community Issue Reporting and Resolution Platform.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 relative overflow-x-hidden">
        <AmbientBackground />
        <StaggerMouseTrail />
        <div className="relative z-10 flex-1 flex flex-col min-h-full">
          <AuthProvider>
            <IssueProvider>
              <ToastProvider>{children}</ToastProvider>
            </IssueProvider>
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
