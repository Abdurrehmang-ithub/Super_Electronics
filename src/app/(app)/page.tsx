"use client";

import React from "react";
import { OverviewStatCards } from "@/components/dashboard/OverviewStatCards";
import { SalesOverviewChart } from "@/components/dashboard/SalesOverviewChart";
import { OrderStatusDonut } from "@/components/dashboard/OrderStatusDonut";
import { RecentOrdersTable } from "@/components/dashboard/RecentOrdersTable";
import { TopProductsWidget } from "@/components/dashboard/TopProductsWidget";

export default function Home() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 1. Top Stat Cards (Total Revenue, Total Orders, Total Customers, Total Products) */}
      <OverviewStatCards />

      {/* 2. Middle Row: Sales Overview (Line Area Chart) & Order Status (Donut Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Sales Overview Line Chart (approx 60% / 7 cols) */}
        <div className="lg:col-span-7">
          <SalesOverviewChart />
        </div>

        {/* Order Status Donut Chart (approx 40% / 5 cols) */}
        <div className="lg:col-span-5">
          <OrderStatusDonut />
        </div>
      </div>

      {/* 3. Bottom Row: Recent Orders Table & Top Products Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Recent Orders Table (approx 60% / 7 cols) */}
        <div className="lg:col-span-7">
          <RecentOrdersTable />
        </div>

        {/* Top Products with Progress Bars (approx 40% / 5 cols) */}
        <div className="lg:col-span-5">
          <TopProductsWidget />
        </div>
      </div>
    </div>
  );
}
