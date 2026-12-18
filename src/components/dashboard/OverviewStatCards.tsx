"use client";

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Users,
  Package,
  BarChart3,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: React.ReactNode;
  iconBgColor: string;
}

function StatCard({
  title,
  value,
  change,
  isPositive,
  icon,
  iconBgColor,
}: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
      <div className="flex items-center gap-4">
        {/* Colorful Rounded Icon Container */}
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm ${iconBgColor}`}
        >
          {icon}
        </div>

        {/* Text Info */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1 tracking-tight">
            {value}
          </h3>
          <div className="flex items-center gap-1 mt-1">
            {isPositive ? (
              <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{change}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-xs font-bold text-rose-600">
                <TrendingDown className="w-3.5 h-3.5" />
                <span>{change}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OverviewStatCards() {
  const cards: StatCardProps[] = [
    {
      title: "Total Revenue",
      value: "$24,580",
      change: "12.5%",
      isPositive: true,
      icon: <BarChart3 className="w-6 h-6 stroke-[2.5]" />,
      iconBgColor: "bg-blue-600 shadow-blue-500/20",
    },
    {
      title: "Total Orders",
      value: "1,248",
      change: "8.2%",
      isPositive: true,
      icon: <ShoppingCart className="w-6 h-6 stroke-[2.5]" />,
      iconBgColor: "bg-emerald-500 shadow-emerald-500/20",
    },
    {
      title: "Total Customers",
      value: "856",
      change: "15.4%",
      isPositive: true,
      icon: <Users className="w-6 h-6 stroke-[2.5]" />,
      iconBgColor: "bg-purple-600 shadow-purple-500/20",
    },
    {
      title: "Total Products",
      value: "320",
      change: "2.1%",
      isPositive: false,
      icon: <Package className="w-6 h-6 stroke-[2.5]" />,
      iconBgColor: "bg-rose-500 shadow-rose-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((c) => (
        <StatCard key={c.title} {...c} />
      ))}
    </div>
  );
}
