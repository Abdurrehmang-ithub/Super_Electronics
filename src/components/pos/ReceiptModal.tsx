"use client";

import React, { useRef, useState, useEffect } from "react";
import { Printer, X, CheckCircle2, RotateCcw, Building2, Phone, Calendar, User, Tag } from "lucide-react";
import { SaleInvoice } from "@/types";
import { getStoredShopSettings, DEFAULT_SETTINGS } from "@/lib/settings-storage";
import { printReceiptElement } from "@/lib/print-receipt";

interface ReceiptModalProps {
  invoice: SaleInvoice | null;
  isOpen: boolean;
  onClose: () => void;
  onNewSale: () => void;
}

export function ReceiptModal({ invoice, isOpen, onClose, onNewSale }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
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

  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    printReceiptElement(receiptRef.current, `Invoice-${invoice.invoice_number}`);
  };

  const formattedDate = new Date(invoice.invoice_date).toLocaleString("en-PK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:max-w-none print:w-full print:rounded-none">
        {/* Modal Top Bar (Hidden during Print) */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Sale Completed Successfully</h3>
              <p className="text-xs text-slate-400">Invoice #{invoice.invoice_number}</p>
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

        {/* Action Buttons Toolbar (Hidden during Print) */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Print Receipt (Thermal / A4)
          </button>
          <button
            type="button"
            onClick={onNewSale}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            New Sale (F2)
          </button>
        </div>

        {/* Printable Receipt Paper Container */}
        <div className="p-6 overflow-y-auto print:p-0 print:overflow-visible">
          <div
            ref={receiptRef}
            className="receipt-content max-w-[340px] sm:max-w-[380px] mx-auto p-4 sm:p-6 bg-white border border-dashed border-gray-300 rounded-xl shadow-xs print:border-none print:shadow-none print:p-0 print:max-w-none text-gray-900 font-mono text-xs"
          >
            {/* Receipt Header */}
            <div className="text-center pb-4 border-b border-dashed border-gray-300 space-y-1">
              {/* Dilkash Baizvi Mashallah Badge */}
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
              <p className="text-[11px] font-sans text-gray-600 font-medium">
                {shopSettings.tagline || "Solar Inverters • Tubular Batteries • UPS • Spare Parts"}
              </p>
              <p className="text-[10px] text-gray-500">
                {shopSettings.address || "Shop #12, Electronic Market, Hall Road, Lahore"}
              </p>
              <p className="text-[10px] text-gray-500">
                Ph: {shopSettings.phone || "+92 300 1234567"}
              </p>
            </div>

            {/* Invoice Meta */}
            <div className="py-3 border-b border-dashed border-gray-300 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-gray-500">Invoice No:</span>
                <span className="font-bold text-gray-900">{invoice.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date & Time:</span>
                <span className="text-gray-800">{formattedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Cashier:</span>
                <span className="text-gray-800">{invoice.created_by || "Admin / Cashier"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Customer:</span>
                <span className="font-medium text-gray-900">
                  {invoice.customer_name || "Walk-in Customer"}
                </span>
              </div>
              {invoice.customer_phone && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Phone:</span>
                  <span className="text-gray-800">{invoice.customer_phone}</span>
                </div>
              )}
            </div>

            {/* Items Table */}
            <div className="py-3 border-b border-dashed border-gray-300">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 font-sans text-[10px] uppercase">
                    <th className="pb-1">Item</th>
                    <th className="pb-1 text-center">Qty</th>
                    <th className="pb-1 text-right">Rate</th>
                    <th className="pb-1 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoice.items.map((item, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-1.5 pr-1">
                        <div className="font-medium text-gray-900 text-[11px] leading-tight">
                          {item.product_name}
                        </div>
                        <div className="text-[10px] text-gray-400 font-sans">
                          SKU: {item.sku}
                        </div>
                      </td>
                      <td className="py-1.5 text-center font-bold text-gray-800">
                        {item.quantity}
                      </td>
                      <td className="py-1.5 text-right text-gray-600 whitespace-nowrap">
                        {item.unit_price.toLocaleString()}
                      </td>
                      <td className="py-1.5 text-right font-bold text-gray-900 whitespace-nowrap">
                        {item.subtotal.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals & Payment Summary */}
            <div className="py-3 border-b border-dashed border-gray-300 space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({invoice.items.length} items):</span>
                <span>Rs. {invoice.subtotal.toLocaleString()}</span>
              </div>
              {invoice.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount:</span>
                  <span>- Rs. {invoice.discount_amount.toLocaleString()}</span>
                </div>
              )}
              {invoice.tax_amount > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>Tax:</span>
                  <span>Rs. {invoice.tax_amount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-1 border-t border-gray-200">
                <span>Total Amount:</span>
                <span className="font-sans font-black">Rs. {invoice.total_amount.toLocaleString()}</span>
              </div>

              <div className="pt-2 border-t border-dotted border-gray-200 space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>Payment Method:</span>
                  <span className="font-medium text-gray-900">{invoice.payment_method}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Paid Amount:</span>
                  <span className="font-bold">Rs. {invoice.paid_amount.toLocaleString()}</span>
                </div>
                {invoice.change_amount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                    <span>Change Returned (Baqaya):</span>
                    <span>Rs. {invoice.change_amount.toLocaleString()}</span>
                  </div>
                )}
                {invoice.paid_amount < invoice.total_amount && (
                  <div className="flex justify-between text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded">
                    <span>Remaining Balance:</span>
                    <span>Rs. {(invoice.total_amount - invoice.paid_amount).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Receipt Footer & Warranty Notes */}
            <div className="pt-4 text-center space-y-2">
              {invoice.notes && (
                <p className="text-[10px] text-gray-600 italic bg-gray-50 p-1.5 rounded">
                  Remarks: {invoice.notes}
                </p>
              )}
              <div className="text-[9px] text-gray-500 font-sans leading-relaxed space-y-1">
                <p className="font-semibold text-gray-700 uppercase">Terms & Warranty Policy</p>
                <p>
                  1. Official warranty requires physical warranty card & intact manufacturer seals.
                </p>
                <p>
                  2. Burn, short circuit, or water damage is strictly excluded from warranty.
                </p>
                <p>3. Goods once sold cannot be returned without original receipt.</p>
              </div>
              <div className="pt-2 text-[10px] text-gray-400 font-sans">
                *** THANK YOU FOR YOUR BUSINESS! ***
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
          .receipt-content,
          .receipt-content * {
            visibility: visible;
          }
          .receipt-content {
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
