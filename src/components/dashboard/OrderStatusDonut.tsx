"use client";

import React, { useState } from "react";

interface StatusItem {
  label: string;
  percentage: number;
  count: number;
  color: string;
  bgColor: string;
}

export function OrderStatusDonut() {
  const [activeItem, setActiveItem] = useState<StatusItem | null>(null);

  const statuses: StatusItem[] = [
    {
      label: "Delivered",
      percentage: 58,
      count: 724,
      color: "#10B981", // green
      bgColor: "bg-emerald-500",
    },
    {
      label: "Processing",
      percentage: 18,
      count: 225,
      color: "#3B82F6", // blue
      bgColor: "bg-blue-500",
    },
    {
      label: "Shipped",
      percentage: 12,
      count: 150,
      color: "#F59E0B", // amber / orange
      bgColor: "bg-amber-500",
    },
    {
      label: "Cancelled",
      percentage: 8,
      count: 100,
      color: "#F43F5E", // red / pink
      bgColor: "bg-rose-500",
    },
    {
      label: "Pending",
      percentage: 4,
      count: 49,
      color: "#8B5CF6", // purple
      bgColor: "bg-purple-500",
    },
  ];

  const totalOrders = 1248;
  const radius = 64;
  const circumference = 2 * Math.PI * radius; // ~402.12

  // Compute stroke offsets
  let accumulatedPercent = 0;
  const segments = statuses.map((item) => {
    const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
    accumulatedPercent += item.percentage;
    return {
      ...item,
      strokeDasharray,
      strokeDashoffset,
    };
  });

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <h3 className="text-base font-bold text-gray-900 tracking-tight">
          Order Status
        </h3>
        <span className="text-xs font-semibold text-gray-400">
          Total: {totalOrders}
        </span>
      </div>

      {/* Donut Chart & Legend Container */}
      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 pt-4 pb-2">
        {/* SVG Donut Chart with Center Text */}
        <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
            {/* Background ring */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="transparent"
              stroke="#F1F5F9"
              strokeWidth="20"
            />

            {/* Colored Segment Rings */}
            {segments.map((seg) => (
              <circle
                key={seg.label}
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth="20"
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                className="transition-all duration-300 hover:opacity-85 cursor-pointer"
                onMouseEnter={() => setActiveItem(seg)}
                onMouseLeave={() => setActiveItem(null)}
              />
            ))}
          </svg>

          {/* Center Cutout Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-2xl font-extrabold text-gray-900 leading-none">
              {activeItem ? activeItem.count : "1,248"}
            </span>
            <span className="text-xs font-semibold text-gray-400 mt-1">
              {activeItem ? activeItem.label : "Orders"}
            </span>
          </div>
        </div>

        {/* Legend List */}
        <div className="space-y-2.5 w-full sm:w-auto">
          {statuses.map((item) => (
            <div
              key={item.label}
              onMouseEnter={() => setActiveItem(item)}
              onMouseLeave={() => setActiveItem(null)}
              className={`flex items-center justify-between sm:justify-start gap-4 px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                activeItem?.label === item.label ? "bg-gray-50" : ""
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs font-semibold text-gray-700 min-w-[75px]">
                  {item.label}
                </span>
              </div>
              <span className="text-xs font-bold text-gray-900 font-mono">
                {item.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
