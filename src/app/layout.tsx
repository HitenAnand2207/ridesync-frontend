import type { Metadata } from 'next';
import { Anek_Latin } from 'next/font/google';
import type { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';
import Header from '@/components/Header';
import WakingNotice from '@/components/WakingNotice';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

const anek = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-anek', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'RideSync: share a cab, split the fare', template: '%s | RideSync' },
  description: 'Find people making the same trip, share one cab and split the fare.',
};

// Runs before first paint so dark mode doesn't flash white.
const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch{}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={anek.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AuthProvider>
          <Header />
          <WakingNotice />
          <main>{children}</main>
          <footer className="px-4 py-6 text-center text-base text-soft">
            Place search powered by{' '}
            <a className="underline" href="https://www.geoapify.com/">Geoapify</a>, using data ©{' '}
            <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.
          </footer>
        </AuthProvider>
        <Toaster
          position="bottom-center"
          toastOptions={{ duration: 5000, style: { background: '#000', color: '#fff', borderRadius: 6, border: '1px solid #868d87' } }}
        />
      </body>
    </html>
  );
}
