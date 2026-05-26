import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'ResQ – AI Emergency Safety Platform',
  description: 'AI-powered emergency safety app with real-time distress detection, SOS alerts, and live location tracking.',
  keywords: 'emergency, safety, SOS, AI, distress detection, ResQ',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="bg-layer" />
        {children}
      </body>
    </html>
  );
}
