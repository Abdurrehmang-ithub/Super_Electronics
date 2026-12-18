import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { DashboardShell } from "@/components/layout/DashboardShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Super Electronic - POS System",
  description:
    "Point of Sale and Retail Inventory Management for Super Electronic",
};

/**
 * App layout — wraps all protected pages in DashboardShell.
 * In Next.js 16, route protection is handled by proxy.ts.
 */
export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-gray-50 text-gray-900 font-sans antialiased">
        <DashboardShell>
          {children}
        </DashboardShell>
      </body>
    </html>
  );
}
