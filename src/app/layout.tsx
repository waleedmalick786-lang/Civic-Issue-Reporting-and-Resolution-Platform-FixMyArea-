import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { IssueProvider } from '@/context/IssueContext';
import { APP_NAME, APP_TAGLINE } from '@/constants';

export const metadata: Metadata = {
  title: `${APP_NAME} - ${APP_TAGLINE}`,
  description: 'Smart Community Issue Reporting and Resolution Platform.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900">
        <AuthProvider>
          <IssueProvider>
            <ToastProvider>{children}</ToastProvider>
          </IssueProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
