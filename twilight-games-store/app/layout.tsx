import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Twilight Games",
  description: "The official Twilight Games store. Coming soon.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
