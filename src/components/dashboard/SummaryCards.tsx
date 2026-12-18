import React from "react";
import {
  DollarSign,
  Wrench,
  AlertTriangle,
  Users,
  FileWarning,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  Info,
} from "lucide-react";
import { DEMO_SUMMARY_CARDS } from "@/lib/demo-data";

export function SummaryCards() {
  const cards = [
    {
      ...DEMO_SUMMARY_CARDS.todaySales,
      icon: DollarSign,
      iconBg: "bg-blue-50 text-blue-600",
      borderAccent: "border-l-4 border-l-blue-600",
      valueColor: "text-gray-900",
    },
    {
      ...DEMO_SUMMARY_CARDS.repairJobs,
      icon: Wrench,
      iconBg: "bg-indigo-50 text-indigo-600",
      borderAccent: "border-l-4 border-l-indigo-600",
      valueColor: "text-gray-900",
    },
    {
      ...DEMO_SUMMARY_CARDS.lowStock,
      icon: AlertTriangle,
      iconBg: "bg-amber-50 text-amber-600",
      borderAccent: "border-l-4 border-l-amber-500",
      valueColor: "text-amber-700",
    },
    {
      ...DEMO_SUMMARY_CARDS.customers,
      icon: Users,
      iconBg: "bg-sky-50 text-sky-600",
      borderAccent: "border-l-4 border-l-sky-500",
      valueColor: "text-gray-900",
    },
    {
      ...DEMO_SUMMARY_CARDS.unpaidInvoices,
      icon: FileWarning,
      iconBg: "bg-rose-50 text-rose-600",
      borderAccent: "border-l-4 border-l-rose-500",
      valueColor: "text-rose-700",
    },
    {
      ...DEMO_SUMMARY_CARDS.expenses,
      icon: Wallet,
      iconBg: "bg-gray-100 text-gray-700",
      borderAccent: "border-l-4 border-l-gray-600",
      valueColor: "text-gray-900",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`bg-white border border-gray-200 rounded-xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between transition-all hover:shadow-sm ${card.borderAccent}`}
          >
            {/* Top row: Title, Icon & Demo Data Label */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  {card.title}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold bg-gray-100 text-gray-600 border border-gray-200 px-1.5 py-0.5 rounded">
                    <Info className="w-2.5 h-2.5 text-blue-500" />
                    DEMO DATA
                  </span>
                  <div className={`p-2 rounded-lg ${card.iconBg}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Main Metric Value */}
              <div className="mt-1">
                <p className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${card.valueColor}`}>
                  {card.value}
                </p>
                <p className="text-xs text-gray-500 mt-1 font-medium">
                  {card.subtitle}
                </p>
              </div>
            </div>

            {/* Bottom Row: Context note */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
              <span className="text-gray-600 font-medium">
                {card.change}
              </span>
              <span className="text-[11px] text-gray-400 font-mono">
                Sample preview
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
