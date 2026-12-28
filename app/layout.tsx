import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import Banner from './Banner';
import Footer from './Footer';
import Header from './Header';
import { LanguageProvider } from '../lib/i18n';

const archivo = localFont({
  src: './fonts/archivo.woff2',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  variable: '--font',
});

const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://store.twilightlauncher.com');

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  openGraph: { siteName: 'Twilight Games', type: 'website' },
  twitter: { card: 'summary_large_image' },
  title: { default: 'Twilight Games', template: '%s | Twilight Games' },
  description: 'The official Twilight Games store. Get the Twilight Launcher and manage your account.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <LanguageProvider>
          <Banner />
          <div className="site">
            <Header />
            {children}
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
