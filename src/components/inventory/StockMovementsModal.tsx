"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  History,
  ArrowDownRight,
  ArrowUpRight,
  Search,
  Filter,
  Calendar,
  Hash,
  Boxes,
} from "lucide-react";
import { StockMovement } from "@/types";

interface StockMovementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  movements: StockMovement[];
  selectedProductFilter?: string | null;
}

export function StockMovementsModal({
  isOpen,
  onClose,
  movements,
  selectedProductFilter,
}: StockMovementsModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "in" | "out">("all");

  if (!isOpen) return null;

  const filteredMovements = movements.filter((m) => {
    // If modal was opened for a specific product
    if (selectedProductFilter && m.product_id !== selectedProductFilter) {
      return false;
    }

    if (filterType !== "all" && m.movement_type !== filterType) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = m.product_name?.toLowerCase().includes(q) || false;
      const matchSku = m.product_sku?.toLowerCase().includes(q) || false;
      const matchReason = m.reason?.toLowerCase().includes(q) || false;
      const matchRef = m.reference_number?.toLowerCase().includes(q) || false;
      return matchName || matchSku || matchReason || matchRef;
    }

    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-md shadow-purple-600/20">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-tight">
                Stock Movements &amp; Audit Trail (Maal Ki Aamad o Ikhraj)
              </h2>
              <p className="text-xs text-gray-500">
                Har stock movement ka mukammal record aur tareekh
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full sm:max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product, reason, reference..."
              className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-9 pr-3 py-1.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white"
            />
          </div>

          <div className="inline-flex rounded-xl bg-gray-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFilterType("all")}
              className={`px-3 py-1 rounded-lg transition-all ${
                filterType === "all"
                  ? "bg-white text-gray-900 shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              All ({movements.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("in")}
              className={`px-3 py-1 rounded-lg transition-all ${
                filterType === "in"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-gray-600 hover:text-emerald-700"
              }`}
            >
              + Stock In
            </button>
            <button
              type="button"
              onClick={() => setFilterType("out")}
              className={`px-3 py-1 rounded-lg transition-all ${
                filterType === "out"
                  ? "bg-red-600 text-white shadow-xs"
                  : "text-gray-600 hover:text-red-700"
              }`}
            >
              - Stock Out
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredMovements.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Boxes className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm font-semibold text-gray-600">
                Koi Stock Movement Nahi Mili
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Stock In ya Stock Out karne par yahan mukammal tareekh show hogi.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-700">
                <thead className="bg-gray-50 border-b border-gray-200 uppercase font-bold text-gray-500">
                  <tr>
                    <th className="py-2.5 px-3">Date &amp; Time</th>
                    <th className="py-2.5 px-3">Product</th>
                    <th className="py-2.5 px-3 text-center">Type</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-center">Stock Snapshot</th>
                    <th className="py-2.5 px-3">Reason / Details</th>
                    <th className="py-2.5 px-3">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {filteredMovements.map((m) => {
                    const isStockIn = m.movement_type === "in";
                    const formattedDate = new Date(m.created_at).toLocaleString("en-PK", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    });

                    return (
                      <tr key={m.id} className="hover:bg-gray-50/70 transition-colors">
                        {/* Date */}
                        <td className="py-2.5 px-3 whitespace-nowrap text-gray-500 font-mono text-[11px]">
                          {formattedDate}
                        </td>

                        {/* Product */}
                        <td className="py-2.5 px-3">
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-900">
                              {m.product_name || "Product"}
                            </span>
                            {m.product_sku && (
                              <span className="text-[10px] font-mono text-gray-400">
                                {m.product_sku}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Type Badge */}
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          {isStockIn ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                              <ArrowDownRight className="w-3 h-3 text-emerald-600" />
                              Stock In
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                              <ArrowUpRight className="w-3 h-3 text-red-600" />
                              Stock Out
                            </span>
                          )}
                        </td>

                        {/* Quantity */}
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-sm">
                          <span
                            className={isStockIn ? "text-emerald-700" : "text-red-600"}
                          >
                            {isStockIn ? `+${m.quantity}` : `-${m.quantity}`}
                          </span>
                        </td>

                        {/* Snapshot (Before -> After) */}
                        <td className="py-2.5 px-3 text-center whitespace-nowrap font-mono text-[11px] text-gray-500">
                          {m.previous_stock} &rarr;{" "}
                          <span className="font-bold text-gray-900">{m.new_stock}</span>
                        </td>

                        {/* Reason */}
                        <td className="py-2.5 px-3 text-gray-700">
                          {m.reason}
                        </td>

                        {/* Reference */}
                        <td className="py-2.5 px-3 font-mono text-[11px] text-gray-500">
                          {m.reference_number || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50/50 text-xs text-gray-500">
          <span>
            Total recorded movements: <strong>{filteredMovements.length}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Close (Band Karein)
          </button>
        </div>
      </div>
    </div>
  );
}
