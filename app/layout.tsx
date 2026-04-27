import './globals.css';
import Nav from '@/components/Nav';
import AccessGuard from '@/components/AccessGuard';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-br">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="VitalScan" />
        <meta name="theme-color" content="#0066CC" />
        <link rel="apple-touch-icon" href="https://picsum.photos/seed/vitalscan192/192/192" />
      </head>
      <body suppressHydrationWarning className="bg-bg-main text-text-main min-h-screen">
        <AccessGuard>
          <div className="flex flex-col md:flex-row min-h-screen">
            <Nav />
            <main className="flex-1 overflow-x-hidden">
              {children}
            </main>
          </div>
        </AccessGuard>
        <SpeedInsights />
      </body>
    </html>
  );
}
