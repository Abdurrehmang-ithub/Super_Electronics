"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/common/Sidebar";
import { Header } from "@/components/common/Header";

interface DashboardShellProps {
  children: React.ReactNode;
  userFullName?: string;
  userRole?: string;
  userEmail?: string;
}

export function DashboardShell({
  children,
  userFullName = "User",
  userRole = "cashier",
  userEmail = "",
}: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-900 font-sans antialiased">
      {/* Desktop Sticky Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-gray-800 z-30 shadow-lg">
        <Sidebar
          userFullName={userFullName}
          userRole={userRole}
        />
      </aside>

      {/* Mobile Slide-out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-gray-900/70 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer container */}
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl z-10 transition-transform duration-300 ease-in-out">
            <Sidebar
              onCloseMobile={() => setMobileMenuOpen(false)}
              userFullName={userFullName}
              userRole={userRole}
            />
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          userFullName={userFullName}
          userRole={userRole}
          userEmail={userEmail}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Minimal POS Status Footer */}
        <footer className="h-10 border-t border-gray-200 bg-white px-4 lg:px-8 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <span className="font-medium text-gray-700">
              Super Electronic POS System
            </span>
            <span className="hidden sm:inline text-gray-300">•</span>
            <span className="hidden sm:inline">
              Shortcuts: <kbd className="font-mono bg-gray-100 px-1 rounded border text-gray-600">F2</kbd> POS &nbsp;
              <kbd className="font-mono bg-gray-100 px-1 rounded border text-gray-600">Ctrl+K</kbd> Search
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-gray-600 font-medium">System Ready</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
