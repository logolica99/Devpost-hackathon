import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { DegradedProvider } from '@/lib/degraded-context';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
});
const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
});

export const metadata: Metadata = {
  title: 'LuminaAI — Your AI Beauty & Style Advisor',
  description: 'AI-powered skin analysis, outfit try-on, beauty content creation, and conversational style advisor.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-zinc-950 text-white`}>
          <DegradedProvider>
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 flex flex-col pb-16 md:pb-0">
                {children}
              </main>
            </div>
            <MobileNav />
          </DegradedProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
