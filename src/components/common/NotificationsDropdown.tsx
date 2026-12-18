"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Bell,
  AlertTriangle,
  XCircle,
  Wrench,
  CheckCircle2,
  ShoppingCart,
  Check,
  Trash2,
  ArrowRight,
  Package,
} from "lucide-react";
import { getLocalProducts } from "@/lib/products-storage";
import { getStoredRepairJobs } from "@/lib/repairs-storage";
import { getLocalInvoices } from "@/lib/products-storage";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "warning" | "danger" | "info" | "success";
  time: string;
  link: string;
  read: boolean;
  category: "stock" | "repair" | "sale";
}

export function NotificationsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "stock" | "repair">("all");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Generate live notifications from inventory and repairs
  useEffect(() => {
    const generateNotifications = () => {
      const items: AppNotification[] = [];

      // 1. Stock Alerts from Inventory
      try {
        const products = getLocalProducts();
        products.forEach((p) => {
          if (p.stock_quantity <= 0) {
            items.push({
              id: `notif-out-${p.id}`,
              title: "Out of Stock Alert!",
              message: `'${p.name}' bilkul khatam ho chuka hai (0 left). Restock karein.`,
              type: "danger",
              time: "Action Required",
              link: "/inventory",
              read: false,
              category: "stock",
            });
          } else if (p.stock_quantity <= p.min_stock_threshold) {
            items.push({
              id: `notif-low-${p.id}`,
              title: "Low Stock Warning",
              message: `'${p.name}' ka stock kam hai (${p.stock_quantity} left, min threshold: ${p.min_stock_threshold}).`,
              type: "warning",
              time: "Today",
              link: "/inventory",
              read: false,
              category: "stock",
            });
          }
        });
      } catch (e) {
        console.error("Error reading products for notifications:", e);
      }

      // 2. Repair Jobs Alerts
      try {
        const repairs = getStoredRepairJobs();
        const readyRepairs = repairs.filter((r) => r.status === "Ready for Pickup");
        readyRepairs.forEach((r) => {
          items.push({
            id: `notif-rep-ready-${r.id}`,
            title: "Device Ready for Pickup",
            message: `${r.brand_model} repair ho chuka hai. Customer: ${r.customer_name} (${r.customer_phone}).`,
            type: "info",
            time: "Ready",
            link: "/repairs",
            read: false,
            category: "repair",
          });
        });
      } catch (e) {
        console.error("Error reading repairs for notifications:", e);
      }

      // 3. Recent Sale
      try {
        const invoices = getLocalInvoices();
        if (invoices.length > 0) {
          const latest = invoices[0];
          items.push({
            id: `notif-sale-${latest.id}`,
            title: "Recent Sale Completed",
            message: `Invoice #${latest.invoice_number} generated for Rs. ${latest.total_amount.toLocaleString()} (${latest.payment_method}).`,
            type: "success",
            time: "Recent",
            link: "/pos",
            read: true,
            category: "sale",
          });
        }
      } catch (e) {
        console.error("Error reading invoices for notifications:", e);
      }

      setNotifications(items);
    };

    generateNotifications();

    // Listen to store updates
    const handleStoreChange = () => generateNotifications();
    window.addEventListener("super_electronic_stock_changed", handleStoreChange);
    window.addEventListener("super_electronic_repairs_changed", handleStoreChange);

    return () => {
      window.removeEventListener("super_electronic_stock_changed", handleStoreChange);
      window.removeEventListener("super_electronic_repairs_changed", handleStoreChange);
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const dismissNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "stock") return n.category === "stock";
    if (activeTab === "repair") return n.category === "repair";
    return true;
  });

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
        className={`relative p-2.5 rounded-xl transition-all ${
          isOpen
            ? "bg-blue-50 text-blue-600 ring-2 ring-blue-500/20"
            : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
        }`}
      >
        <Bell className="w-5 h-5" />

        {/* Unread Counter Badge */}
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white ring-2 ring-white animate-in zoom-in-50">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Popup Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200/90 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="px-4 pb-2.5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                Notifications
                {unreadCount > 0 && (
                  <span className="bg-rose-100 text-rose-700 text-[11px] font-extrabold px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </h4>
              <p className="text-[11px] text-gray-400 mt-0.5">Live store &amp; service alerts</p>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 hover:underline"
                >
                  <Check className="w-3.5 h-3.5" />
                  Mark read
                </button>
              )}
            </div>
          </div>

          {/* Filter Pills */}
          <div className="px-4 py-2 bg-slate-50 border-b border-gray-100 flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                activeTab === "all"
                  ? "bg-slate-900 text-white shadow-2xs font-bold"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("stock")}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                activeTab === "stock"
                  ? "bg-blue-600 text-white shadow-2xs font-bold"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              Stock Alerts
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("repair")}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                activeTab === "repair"
                  ? "bg-amber-600 text-white shadow-2xs font-bold"
                  : "text-gray-600 hover:bg-gray-200"
              }`}
            >
              Repairs
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
            {filteredNotifications.length === 0 ? (
              <div className="py-10 text-center text-gray-400">
                <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400 mb-2 opacity-80" />
                <p className="text-xs font-bold text-gray-700">Koi naya alert nahi hai</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Inventory aur repairs bilkul up-to-date hain.</p>
              </div>
            ) : (
              filteredNotifications.map((n) => (
                <Link
                  key={n.id}
                  href={n.link}
                  onClick={() => setIsOpen(false)}
                  className={`p-3.5 flex items-start gap-3 transition-colors hover:bg-blue-50/40 relative group ${
                    !n.read ? "bg-blue-50/20" : ""
                  }`}
                >
                  {/* Icon */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      n.type === "danger"
                        ? "bg-rose-100 text-rose-600"
                        : n.type === "warning"
                        ? "bg-amber-100 text-amber-600"
                        : n.type === "info"
                        ? "bg-blue-100 text-blue-600"
                        : "bg-emerald-100 text-emerald-600"
                    }`}
                  >
                    {n.type === "danger" ? (
                      <XCircle className="w-4 h-4" />
                    ) : n.type === "warning" ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : n.type === "info" ? (
                      <Wrench className="w-4 h-4" />
                    ) : (
                      <ShoppingCart className="w-4 h-4" />
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs text-gray-900 truncate">
                        {n.title}
                      </span>
                      <span className="text-[10px] text-gray-400 shrink-0 font-medium">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                  </div>

                  {/* Dismiss Button */}
                  <button
                    type="button"
                    onClick={(e) => dismissNotification(n.id, e)}
                    title="Dismiss"
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-rose-500 p-1 transition-opacity absolute right-2 top-3"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </Link>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={clearAllNotifications}
                className="text-gray-400 hover:text-gray-600 font-medium"
              >
                Clear all
              </button>
              <Link
                href="/inventory"
                onClick={() => setIsOpen(false)}
                className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1"
              >
                View Inventory <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
