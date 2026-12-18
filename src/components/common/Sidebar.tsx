"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Wrench,
  Package,
  Receipt,
  Users,
  BarChart2,
  Settings,
  Hexagon,
  X,
  Database,
  CreditCard,
} from "lucide-react";

interface SidebarProps {
  onCloseMobile?: () => void;
  userFullName?: string;
  userRole?: string;
}

const navigationItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
    badge: null,
  },
  {
    name: "POS Terminal",
    icon: ShoppingCart,
    href: "/pos",
    badge: "F2",
  },
  {
    name: "Repairs & Service",
    icon: Wrench,
    href: "/repairs",
    badge: null,
  },
  {
    name: "Products & Stock",
    icon: Package,
    href: "/inventory",
    badge: null,
  },
  {
    name: "Orders & Sales",
    icon: Receipt,
    href: "/sales",
    badge: null,
  },
  {
    name: "Customers",
    icon: Users,
    href: "/customers",
    badge: null,
  },
  {
    name: "Analytics & Reports",
    icon: BarChart2,
    href: "/reports",
    badge: null,
  },
  {
    name: "Settings",
    icon: Settings,
    href: "/settings",
    badge: null,
  },
];

export function Sidebar({
  onCloseMobile,
  userFullName = "Admin",
  userRole = "admin",
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className="h-full flex flex-col justify-between bg-[#0B132B] text-slate-300 select-none border-r border-[#152243]">
      <div>
        {/* Brand Header with Hexagon Icon */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-[#152243]">
          <Link
            href="/"
            onClick={onCloseMobile}
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <Hexagon className="w-6 h-6 fill-white/20 stroke-white stroke-[2.2]" />
            </div>
            <div>
              <div className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                Dashboard
              </div>
              <p className="text-[10px] font-semibold text-blue-400/80 uppercase tracking-wider">
                Super Electronic POS
              </p>
            </div>
          </Link>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation List */}
        <div className="px-4 py-6">
          <nav className="space-y-1.5">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-[#2563EB] text-white shadow-md shadow-blue-600/30"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Icon
                      className={`w-5 h-5 ${
                        isActive ? "text-white" : "text-slate-400"
                      }`}
                    />
                    <span>{item.name}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isActive
                          ? "bg-blue-700 text-blue-100"
                          : "bg-white/10 text-slate-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Sidebar Footer with Developer / DB link */}
      <div className="p-4 border-t border-[#152243] space-y-2">
        <Link
          href="/db-test"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-400" />
            <span>Database Status</span>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </Link>
      </div>
    </div>
  );
}
