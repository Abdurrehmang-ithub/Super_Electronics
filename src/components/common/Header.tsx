"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  User,
  LogOut,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { NotificationsDropdown } from "@/components/common/NotificationsDropdown";

interface HeaderProps {
  onOpenMobileMenu?: () => void;
  userFullName?: string;
  userRole?: string;
  userEmail?: string;
}

export function Header({
  onOpenMobileMenu,
  userFullName = "John Doe",
  userRole = "admin",
  userEmail = "admin@superelectronic.pk",
}: HeaderProps) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState<string>("");

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleDateString("en-PK", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      setCurrentDateTime(formatted);
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 sm:h-20 bg-white border-b border-gray-200/80 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20 shadow-2xs">
      {/* Left Zone: Mobile Menu Toggle & Flexible Search Bar */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0 max-w-xs">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Toggle menu"
          className="lg:hidden p-2 -ml-1 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors shrink-0"
        >
          <Menu className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* Search Bar */}
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full bg-[#F8FAFC] border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Center Zone: Dilkash Baizvi (Oval) Mashallah Box & Live Date */}
      <div className="hidden sm:flex items-center justify-center gap-2.5 shrink-0">
        {/* Dilkash Baizvi (Oval) Mashallah Box */}
        <div className="relative px-4 md:px-5 py-1 rounded-full bg-gradient-to-r from-[#033626] via-[#065f46] to-[#033626] border-2 border-[#F59E0B] ring-1 ring-[#FDE68A]/60 shadow-sm hover:shadow-md transition-all flex items-center gap-2 select-none">
          <span className="text-[#FBBF24] text-xs font-bold select-none animate-pulse">✦</span>
          <div className="text-center px-0.5">
            <span
              className="text-base md:text-lg font-bold tracking-wider leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FEF3C7] via-[#FDE047] to-[#FBBF24] drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] whitespace-nowrap"
              style={{
                fontFamily: "'Times New Roman', 'Traditional Arabic', 'Arabic Typesetting', serif",
                direction: "rtl",
              }}
            >
              مَا شَاءَ اللّٰهُ
            </span>
          </div>
          <span className="text-[#FBBF24] text-xs font-bold select-none animate-pulse">✦</span>
        </div>

        {/* Live Date Box with Red Border */}
        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-rose-500 bg-rose-50/50 text-rose-800 shadow-2xs select-none ring-1 ring-rose-200">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
          </span>
          <Calendar className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span className="text-xs font-bold text-gray-900 tracking-tight whitespace-nowrap">
            {currentDateTime || "Live Date"}
          </span>
        </div>
      </div>

      {/* Right Zone: Notifications & User Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Interactive Notifications Dropdown */}
        <NotificationsDropdown />

        {/* User Profile Pill with Avatar & Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl hover:bg-gray-100 transition-colors"
          >
            {/* Circular Avatar */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-slate-700 to-slate-900 text-white flex items-center justify-center font-bold text-xs ring-2 ring-gray-100 shadow-2xs overflow-hidden">
              <User className="w-5 h-5 text-slate-200" />
            </div>

            {/* Name */}
            <span className="hidden sm:inline font-bold text-xs sm:text-sm text-gray-800">
              {userFullName || "John Doe"}
            </span>

            {/* Downward Chevron */}
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {/* Profile Dropdown Menu */}
          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-30 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {userFullName}
                </p>
                <p className="text-[11px] text-gray-400 truncate">
                  {userEmail}
                </p>
              </div>

              <Link
                href="/settings"
                onClick={() => setProfileDropdownOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                <ShieldCheck className="w-4 h-4 text-gray-400" />
                Account Settings
              </Link>

              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
