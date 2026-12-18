"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Moon,
  Printer,
  X,
  Calendar,
  DollarSign,
  ShoppingCart,
  Wrench,
  CheckCircle2,
  Clock,
  Layers,
  FileText,
  CreditCard,
  Building2,
  TrendingUp,
  RotateCcw,
  User,
  Tag,
  Shield,
  Smartphone,
  Coins,
} from "lucide-react";
import { SaleInvoice, DetailedRepairJob } from "@/types";
import { getStoredShopSettings } from "@/lib/settings-storage";

interface EndOfDayModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoices: SaleInvoice[];
  repairs: DetailedRepairJob[];
}

function getTodayYmd(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function EndOfDayModal({ isOpen, onClose, invoices, repairs }: EndOfDayModalProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"summary" | "sales" | "repairs">("summary");

  // Defer new Date() evaluation into useEffect so Next.js prerender stays pure & stable
  useEffect(() => {
    if (!selectedDate) {
      setSelectedDate(getTodayYmd());
    }
  }, [selectedDate]);

  if (!isOpen) return null;

  const shopSettings = getStoredShopSettings();

  // Helper date checker
  const isTargetDate = (dateStr: string) => {
    if (!dateStr || !selectedDate) return false;
    try {
      const d = new Date(dateStr);
      const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      return ymd === selectedDate;
    } catch {
      return false;
    }
  };

  // 1. Filter Sales for selected day
  const dayInvoices = invoices.filter((inv) => isTargetDate(inv.invoice_date));

  // 2. Filter Repairs for selected day (either created today or delivered today)
  const dayRepairsCreated = repairs.filter((r) => isTargetDate(r.created_at));
  const dayRepairsDelivered = repairs.filter(
    (r) => (r.delivered_at && isTargetDate(r.delivered_at)) || (r.status === "Delivered" && isTargetDate(r.updated_at || r.created_at))
  );

  // Sales Metrics
  const totalSalesRevenue = dayInvoices.reduce((sum, inv) => sum + inv.total_amount, 0);
  const totalSalesPaid = dayInvoices.reduce((sum, inv) => sum + inv.paid_amount, 0);
  const totalSalesDiscounts = dayInvoices.reduce((sum, inv) => sum + inv.discount_amount, 0);
  const totalItemsSold = dayInvoices.reduce(
    (sum, inv) => sum + inv.items.reduce((s, item) => s + item.quantity, 0),
    0
  );

  // Repair Metrics
  const totalRepairRevenue = dayRepairsDelivered.reduce((sum, r) => sum + r.total_bill, 0);
  const totalRepairAdvanceCollected = dayRepairsCreated.reduce((sum, r) => sum + r.advance_paid, 0);
  const totalRepairLabor = dayRepairsDelivered.reduce((sum, r) => sum + r.labor_charges, 0);
  const totalRepairPartsRevenue = dayRepairsDelivered.reduce((sum, r) => sum + r.parts_total, 0);

  // Combined Total Business Revenue for the day
  const grandTotalRevenue = totalSalesRevenue + totalRepairRevenue;

  // Payment Breakdown across Sales and Repairs
  const payments = {
    cash: 0,
    bank: 0,
    jazzcash: 0,
    easypaisa: 0,
    card: 0,
    credit: 0,
  };

  // Add from sales
  dayInvoices.forEach((inv) => {
    const method = inv.payment_method?.toLowerCase() || "";
    const amount = inv.paid_amount;
    if (method.includes("cash")) payments.cash += amount;
    else if (method.includes("bank")) payments.bank += amount;
    else if (method.includes("jazz")) payments.jazzcash += amount;
    else if (method.includes("easy")) payments.easypaisa += amount;
    else if (method.includes("card")) payments.card += amount;
    else if (method.includes("credit") || method.includes("udhaar")) payments.credit += amount;
    else payments.cash += amount;
  });

  // Add from repairs (both delivered bills and advances taken today)
  dayRepairsDelivered.forEach((r) => {
    const method = r.payment_method?.toLowerCase() || "";
    const amount = r.paid_amount;
    if (method.includes("cash")) payments.cash += amount;
    else if (method.includes("bank")) payments.bank += amount;
    else if (method.includes("jazz")) payments.jazzcash += amount;
    else if (method.includes("easy")) payments.easypaisa += amount;
    else payments.cash += amount;
  });

  // Total Cash in Hand
  const cashInHand = payments.cash;
  const digitalPayments = payments.bank + payments.jazzcash + payments.easypaisa + payments.card;

  const handlePrint = () => {
    window.print();
  };

  const formattedDisplayDate = useMemo(() => {
    if (!selectedDate) return "Today's Closing";
    try {
      return new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-PK", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:max-w-none print:w-full print:rounded-none">
        {/* Modal Top Header (Hidden on print) */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base flex items-center gap-2">
                End of Day Closing (Z-Report / Rozaana Hisaab)
              </h3>
              <p className="text-xs text-slate-400">
                Super Electronic • Daily POS Sales &amp; Repairing Services Settlement
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3.5 py-1.5 rounded-lg text-xs transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4" />
              Print Day Close Slip
            </button>
            <button
              onClick={onClose}
              type="button"
              className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Date Selector & Navigation Strip (Hidden on print) */}
        <div className="px-6 py-3 bg-slate-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-700 flex items-center gap-1">
              <Calendar className="w-4 h-4 text-blue-600" />
              Closing Date:
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-white border border-gray-300 rounded-lg px-2.5 py-1 text-xs font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
            {selectedDate && selectedDate !== getTodayYmd() && (
              <button
                type="button"
                onClick={() => setSelectedDate(getTodayYmd())}
                className="text-xs text-blue-600 hover:underline font-semibold"
              >
                Reset to Today
              </button>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("summary")}
              className={`px-3 py-1 rounded font-semibold transition-colors ${
                activeTab === "summary"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Summary Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("sales")}
              className={`px-3 py-1 rounded font-semibold transition-colors ${
                activeTab === "sales"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Sales Invoices ({dayInvoices.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("repairs")}
              className={`px-3 py-1 rounded font-semibold transition-colors ${
                activeTab === "repairs"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Repairs &amp; Service ({dayRepairsDelivered.length + dayRepairsCreated.length})
            </button>
          </div>
        </div>

        {/* Scrollable Report Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 print:p-0 print:overflow-visible">
          {/* Printable Report Wrapper */}
          <div ref={printRef} className="day-close-printable space-y-6">
            {/* Report Header for Print */}
            <div className="text-center pb-4 border-b border-gray-200">
              <div className="text-xl font-black text-gray-900 font-sans tracking-tight">
                {shopSettings.shopName || "SUPER ELECTRONIC"}
              </div>
              <p className="text-xs text-gray-600 font-medium">
                {shopSettings.tagline || "Solar Inverters • Tubular Batteries • UPS • Spare Parts"}
              </p>
              <p className="text-[11px] text-gray-500">
                {shopSettings.address || "Shop #12, Electronic Market, Hall Road, Lahore"} • Ph: {shopSettings.phone || "+92 300 1234567"}
              </p>
              <div className="inline-block mt-2 px-4 py-1 rounded-full bg-slate-900 text-white text-xs font-bold uppercase tracking-wider">
                DAILY REGISTER CLOSING SUMMARY (Z-REPORT)
              </div>
              <p className="text-xs font-bold text-blue-700 mt-1">{formattedDisplayDate}</p>
            </div>

            {/* Top 4 Key Financial Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* Grand Total Revenue */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100/60 border border-blue-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">
                  Kul Aamdan (Total Day Revenue)
                </span>
                <p className="text-2xl font-black text-blue-900 mt-1 font-sans">
                  Rs. {grandTotalRevenue.toLocaleString()}
                </p>
                <span className="text-[10px] text-blue-600 mt-0.5 block font-medium">
                  Sales Rs. {totalSalesRevenue.toLocaleString()} + Repairs Rs. {totalRepairRevenue.toLocaleString()}
                </span>
              </div>

              {/* Cash in Drawer */}
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 border border-emerald-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block flex items-center justify-between">
                  <span>Cash in Hand (Counter)</span>
                  <Coins className="w-3.5 h-3.5 text-emerald-600" />
                </span>
                <p className="text-2xl font-black text-emerald-900 mt-1 font-sans">
                  Rs. {cashInHand.toLocaleString()}
                </p>
                <span className="text-[10px] text-emerald-700 mt-0.5 block font-medium">
                  Physical cash collected today
                </span>
              </div>

              {/* Digital & Online Payments */}
              <div className="bg-gradient-to-br from-purple-50 to-purple-100/60 border border-purple-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block flex items-center justify-between">
                  <span>Online / Bank Transfer</span>
                  <Smartphone className="w-3.5 h-3.5 text-purple-600" />
                </span>
                <p className="text-2xl font-black text-purple-900 mt-1 font-sans">
                  Rs. {digitalPayments.toLocaleString()}
                </p>
                <span className="text-[10px] text-purple-600 mt-0.5 block font-medium">
                  JazzCash, Easypaisa, Bank accounts
                </span>
              </div>

              {/* Transactions Count */}
              <div className="bg-gradient-to-br from-amber-50 to-amber-100/60 border border-amber-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block flex items-center justify-between">
                  <span>Total Day Activity</span>
                  <Layers className="w-3.5 h-3.5 text-amber-600" />
                </span>
                <p className="text-2xl font-black text-amber-900 mt-1 font-sans">
                  {dayInvoices.length + dayRepairsDelivered.length} Orders
                </p>
                <span className="text-[10px] text-amber-700 mt-0.5 block font-medium">
                  {dayInvoices.length} sales bills • {dayRepairsDelivered.length} repairs completed
                </span>
              </div>
            </div>

            {/* TAB 1: Summary Overview */}
            {(activeTab === "summary" || typeof window === "undefined") && (
              <div className="space-y-5">
                {/* 2 Main Columns: Sales vs Repairs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left Column: POS Sales Breakdown */}
                  <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                      <div className="flex items-center gap-2 font-bold text-sm text-gray-900">
                        <ShoppingCart className="w-4 h-4 text-blue-600" />
                        POS Farokht (Sales Summary)
                      </div>
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold">
                        {dayInvoices.length} Invoices
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-gray-600">
                        <span>Total Items / Units Sold:</span>
                        <span className="font-bold text-gray-900">{totalItemsSold} pcs/units</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Gross Sales Value:</span>
                        <span className="font-bold font-mono">
                          Rs. {(totalSalesRevenue + totalSalesDiscounts).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-emerald-600">
                        <span>Total Discounts Given:</span>
                        <span className="font-bold font-mono">- Rs. {totalSalesDiscounts.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-gray-900 pt-1.5 border-t border-gray-100">
                        <span>Net Sales Total:</span>
                        <span className="text-blue-700 font-sans">Rs. {totalSalesRevenue.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Repairing & Service Summary */}
                  <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                      <div className="flex items-center gap-2 font-bold text-sm text-gray-900">
                        <Wrench className="w-4 h-4 text-amber-600" />
                        Murammat (Repair Services Summary)
                      </div>
                      <span className="text-xs bg-amber-50 text-amber-800 px-2 py-0.5 rounded font-bold">
                        {dayRepairsDelivered.length} Delivered
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-gray-600">
                        <span>New Devices Received Today:</span>
                        <span className="font-bold text-gray-900">{dayRepairsCreated.length} units</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Labor &amp; Inspection Fees:</span>
                        <span className="font-bold font-mono">Rs. {totalRepairLabor.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Replaced Parts / Components:</span>
                        <span className="font-bold font-mono">Rs. {totalRepairPartsRevenue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Advance Deposits Received:</span>
                        <span className="font-bold font-mono text-blue-600">
                          Rs. {totalRepairAdvanceCollected.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-gray-900 pt-1.5 border-t border-gray-100">
                        <span>Total Repair Billing:</span>
                        <span className="text-amber-800 font-sans">Rs. {totalRepairRevenue.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cashier Channel Settlement Table */}
                <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 space-y-3">
                  <div className="font-bold text-xs text-gray-900 uppercase tracking-wider">
                    Payment Method Reconciliation (Wusooliyan)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-xs">
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200 text-center">
                      <span className="text-gray-500 text-[10px] block">💵 Cash</span>
                      <span className="font-bold text-emerald-800 text-sm font-sans block mt-0.5">
                        Rs. {payments.cash.toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200 text-center">
                      <span className="text-gray-500 text-[10px] block">🏦 Bank</span>
                      <span className="font-bold text-blue-800 text-sm font-sans block mt-0.5">
                        Rs. {payments.bank.toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200 text-center">
                      <span className="text-gray-500 text-[10px] block">📱 JazzCash</span>
                      <span className="font-bold text-rose-800 text-sm font-sans block mt-0.5">
                        Rs. {payments.jazzcash.toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200 text-center">
                      <span className="text-gray-500 text-[10px] block">📲 Easypaisa</span>
                      <span className="font-bold text-emerald-700 text-sm font-sans block mt-0.5">
                        Rs. {payments.easypaisa.toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200 text-center">
                      <span className="text-gray-500 text-[10px] block">💳 Card</span>
                      <span className="font-bold text-purple-800 text-sm font-sans block mt-0.5">
                        Rs. {payments.card.toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200 text-center">
                      <span className="text-gray-500 text-[10px] block">📝 Udhaar / Due</span>
                      <span className="font-bold text-amber-800 text-sm font-sans block mt-0.5">
                        Rs. {payments.credit.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Itemized Sales Invoices */}
            {activeTab === "sales" && (
              <div className="space-y-3">
                <div className="font-bold text-xs text-gray-900 uppercase tracking-wider">
                  Today&apos;s POS Sales Transactions ({dayInvoices.length})
                </div>
                {dayInvoices.length === 0 ? (
                  <p className="text-xs text-gray-400 py-8 text-center">Is din koi POS sale nahi hui.</p>
                ) : (
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-gray-600 text-[10px] uppercase font-bold">
                        <tr>
                          <th className="py-2 px-3">Time</th>
                          <th className="py-2 px-3">Invoice #</th>
                          <th className="py-2 px-3">Customer</th>
                          <th className="py-2 px-3">Items</th>
                          <th className="py-2 px-3">Payment</th>
                          <th className="py-2 px-3 text-right">Total Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {dayInvoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-slate-50">
                            <td className="py-2 px-3 text-gray-500 font-mono">
                              {new Date(inv.invoice_date).toLocaleTimeString("en-PK", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>
                            <td className="py-2 px-3 font-mono font-bold text-blue-700">
                              {inv.invoice_number}
                            </td>
                            <td className="py-2 px-3 font-medium text-gray-900">{inv.customer_name}</td>
                            <td className="py-2 px-3 text-gray-500">{inv.items.length} items</td>
                            <td className="py-2 px-3">
                              <span className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-medium">
                                {inv.payment_method}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-right font-bold text-gray-900 font-sans">
                              Rs. {inv.total_amount.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Itemized Repairs */}
            {activeTab === "repairs" && (
              <div className="space-y-3">
                <div className="font-bold text-xs text-gray-900 uppercase tracking-wider">
                  Today&apos;s Repair Jobs ({dayRepairsDelivered.length + dayRepairsCreated.length})
                </div>
                {dayRepairsDelivered.length === 0 && dayRepairsCreated.length === 0 ? (
                  <p className="text-xs text-gray-400 py-8 text-center">Is din koi repair record nahi mila.</p>
                ) : (
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-gray-600 text-[10px] uppercase font-bold">
                        <tr>
                          <th className="py-2 px-3">Ticket #</th>
                          <th className="py-2 px-3">Customer</th>
                          <th className="py-2 px-3">Device &amp; Model</th>
                          <th className="py-2 px-3">Status</th>
                          <th className="py-2 px-3 text-right">Advance Paid</th>
                          <th className="py-2 px-3 text-right">Total Bill</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {[...dayRepairsDelivered, ...dayRepairsCreated]
                          .filter((v, i, a) => a.findIndex((t) => t.id === v.id) === i)
                          .map((job) => (
                            <tr key={job.id} className="hover:bg-slate-50">
                              <td className="py-2 px-3 font-mono font-bold text-amber-700">
                                {job.ticket_number}
                              </td>
                              <td className="py-2 px-3 font-medium text-gray-900">{job.customer_name}</td>
                              <td className="py-2 px-3 text-gray-700">
                                {job.device_type} - {job.brand_model}
                              </td>
                              <td className="py-2 px-3">
                                <span
                                  className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                    job.status === "Delivered"
                                      ? "bg-slate-100 text-slate-800"
                                      : job.status === "Ready for Pickup"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-amber-100 text-amber-800"
                                  }`}
                                >
                                  {job.status}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-gray-600">
                                Rs. {job.advance_paid.toLocaleString()}
                              </td>
                              <td className="py-2 px-3 text-right font-bold text-gray-900 font-sans">
                                Rs. {job.total_bill.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Print Signatures */}
            <div className="pt-6 border-t border-gray-300 hidden print:flex justify-between items-end text-xs text-gray-600">
              <div className="text-center">
                <div className="w-36 border-b border-gray-400 mb-1" />
                <span>Cashier / Counter In-charge</span>
              </div>
              <div className="text-center">
                <div className="w-36 border-b border-gray-400 mb-1" />
                <span>Shop Owner / Manager Signature</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .day-close-printable,
          .day-close-printable * {
            visibility: visible;
          }
          .day-close-printable {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            padding: 16px !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
