"use client";

import React from "react";
import Link from "next/link";
import { Laptop, Smartphone, Headphones, Watch, Tablet } from "lucide-react";

interface ProductItem {
  id: string;
  name: string;
  soldCount: number;
  percentage: number;
  icon: React.ReactNode;
  iconBg: string;
  progressColor: string;
}

export function TopProductsWidget() {
  const products: ProductItem[] = [
    {
      id: "prod-1",
      name: "Laptop",
      soldCount: 320,
      percentage: 85,
      icon: <Laptop className="w-5 h-5 text-blue-600" />,
      iconBg: "bg-blue-50",
      progressColor: "bg-blue-500",
    },
    {
      id: "prod-2",
      name: "Smartphone",
      soldCount: 280,
      percentage: 72,
      icon: <Smartphone className="w-5 h-5 text-emerald-600" />,
      iconBg: "bg-emerald-50",
      progressColor: "bg-emerald-500",
    },
    {
      id: "prod-3",
      name: "Headphones",
      soldCount: 150,
      percentage: 45,
      icon: <Headphones className="w-5 h-5 text-amber-600" />,
      iconBg: "bg-amber-50",
      progressColor: "bg-amber-500",
    },
    {
      id: "prod-4",
      name: "Smart Watch",
      soldCount: 120,
      percentage: 36,
      icon: <Watch className="w-5 h-5 text-rose-500" />,
      iconBg: "bg-rose-50",
      progressColor: "bg-rose-500",
    },
    {
      id: "prod-5",
      name: "Tablet",
      soldCount: 100,
      percentage: 28,
      icon: <Tablet className="w-5 h-5 text-purple-600" />,
      iconBg: "bg-purple-50",
      progressColor: "bg-purple-500",
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <h3 className="text-base font-bold text-gray-900 tracking-tight">
          Top Products
        </h3>
        <Link
          href="/inventory"
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-blue-50"
        >
          View All
        </Link>
      </div>

      {/* Product List with Progress Bars */}
      <div className="space-y-4 pt-3">
        {products.map((item) => (
          <div key={item.id} className="flex items-center gap-3.5 group">
            {/* Device Icon Container */}
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-gray-100 shadow-2xs ${item.iconBg}`}
            >
              {item.icon}
            </div>

            {/* Title & Progress Bar */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs sm:text-sm font-bold text-gray-800 truncate">
                  {item.name}
                </span>
                <span className="text-xs font-semibold text-gray-500 shrink-0 font-mono">
                  {item.soldCount} sold
                </span>
              </div>

              {/* Progress track */}
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${item.progressColor}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
