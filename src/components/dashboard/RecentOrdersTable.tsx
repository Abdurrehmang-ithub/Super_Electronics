"use client";

import React from "react";
import Link from "next/link";

interface OrderRow {
  id: string;
  customer: string;
  product: string;
  status: "Delivered" | "Processing" | "Shipped" | "Cancelled";
  amount: string;
}

export function RecentOrdersTable() {
  const orders: OrderRow[] = [
    {
      id: "#1001",
      customer: "Alice Smith",
      product: "Laptop",
      status: "Delivered",
      amount: "$1,200",
    },
    {
      id: "#1002",
      customer: "Brian Lee",
      product: "Smartphone",
      status: "Processing",
      amount: "$800",
    },
    {
      id: "#1003",
      customer: "Carol White",
      product: "Headphones",
      status: "Shipped",
      amount: "$150",
    },
    {
      id: "#1004",
      customer: "David Kim",
      product: "Smart Watch",
      status: "Delivered",
      amount: "$250",
    },
    {
      id: "#1005",
      customer: "Emma Brown",
      product: "Tablet",
      status: "Cancelled",
      amount: "$400",
    },
  ];

  const getStatusBadge = (status: OrderRow["status"]) => {
    switch (status) {
      case "Delivered":
        return (
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100/70 text-emerald-700">
            Delivered
          </span>
        );
      case "Processing":
        return (
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-100/70 text-blue-700">
            Processing
          </span>
        );
      case "Shipped":
        return (
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-100/70 text-amber-800">
            Shipped
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-rose-100/70 text-rose-700">
            Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <h3 className="text-base font-bold text-gray-900 tracking-tight">
          Recent Orders
        </h3>
        <Link
          href="/sales"
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-blue-50"
        >
          View All
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto pt-2">
        <table className="w-full text-left text-sm text-gray-700">
          <thead>
            <tr className="text-xs font-bold text-gray-400 border-b border-gray-100">
              <th className="pb-3 font-semibold">Order ID</th>
              <th className="pb-3 font-semibold">Customer</th>
              <th className="pb-3 font-semibold">Product</th>
              <th className="pb-3 font-semibold text-center">Status</th>
              <th className="pb-3 font-semibold text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs sm:text-sm font-medium">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="hover:bg-gray-50/60 transition-colors"
              >
                {/* Order ID */}
                <td className="py-3.5 font-bold text-blue-600 font-mono">
                  {order.id}
                </td>

                {/* Customer */}
                <td className="py-3.5 text-gray-800 font-semibold">
                  {order.customer}
                </td>

                {/* Product */}
                <td className="py-3.5 text-gray-500">
                  {order.product}
                </td>

                {/* Status */}
                <td className="py-3.5 text-center">
                  {getStatusBadge(order.status)}
                </td>

                {/* Amount */}
                <td className="py-3.5 text-right font-bold text-gray-900 font-mono">
                  {order.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
