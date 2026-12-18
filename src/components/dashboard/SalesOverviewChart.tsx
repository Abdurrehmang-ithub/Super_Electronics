"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface DataPoint {
  month: string;
  value: number; // in thousands (K)
  formatted: string;
  x: number;
  y: number;
}

export function SalesOverviewChart() {
  const [selectedRange, setSelectedRange] = useState("Last 6 Months");
  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);

  // Data matching the curve in user screenshot:
  // Jan (~4.5K) -> Feb (~7.2K) -> Mar (~11.5K) -> Apr (~9.0K) -> May (~13.2K) -> Jun (~11.0K) -> Jul (~17.5K)
  const data: DataPoint[] = [
    { month: "Jan", value: 4.5, formatted: "$4,500", x: 45, y: 175 },
    { month: "Feb", value: 7.2, formatted: "$7,200", x: 125, y: 148 },
    { month: "Mar", value: 11.5, formatted: "$11,500", x: 205, y: 105 },
    { month: "Apr", value: 9.0, formatted: "$9,000", x: 285, y: 130 },
    { month: "May", value: 13.2, formatted: "$13,200", x: 365, y: 88 },
    { month: "Jun", value: 11.0, formatted: "$11,000", x: 445, y: 110 },
    { month: "Jul", value: 17.5, formatted: "$17,500", x: 525, y: 45 },
  ];

  // SVG curved path connecting the points smoothly
  // Points: (45,175), (125,148), (205,105), (285,130), (365,88), (445,110), (525,45)
  const pathData =
    "M 45 175 C 85 160, 95 155, 125 148 C 160 140, 175 112, 205 105 C 235 98, 255 125, 285 130 C 315 135, 335 95, 365 88 C 395 80, 415 105, 445 110 C 475 115, 495 55, 525 45";

  // Gradient area path: starts at line, wraps down to bottom baseline (y=210) and closes
  const areaData = `${pathData} L 525 210 L 45 210 Z`;

  const yTicks = [
    { label: "20K", y: 20 },
    { label: "15K", y: 68 },
    { label: "10K", y: 115 },
    { label: "5K", y: 162 },
    { label: "0", y: 210 },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <h3 className="text-base font-bold text-gray-900 tracking-tight">
          Sales Overview
        </h3>

        {/* Timeframe Dropdown */}
        <div className="relative">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 transition-colors"
          >
            <span>{selectedRange}</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Interactive Line Chart Canvas */}
      <div className="relative pt-6 pb-2 w-full">
        {/* Hover Tooltip */}
        {hoveredPoint && (
          <div
            className="absolute z-10 -top-1 pointer-events-none transform -translate-x-1/2 bg-gray-900 text-white text-[11px] font-semibold py-1 px-2.5 rounded-lg shadow-lg"
            style={{ left: `${(hoveredPoint.x / 570) * 100}%` }}
          >
            <div>{hoveredPoint.month}: {hoveredPoint.formatted}</div>
            <div className="w-2 h-2 bg-gray-900 rotate-45 mx-auto -mb-1 mt-0.5" />
          </div>
        )}

        <svg
          viewBox="0 0 570 240"
          className="w-full h-56 overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            {/* Linear Gradient for Area Fill */}
            <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.32" />
              <stop offset="80%" stopColor="#3B82F6" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines & Y Axis Labels */}
          {yTicks.map((tick) => (
            <g key={tick.label}>
              <text
                x="0"
                y={tick.y + 4}
                fill="#94A3B8"
                fontSize="11"
                fontWeight="500"
                fontFamily="sans-serif"
              >
                {tick.label}
              </text>
              <line
                x1="35"
                y1={tick.y}
                x2="550"
                y2={tick.y}
                stroke="#F1F5F9"
                strokeWidth="1.2"
                strokeDasharray="0"
              />
            </g>
          ))}

          {/* Area Fill */}
          <path d={areaData} fill="url(#salesGradient)" />

          {/* Curved Line Stroke */}
          <path
            d={pathData}
            fill="none"
            stroke="#3B82F6"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points / Circular Dots */}
          {data.map((point) => (
            <g
              key={point.month}
              className="cursor-pointer group"
              onMouseEnter={() => setHoveredPoint(point)}
              onMouseLeave={() => setHoveredPoint(null)}
            >
              {/* Outer pulsing ring on hover */}
              <circle
                cx={point.x}
                cy={point.y}
                r="7"
                fill="#93C5FD"
                opacity={hoveredPoint?.month === point.month ? "0.6" : "0"}
                className="transition-opacity"
              />
              {/* Core solid dot */}
              <circle
                cx={point.x}
                cy={point.y}
                r="4.5"
                fill="#2563EB"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                className="transition-transform group-hover:scale-125"
              />
            </g>
          ))}

          {/* X Axis Labels */}
          {data.map((point) => (
            <text
              key={point.month}
              x={point.x}
              y="232"
              fill="#94A3B8"
              fontSize="11"
              fontWeight="500"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              {point.month}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
