"use client";

import React, { useRef, useState, useEffect } from "react";
import { Printer, X, CheckCircle2, Wrench, Shield, Calendar, User, Phone, Tag, Building2, Clock, AlertTriangle } from "lucide-react";
import { DetailedRepairJob } from "@/types";
import { getStoredShopSettings, DEFAULT_SETTINGS } from "@/lib/settings-storage";
import { printReceiptElement } from "@/lib/print-receipt";

interface RepairReceiptModalProps {
  job: DetailedRepairJob | null;
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: "intake_ticket" | "final_bill";
}

export function RepairReceiptModal({
  job,
  isOpen,
  onClose,
  defaultMode = "final_bill",
}: RepairReceiptModalProps) {
  const [slipMode, setSlipMode] = useState<"intake_ticket" | "final_bill">(defaultMode);
  const printRef = useRef<HTMLDivElement>(null);
  const [shopSettings, setShopSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    setShopSettings(getStoredShopSettings());
    const handleSettingsChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail?.settings) setShopSettings(customEvent.detail.settings);
      else setShopSettings(getStoredShopSettings());
    };
    window.addEventListener("super_electronic_settings_changed", handleSettingsChange);
    return () => window.removeEventListener("super_electronic_settings_changed", handleSettingsChange);
  }, [isOpen]);

  if (!isOpen || !job) return null;

  const handlePrint = () => {
    printReceiptElement(printRef.current, `Repair-${job.ticket_number}`);
  };

  const formattedCreatedDate = new Date(job.created_at).toLocaleString("en-PK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedDeliveryDate = job.estimated_delivery_date
    ? new Date(job.estimated_delivery_date).toLocaleDateString("en-PK", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "1-3 Business Days";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:max-w-none print:w-full print:rounded-none">
        {/* Top Control Bar (Hidden on print) */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">
                {slipMode === "intake_ticket" ? "Customer Claim Ticket" : "Repair Tax Invoice & Bill"}
              </h3>
              <p className="text-xs text-slate-400">Ticket #{job.ticket_number}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Mode Toggle (Hidden on print) */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-300">
            <button
              type="button"
              onClick={() => setSlipMode("final_bill")}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                slipMode === "final_bill"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Final Bill / Invoice
            </button>
            <button
              type="button"
              onClick={() => setSlipMode("intake_ticket")}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                slipMode === "intake_ticket"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Intake Claim Slip
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-1.5 rounded-lg text-xs transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>
        </div>

        {/* Receipt Container */}
        <div className="p-6 overflow-y-auto print:p-0 print:overflow-visible">
          <div
            ref={printRef}
            className="repair-receipt-content max-w-[340px] sm:max-w-[380px] mx-auto p-4 sm:p-6 bg-white border border-dashed border-gray-300 rounded-xl shadow-xs print:border-none print:shadow-none print:p-0 print:max-w-none text-gray-900 font-mono text-xs"
          >
            {/* Header */}
            <div className="text-center pb-3 border-b border-dashed border-gray-300 space-y-1">
              {/* Baizvi Mashallah Badge */}
              <div className="inline-block px-4 py-0.5 mb-1 rounded-full border border-gray-400 bg-gray-50 text-gray-900">
                <span
                  className="text-base font-bold tracking-wide"
                  style={{
                    fontFamily: "'Times New Roman', 'Traditional Arabic', 'Arabic Typesetting', serif",
                    direction: "rtl",
                  }}
                >
                  ✦ مَا شَاءَ اللّٰهُ ✦
                </span>
              </div>

              <div className="flex items-center justify-center gap-1.5 font-sans font-black text-lg text-slate-900 tracking-tight">
                <span className="w-6 h-6 rounded bg-blue-600 text-white flex items-center justify-center font-bold text-xs uppercase">
                  {shopSettings.shopName.slice(0, 2) || "SE"}
                </span>
                {shopSettings.shopName || "SUPER ELECTRONIC"}
              </div>
              <p className="text-[11px] font-sans text-gray-700 font-bold uppercase tracking-wider">
                {shopSettings.tagline || "Expert Solar & Electronics Repair Center"}
              </p>
              <p className="text-[10px] text-gray-500">
                Inverters • Home UPS • Stabilizers • Solar Charge Controllers
              </p>
              <p className="text-[10px] text-gray-500">
                {shopSettings.address || "Shop #12, Electronic Market, Hall Road, Lahore"} • Ph: {shopSettings.phone || "0300-1234567"}
              </p>
              <div className="pt-1">
                <span className="inline-block bg-slate-900 text-white text-[10px] font-sans font-bold px-3 py-0.5 rounded uppercase">
                  {slipMode === "intake_ticket" ? "CUSTOMER INTAKE CLAIM TICKET" : "FINAL REPAIR DELIVERY BILL"}
                </span>
              </div>
            </div>

            {/* Ticket & Customer Metadata */}
            <div className="py-2.5 border-b border-dashed border-gray-300 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-gray-500">Ticket No:</span>
                <span className="font-bold text-gray-900">{job.ticket_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date Received:</span>
                <span className="text-gray-800">{formattedCreatedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Customer Name:</span>
                <span className="font-bold text-gray-900">{job.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Phone:</span>
                <span className="text-gray-900 font-medium">{job.customer_phone}</span>
              </div>
              {job.customer_address && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Address:</span>
                  <span className="text-gray-800 truncate max-w-[200px]">{job.customer_address}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Assigned Tech:</span>
                <span className="text-gray-800">{job.assigned_technician}</span>
              </div>
            </div>

            {/* Device & Fault Specification */}
            <div className="py-2.5 border-b border-dashed border-gray-300 space-y-1.5 text-[11px]">
              <div className="font-sans font-bold text-gray-800 text-xs border-b border-gray-100 pb-0.5">
                Device Details
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Type & Model:</span>
                <span className="font-bold text-gray-900">{job.device_type} - {job.brand_model}</span>
              </div>
              {job.serial_number && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Serial No:</span>
                  <span className="text-gray-800 font-mono">{job.serial_number}</span>
                </div>
              )}
              <div className="bg-amber-50/60 p-2 rounded border border-amber-100 text-[10px] space-y-1">
                <div className="text-amber-900 font-semibold">Reported Issue:</div>
                <div className="text-amber-800 italic">{job.reported_fault}</div>
              </div>
              {job.accessories_included && (
                <div className="text-[10px] text-gray-600">
                  <span className="text-gray-500 font-medium">Accessories:</span> {job.accessories_included}
                </div>
              )}
            </div>

            {/* If Final Bill: Show itemized parts and labor */}
            {slipMode === "final_bill" && (
              <div className="py-2.5 border-b border-dashed border-gray-300">
                <div className="font-sans font-bold text-gray-800 text-xs mb-1.5">
                  Parts Replaced & Services
                </div>
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500 font-sans text-[10px] uppercase">
                      <th className="pb-1">Item / Service</th>
                      <th className="pb-1 text-center">Qty</th>
                      <th className="pb-1 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr className="align-top">
                      <td className="py-1 text-gray-900 font-medium">
                        Service & Labor Inspection Charges
                      </td>
                      <td className="py-1 text-center font-bold text-gray-600">1</td>
                      <td className="py-1 text-right font-bold text-gray-900">
                        {job.labor_charges.toLocaleString()}
                      </td>
                    </tr>
                    {job.parts_used.map((part, idx) => (
                      <tr key={idx} className="align-top">
                        <td className="py-1 pr-1">
                          <div className="text-gray-900 font-medium">{part.name}</div>
                          <div className="text-[9px] text-gray-400">@ Rs. {part.unit_price.toLocaleString()}</div>
                        </td>
                        <td className="py-1 text-center font-bold text-gray-600">{part.quantity}</td>
                        <td className="py-1 text-right font-bold text-gray-900">
                          {part.subtotal.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Billing Totals & Deposit */}
            <div className="py-3 border-b border-dashed border-gray-300 space-y-1.5 text-xs">
              {slipMode === "final_bill" ? (
                <>
                  <div className="flex justify-between text-gray-600">
                    <span>Labor & Diagnostic Charges:</span>
                    <span>Rs. {job.labor_charges.toLocaleString()}</span>
                  </div>
                  {job.parts_total > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Parts & Components ({job.parts_used.length}):</span>
                      <span>Rs. {job.parts_total.toLocaleString()}</span>
                    </div>
                  )}
                  {job.discount_amount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Discount:</span>
                      <span>- Rs. {job.discount_amount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-gray-900 pt-1 border-t border-gray-200">
                    <span>Total Repair Bill:</span>
                    <span className="font-sans font-black">Rs. {job.total_bill.toLocaleString()}</span>
                  </div>

                  <div className="pt-2 border-t border-dotted border-gray-200 space-y-1">
                    <div className="flex justify-between text-gray-600">
                      <span>Advance Received at Intake:</span>
                      <span>Rs. {job.advance_paid.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                      <span>Net Balance Settled:</span>
                      <span className="font-bold">Rs. {job.balance_due.toLocaleString()}</span>
                    </div>
                    {job.warranty_days > 0 ? (
                      <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                        <span>Service Warranty:</span>
                        <span>{job.warranty_days} Days Official Warranty</span>
                      </div>
                    ) : (
                      <div className="flex justify-between text-gray-500 text-[10px]">
                        <span>Warranty:</span>
                        <span>No Warranty (Tested OK at Delivery)</span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                /* Intake Ticket Mode */
                <>
                  <div className="flex justify-between text-gray-600">
                    <span>Estimated Repair Cost:</span>
                    <span className="font-bold text-gray-900">
                      Rs. {(job.total_bill || job.labor_charges).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Advance Deposit Paid:</span>
                    <span className="font-bold text-blue-700">Rs. {job.advance_paid.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Estimated Ready Date:</span>
                    <span className="font-medium text-gray-900">{formattedDeliveryDate}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Current Status:</span>
                    <span className="font-bold text-amber-700 uppercase bg-amber-50 px-2 py-0.5 rounded">
                      {job.status}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Terms & Footer */}
            <div className="pt-3 text-center space-y-2">
              <div className="text-[9px] text-gray-500 font-sans leading-relaxed space-y-1">
                <p className="font-semibold text-gray-700 uppercase">
                  {slipMode === "intake_ticket" ? "Important Terms For Customer" : "Warranty & Claim Policy"}
                </p>
                {slipMode === "intake_ticket" ? (
                  <>
                    <p>1. Please bring this original receipt token to collect your device.</p>
                    <p>2. Advance deposit is non-refundable once diagnosis/soldering has begun.</p>
                    <p>3. Devices not claimed within 30 days will not be shop liability.</p>
                  </>
                ) : (
                  <>
                    <p>1. Warranty applies only to replaced parts mentioned in this bill.</p>
                    <p>2. High voltage surge, lightning, or water burn voids warranty.</p>
                    <p>3. Thank you for choosing Super Electronic Service Center!</p>
                  </>
                )}
              </div>

              {/* Signature Lines */}
              <div className="pt-4 flex justify-between items-end text-[10px] text-gray-400 font-sans">
                <div className="text-center">
                  <div className="w-24 border-b border-gray-400 mb-1" />
                  <span>Customer Signature</span>
                </div>
                <div className="text-center">
                  <div className="w-24 border-b border-gray-400 mb-1" />
                  <span>Shop Stamp / Tech</span>
                </div>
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
          .repair-receipt-content,
          .repair-receipt-content * {
            visibility: visible;
          }
          .repair-receipt-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm !important;
            max-width: 80mm !important;
            margin: 0 auto !important;
            padding: 8px !important;
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
