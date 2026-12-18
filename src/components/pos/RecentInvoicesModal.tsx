"use client";

import React, { useState } from "react";
import { X, Receipt, Search, Printer, Calendar, User, CreditCard } from "lucide-react";
import { SaleInvoice } from "@/types";

interface RecentInvoicesModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoices: SaleInvoice[];
  onSelectInvoice: (invoice: SaleInvoice) => void;
}

export function RecentInvoicesModal({
  isOpen,
  onClose,
  invoices,
  onSelectInvoice,
}: RecentInvoicesModalProps) {
  const [searchTerm, setSearchTerm] = useState("");

  if (!isOpen) return null;

  const filtered = invoices.filter((inv) => {
    const q = searchTerm.toLowerCase();
    return (
      inv.invoice_number.toLowerCase().includes(q) ||
      inv.customer_name.toLowerCase().includes(q) ||
      (inv.customer_phone && inv.customer_phone.includes(q)) ||
      inv.payment_method.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Recent POS Invoices</h3>
              <p className="text-xs text-slate-400">View previous sales & reprint receipts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by invoice # (e.g. SE-INV-1001), customer name or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Invoices List */}
        <div className="overflow-y-auto p-4 space-y-2.5 flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Receipt className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <p className="font-medium text-gray-600 text-sm">Koi invoice nahi mila</p>
              <p className="text-xs text-gray-400">Search criteria adjust karein.</p>
            </div>
          ) : (
            filtered.map((inv) => (
              <div
                key={inv.id}
                onClick={() => {
                  onSelectInvoice(inv);
                  onClose();
                }}
                className="group p-3.5 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50/30 transition-all cursor-pointer flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-blue-700">
                      {inv.invoice_number}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700">
                      {inv.payment_method}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-emerald-100 text-emerald-700">
                      Rs. {inv.total_amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1 font-medium text-gray-700">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      {inv.customer_name}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {new Date(inv.invoice_date).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span>•</span>
                    <span>{inv.items.length} items</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 group-hover:bg-blue-600 group-hover:text-white text-gray-700 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  View & Print
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
