"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Receipt,
  Search,
  CreditCard,
  Banknote,
  Building2,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
} from "lucide-react";
import { DEMO_RECENT_TRANSACTIONS } from "@/lib/demo-data";
import { formatCurrency } from "@/lib/utils";

export function RecentTransactionsTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterMethod, setFilterMethod] = useState<string>("All");

  const filteredTransactions = DEMO_RECENT_TRANSACTIONS.filter((tx) => {
    const matchesSearch =
      tx.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.itemsSummary.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesMethod =
      filterMethod === "All" || tx.paymentMethod === filterMethod;

    return matchesSearch && matchesMethod;
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
      {/* Table Header & Controls */}
      <div className="p-5 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900 text-base">
              Recent Transactions
            </h3>
            <span className="text-[10px] font-mono font-bold bg-gray-100 text-gray-600 border border-gray-200 px-2 py-0.5 rounded">
              DEMO DATA
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Sample electronic register sales from the current cashier shift.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative w-full sm:w-60">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search receipt, customer, item..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Payment Method Filter */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg text-xs">
            {["All", "Cash", "Credit Card", "Bank Transfer"].map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setFilterMethod(method)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  filterMethod === method
                    ? "bg-white text-gray-900 shadow-xs font-semibold"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {method}
              </button>
            ))}
          </div>

          <Link
            href="/sales"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 px-2.5 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
          >
            View All Ledger
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-500 font-semibold uppercase tracking-wider">
              <th className="py-3 px-4">Receipt #</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Purchased Items</th>
              <th className="py-3 px-4">Tender</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="hover:bg-gray-50/80 transition-colors group"
                >
                  <td className="py-3 px-4 font-mono font-semibold text-gray-900">
                    <div className="flex items-center gap-1.5">
                      <Receipt className="w-3.5 h-3.5 text-blue-600" />
                      <span>{tx.receiptNumber}</span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-normal">
                      {tx.time}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900">{tx.customerName}</p>
                    <span className="text-[10px] text-gray-400">Walk-in Client</span>
                  </td>

                  <td className="py-3 px-4 max-w-xs">
                    <p className="text-gray-800 truncate font-medium">
                      {tx.itemsSummary}
                    </p>
                    <span className="text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded font-mono">
                      {tx.itemsCount} {tx.itemsCount === 1 ? "unit" : "units"}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-700 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-full">
                      {tx.paymentMethod === "Cash" && (
                        <Banknote className="w-3 h-3 text-emerald-600" />
                      )}
                      {tx.paymentMethod === "Credit Card" && (
                        <CreditCard className="w-3 h-3 text-blue-600" />
                      )}
                      {tx.paymentMethod === "Bank Transfer" && (
                        <Building2 className="w-3 h-3 text-indigo-600" />
                      )}
                      {tx.paymentMethod}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                    {formatCurrency(tx.totalAmount)}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {tx.status === "Completed" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                        <Clock className="w-3 h-3 text-amber-600" />
                        Pending Invoice
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-400">
                  No demo transactions match the search filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Notice */}
      <div className="p-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span>
            Displaying sample transactions for preview. Connect live database in future tasks.
          </span>
        </div>
        <span className="font-mono text-gray-400">
          Showing {filteredTransactions.length} of {DEMO_RECENT_TRANSACTIONS.length} demo records
        </span>
      </div>
    </div>
  );
}
