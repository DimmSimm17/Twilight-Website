import type { Metadata } from "next";
import "./globals.css";
import Header from "./Header";
import { LanguageProvider } from "../lib/i18n";

export const metadata: Metadata = {
  title: "Twilight Games",
  description: "The official Twilight Games store. Coming soon.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <Header />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
