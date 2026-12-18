import React from "react";
import Link from "next/link";
import {
  Wrench,
  AlertTriangle,
  ArrowRight,
  Plus,
  CheckCircle2,
  Clock,
  Sparkles,
  RefreshCw,
  Info,
} from "lucide-react";
import { DEMO_REPAIR_JOBS, DEMO_LOW_STOCK_ITEMS } from "@/lib/demo-data";
import { formatCurrency } from "@/lib/utils";

export function RepairAndStockWidgets() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Electronics Repair Jobs Panel */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                <Wrench className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">
                  Active Electronics Repair Tickets
                </h3>
                <p className="text-[11px] text-gray-500">
                  Bench diagnostics, board repairs, and device pickups.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-semibold bg-gray-100 text-gray-600 border border-gray-200 px-1.5 py-0.5 rounded">
                DEMO DATA
              </span>
            </div>
          </div>

          <div className="p-4 divide-y divide-gray-100 space-y-3">
            {DEMO_REPAIR_JOBS.map((job) => (
              <div
                key={job.id}
                className="pt-3 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-blue-600">
                      {job.ticketNumber}
                    </span>
                    <span className="font-semibold text-xs text-gray-900">
                      {job.device}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Issue: {job.issue}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Client: {job.customerName} • Tech: {job.assignedTechnician}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 shrink-0">
                  <span className="font-mono text-xs font-bold text-gray-900">
                    {formatCurrency(job.estimatedCost)}
                  </span>
                  {job.status === "Ready for Pickup" ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Ready for Pickup
                    </span>
                  ) : job.status === "In Progress" ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                      <RefreshCw className="w-3 h-3 text-blue-600 animate-spin" />
                      In Progress
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      <Clock className="w-3 h-3 text-amber-600" />
                      Diagnosing
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs">
          <span className="text-gray-500 text-[11px]">
            4 sample repair tickets shown
          </span>
          <button
            type="button"
            className="text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1 text-xs"
          >
            <span>Intake New Repair</span>
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Critical Low Stock Watchlist */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">
                  Low Stock Critical Watchlist
                </h3>
                <p className="text-[11px] text-gray-500">
                  Components and accessories below minimum stock threshold.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-semibold bg-gray-100 text-gray-600 border border-gray-200 px-1.5 py-0.5 rounded">
                DEMO DATA
              </span>
            </div>
          </div>

          <div className="p-4 divide-y divide-gray-100 space-y-3">
            {DEMO_LOW_STOCK_ITEMS.map((item) => (
              <div
                key={item.sku}
                className="pt-3 first:pt-0 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                      {item.sku}
                    </span>
                    <span className="font-semibold text-xs text-gray-900">
                      {item.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Category: {item.category} • Price: {formatCurrency(item.unitPrice)}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="inline-flex items-center gap-1 font-mono text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                    <span>{item.stock} in stock</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    Min: {item.minThreshold}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs">
          <span className="text-gray-500 text-[11px]">
            Demo threshold warning trigger
          </span>
          <Link
            href="/inventory"
            className="text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1 text-xs"
          >
            <span>Open Inventory Module</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
