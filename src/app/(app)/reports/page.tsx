import React from "react";
import {
  BarChart3,
  TrendingUp,
  Download,
  Calendar,
  DollarSign,
  PieChart,
  FileText,
} from "lucide-react";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Reports &amp; Analytics
            </h1>
            <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
              Business Intelligence
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Sales trends, profit margin analyses, cashier performance, and inventory turnover.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-3.5 py-2 rounded-lg text-sm transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-gray-600" />
          Export All Reports
        </button>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-gray-900 text-sm">Daily Z-Report</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-xs text-gray-500 mb-4">
            End-of-day register balancing, tax collections, cash drawer variances, and totals.
          </p>
          <button
            type="button"
            className="w-full py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors"
          >
            Generate Z-Report
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-gray-900 text-sm">Category Sales Breakdown</span>
            <PieChart className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xs text-gray-500 mb-4">
            Revenue breakdown by Smartphones, Components, Audio, Gaming, and Accessories.
          </p>
          <button
            type="button"
            className="w-full py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors"
          >
            View Category Matrix
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-gray-900 text-sm">Inventory Velocity</span>
            <TrendingUp className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xs text-gray-500 mb-4">
            Fastest moving electronic components and dead-stock identification for reordering.
          </p>
          <button
            type="button"
            className="w-full py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors"
          >
            Analyze Turnover
          </button>
        </div>
      </div>

      {/* Main Placeholder */}
      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-xs">
        <div className="w-14 h-14 mx-auto rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
          <BarChart3 className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-gray-900">
          Analytics Engine Ready
        </h3>
        <p className="text-sm text-gray-500 max-w-md mx-auto mt-1">
          Historical charts and transaction aggregation will activate as transactions are recorded.
        </p>
      </div>
    </div>
  );
}
