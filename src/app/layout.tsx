import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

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
 * Root layout — this file is required by Next.js but since we use
 * route groups (auth) and (app) with their own layouts, this root
 * layout is only a fallback that should never render pages directly.
 *
 * Each route group has its own full layout (html + body + shell).
 */
export default function RootLayout({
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
        {children}
      </body>
    </html>
  );
}
