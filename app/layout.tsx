import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Investigator: Find the hidden AI",
  description: "Free, bite-sized missions for young curious minds. Build a small AI idea yourself and find out how apps guess.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "AI Investigator: Find the hidden AI",
    description: "Free, bite-sized missions for young curious minds. Build a small AI idea yourself and find out how apps guess.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAFAF8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
