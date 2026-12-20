import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Unity Student Support',
    template: '%s | Unity Student Support',
  },
  description:
    'A secure, confidential channel to raise concerns with Unity University Student Affairs and follow case progress.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-background font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
