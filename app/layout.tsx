import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import Footer from './Footer';
import Header from './Header';
import { LanguageProvider } from '../lib/i18n';

const archivo = localFont({
  src: './fonts/archivo.woff2',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  variable: '--font',
});

export const metadata: Metadata = {
  title: { default: 'Twilight Games', template: '%s | Twilight Games' },
  description: 'The official Twilight Games store. Get the Twilight Launcher and manage your account.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <LanguageProvider>
          <Header />
          {children}
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
