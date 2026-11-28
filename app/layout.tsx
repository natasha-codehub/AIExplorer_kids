import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Bricks",
  description: "Build one small AI idea yourself, in about 25 minutes.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "AI Bricks",
    description: "Build one small AI idea yourself, in about 25 minutes.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fff8ee",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
