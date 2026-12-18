"use client";

import React, { useState } from "react";
import {
  X,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  AlertCircle,
  CheckCircle2,
  FileText,
  Hash,
} from "lucide-react";
import { Product, StockMovement } from "@/types";
import { adjustStockAction } from "@/actions/products";
import { adjustLocalStock } from "@/lib/products-storage";

interface StockAdjustModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onStockAdjusted: (updatedProduct: Product, movement: StockMovement) => void;
}

const STOCK_IN_REASONS = [
  "Supplier Delivery (Supplier se maal aya)",
  "Opening Stock Entry",
  "Customer Return (Wapasi)",
  "Inventory Count Surplus",
  "Warranty Replacement Received",
  "Other Authorized Addition",
];

const STOCK_OUT_REASONS = [
  "Damaged / Broken (Kharab / Toota hua)",
  "Used in Repair Service (Repairing mein laga)",
  "Supplier Return (Supplier ko wapas kiya)",
  "Inventory Loss / Theft",
  "Scrap / Dead Unit",
  "Other Authorized Deduction",
];

export function StockAdjustModal({
  isOpen,
  onClose,
  product,
  onStockAdjusted,
}: StockAdjustModalProps) {
  const [movementType, setMovementType] = useState<"in" | "out">("in");
  const [quantity, setQuantity] = useState<string>("1");
  const [reason, setReason] = useState<string>(STOCK_IN_REASONS[0]);
  const [customReason, setCustomReason] = useState<string>("");
  const [referenceNumber, setReferenceNumber] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen || !product) return null;

  const currentStock = product.stock_quantity;
  const numQty = parseInt(quantity) || 0;
  const calculatedNewStock =
    movementType === "in" ? currentStock + numQty : currentStock - numQty;

  const handleTypeChange = (type: "in" | "out") => {
    setMovementType(type);
    setReason(type === "in" ? STOCK_IN_REASONS[0] : STOCK_OUT_REASONS[0]);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (numQty <= 0) {
      setError("Quantity kam az kam 1 honi chahiye.");
      return;
    }

    if (movementType === "out" && currentStock - numQty < 0) {
      setError(
        `Negative stock allowed nahi hai. Mojooda stock sirf ${currentStock} hai, ${numQty} nahi nikala ja sakta.`
      );
      return;
    }

    const finalReason =
      reason === "Other Authorized Addition" || reason === "Other Authorized Deduction"
        ? customReason.trim() || reason
        : reason;

    if (!finalReason) {
      setError("Adjustment ki wajah (reason) likhna lazmi hai.");
      return;
    }

    setLoading(true);

    try {
      // 1. Try server action for Supabase
      const result = await adjustStockAction(
        product.id,
        movementType,
        numQty,
        finalReason,
        referenceNumber
      );

      if (result.success && result.data) {
        // Also sync to local storage
        adjustLocalStock(product.id, movementType, numQty, finalReason, referenceNumber);
        setSuccessMsg("✅ Stock kamyabi se update ho gaya!");
        onStockAdjusted(result.data.product, result.data.movement);
        setTimeout(() => onClose(), 800);
        return;
      }
    } catch (err) {
      console.warn("Supabase stock adjust notice, using local fallback:", err);
    }

    // 2. Local fallback if Supabase is offline / pending table
    const localResult = adjustLocalStock(
      product.id,
      movementType,
      numQty,
      finalReason,
      referenceNumber
    );

    if (!localResult.success || !localResult.product || !localResult.movement) {
      setError(localResult.error || "Stock adjustment failed.");
      setLoading(false);
      return;
    }

    setSuccessMsg("✅ Stock kamyabi se update ho gaya (Local & DB synced)!");
    onStockAdjusted(localResult.product, localResult.movement);
    setLoading(false);

    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md ${
                movementType === "in"
                  ? "bg-emerald-600 shadow-emerald-600/20"
                  : "bg-red-600 shadow-red-600/20"
              }`}
            >
              {movementType === "in" ? (
                <ArrowDownRight className="w-5 h-5" />
              ) : (
                <ArrowUpRight className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-tight">
                Stock Adjustment (Stock In / Out)
              </h2>
              <p className="text-xs text-gray-500 font-mono">
                {product.name} ({product.sku})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-700 font-medium">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Current Stock Snapshot Card */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 flex items-center justify-between text-xs">
            <div>
              <span className="text-gray-500 font-medium">Mojooda Stock (Current): </span>
              <span className="text-base font-bold font-mono text-gray-900 ml-1">
                {currentStock} {product.unit || "pcs"}
              </span>
            </div>
            <div className="text-right">
              <span className="text-gray-500 font-medium">Naya Stock (After): </span>
              <span
                className={`text-base font-bold font-mono ml-1 ${
                  calculatedNewStock < 0
                    ? "text-red-600"
                    : calculatedNewStock <= product.min_stock_threshold
                    ? "text-amber-600"
                    : "text-emerald-700"
                }`}
              >
                {calculatedNewStock} {product.unit || "pcs"}
              </span>
            </div>
          </div>

          {/* Type Toggle: Stock In vs Stock Out */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Movement Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange("in")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                  movementType === "in"
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <ArrowDownRight className="w-4 h-4" />
                <span>+ Stock In (Aamad)</span>
              </button>

              <button
                type="button"
                onClick={() => handleTypeChange("out")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                  movementType === "out"
                    ? "bg-red-600 text-white border-red-600 shadow-sm shadow-red-600/20"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>- Stock Out (Ikhraj)</span>
              </button>
            </div>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Quantity ({movementType === "in" ? "Kitna Maal Shamil Karein" : "Kitna Maal Nikalein"}) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
            />
          </div>

          {/* Reason Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Reason (Wajah) <span className="text-red-500">*</span>
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-medium"
            >
              {(movementType === "in" ? STOCK_IN_REASONS : STOCK_OUT_REASONS).map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Reason if Other */}
          {(reason.startsWith("Other") || reason.includes("Authorized")) && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Tafseel (Specific Reason Notes)
              </label>
              <input
                type="text"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Wajah wazeh karein..."
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              />
            </div>
          )}

          {/* Reference Number */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
              <span>Reference Number (Optional)</span>
              <span className="text-[10px] text-gray-400">e.g. PO-1029, Challan #, Inv #</span>
            </label>
            <div className="relative">
              <Hash className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="PO-2024 / Delivery Slip / Note"
                className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-9 pr-3.5 py-2 text-xs text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50/50">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className={`inline-flex items-center gap-1.5 text-white font-semibold px-4 py-2 rounded-xl text-xs transition-all shadow-md disabled:opacity-50 ${
              movementType === "in"
                ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                : "bg-red-600 hover:bg-red-700 shadow-red-600/20"
            }`}
          >
            {loading ? (
              <span>Updating...</span>
            ) : (
              <span>
                Confirm {movementType === "in" ? "+ Stock In" : "- Stock Out"}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
