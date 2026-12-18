import React from "react";
import {
  Receipt,
  Search,
  Filter,
  Calendar,
  Download,
  CreditCard,
  Banknote,
  Clock,
} from "lucide-react";

export default function SalesPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Sales &amp; Transactions
            </h1>
            <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
              Shift Records
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Real-time sales receipts, cashier shift logs, payment breakdown, and transaction receipts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-3.5 py-2 rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4 text-gray-600" />
            Export Ledger
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase">Today's Transactions</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">0</p>
          <p className="text-xs text-gray-400 mt-1">Cashier: Admin</p>
        </div>
        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase">Cash Collected</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">$0.00</p>
          <p className="text-xs text-gray-400 mt-1">Drawer drawer verified</p>
        </div>
        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase">Card / Digital</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">$0.00</p>
          <p className="text-xs text-gray-400 mt-1">0 processed</p>
        </div>
        <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase">Average Order Value</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">$0.00</p>
          <p className="text-xs text-gray-400 mt-1">Awaiting sales</p>
        </div>
      </div>

      {/* Main Table Placeholder Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search receipt # or customer..."
              className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <Calendar className="w-3.5 h-3.5 text-gray-500" />
              Today
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <Filter className="w-3.5 h-3.5 text-gray-500" />
              Payment Type
            </button>
          </div>
        </div>

        <div className="p-12 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
            <Receipt className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-gray-900">
            No Transactions Yet
          </h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto mt-1 mb-2">
            Sales receipts processed at the POS terminal will appear here in chronological order.
          </p>
          <span className="text-xs text-gray-400">Shift #04 currently open</span>
        </div>
      </div>
    </div>
  );
}
