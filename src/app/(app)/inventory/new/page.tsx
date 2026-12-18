"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  PackagePlus,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  DollarSign,
  Boxes,
  Barcode,
  Layers,
  QrCode,
  Camera,
} from "lucide-react";
import { createProductAction, CreateProductInput } from "@/actions/products";
import { Product, SHOP_CATEGORIES } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { saveLocalProduct } from "@/lib/products-storage";
import { QrBarcodeScannerModal } from "@/components/common/QrBarcodeScannerModal";

export default function NewProductPage() {
  const router = useRouter();

  // Form fields
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [categoryName, setCategoryName] = useState<string>(SHOP_CATEGORIES[0]);
  const [costPrice, setCostPrice] = useState<string>("");
  const [salePrice, setSalePrice] = useState<string>("");
  const [stockQuantity, setStockQuantity] = useState<string>("10");
  const [minStockThreshold, setMinStockThreshold] = useState<string>("5");
  const [unit, setUnit] = useState("pcs");
  const [description, setDescription] = useState("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);

  // Auto-generate SKU
  const handleGenerateSku = () => {
    const prefixMap: Record<string, string> = {
      UPS: "SE-UPS",
      "Solar Inverter": "SE-INV",
      Battery: "SE-BAT",
      "Spare Parts": "SE-PRT",
      "Solar Accessories": "SE-ACC",
      "Other Electronics": "SE-ELE",
    };
    const prefix = prefixMap[categoryName] || "SE-PROD";
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setSku(`${prefix}-${randomNum}`);
  };

  const handleGenerateBarcode = () => {
    const randomBarcode = "890" + Math.floor(100000000 + Math.random() * 900000000);
    setBarcode(randomBarcode);
  };

  const handleScanQrCode = (scannedCode: string) => {
    try {
      const parsed = JSON.parse(scannedCode);
      if (parsed.barcode) setBarcode(String(parsed.barcode));
      else setBarcode(scannedCode);
      if (parsed.name && !name) setName(String(parsed.name));
      if (parsed.sku && !sku) setSku(String(parsed.sku).toUpperCase());
      if (parsed.sale_price) setSalePrice(String(parsed.sale_price));
      if (parsed.cost_price) setCostPrice(String(parsed.cost_price));
      if (parsed.unit) setUnit(String(parsed.unit));
      setSuccessMsg(`QR Code scanned: ${scannedCode.slice(0, 35)}`);
    } catch {
      setBarcode(scannedCode);
      setSuccessMsg(`Scanned Barcode/QR: ${scannedCode}`);
    }
  };

  const numericCost = parseFloat(costPrice) || 0;
  const numericSale = parseFloat(salePrice) || 0;
  const profitPerUnit = numericSale - numericCost;
  const marginPercentage =
    numericCost > 0 ? ((profitPerUnit / numericCost) * 100).toFixed(1) : "0";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!name.trim()) {
      setError("Product ka naam likhna lazmi hai.");
      return;
    }
    if (!sku.trim()) {
      setError("SKU / Product Code lazmi hai. 'Auto Generate' button dabayein.");
      return;
    }

    setLoading(true);

    const inputData: CreateProductInput = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      barcode: barcode.trim() || undefined,
      category_name: categoryName,
      cost_price: numericCost,
      sale_price: numericSale,
      stock_quantity: parseInt(stockQuantity) || 0,
      min_stock_threshold: parseInt(minStockThreshold) || 5,
      unit,
      description: description.trim() || undefined,
    };

    let createdProduct: Product = {
      id: `prod-${Date.now()}`,
      name: inputData.name,
      sku: inputData.sku,
      barcode: inputData.barcode || null,
      category_name: inputData.category_name || "Other Electronics",
      cost_price: inputData.cost_price,
      sale_price: inputData.sale_price,
      stock_quantity: inputData.stock_quantity,
      min_stock_threshold: inputData.min_stock_threshold,
      unit: inputData.unit,
      description: inputData.description || null,
      is_active: true,
      created_at: new Date().toISOString(),
      price: inputData.sale_price,
      stock: inputData.stock_quantity,
    };

    try {
      const result = await createProductAction(inputData);
      if (result.success && result.data) {
        createdProduct = result.data;
      }
    } catch (err) {
      console.warn("Supabase insert notice (saving locally):", err);
    }

    // Always persist
    saveLocalProduct(createdProduct);

    setSuccessMsg(`✅ '${createdProduct.name}' kamyabi se add ho gaya!`);
    setLoading(false);

    setTimeout(() => {
      router.push("/inventory");
    }, 1000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header with back button */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Link
            href="/inventory"
            className="p-2 rounded-xl border border-gray-200 bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-xs"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Add New Product (Naya Product Shamil Karein)
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Super Electronic Inventory Catalog
            </p>
          </div>
        </div>
      </div>

      {/* Main Form Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700 font-medium">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{successMsg} Redirection to Inventory...</span>
            </div>
          )}

          {/* Section 1: Product Info */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 pb-2 border-b border-gray-100">
              <Layers className="w-4 h-4 text-blue-600" />
              Product Identification
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Product Name (Product Ka Naam) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Inverex Nitrox 5kW Hybrid Inverter"
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-medium"
                >
                  {SHOP_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Unit (Ikai)
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-medium"
                >
                  <option value="pcs">Pieces (pcs)</option>
                  <option value="box">Box (box)</option>
                  <option value="set">Set (set)</option>
                  <option value="meter">Meter (m)</option>
                  <option value="kg">Kilogram (kg)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-700">
                    SKU / Item Code <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateSku}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Auto Generate
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="e.g. SE-INV-5000"
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all uppercase"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-700">
                    Barcode / QR Code
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsQrScannerOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-md border border-blue-200 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Scan QR / Barcode
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerateBarcode}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-700"
                    >
                      <Barcode className="w-3.5 h-3.5" />
                      Random
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="Scan QR/barcode or enter manually"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-4 pr-11 py-3 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setIsQrScannerOpen(true)}
                    title="Camera se scan karein"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <QrCode className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Pricing */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 pb-2 border-b border-gray-100">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              Pricing &amp; Margins (PKR)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Cost Price (Kharid Qimat)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    Rs.
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-12 pr-4 py-3 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Sale Price (Farokht Qimat) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-600">
                    Rs.
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-12 pr-4 py-3 text-sm font-bold font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex items-center justify-between text-xs">
              <div>
                <span className="text-gray-600 font-medium">Estimated Profit per Unit: </span>
                <span
                  className={`font-bold font-mono text-sm ml-1 ${
                    profitPerUnit >= 0 ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {formatCurrency(profitPerUnit, "PKR")}
                </span>
              </div>
              <span className="bg-white px-2.5 py-1 rounded-lg border border-blue-200 text-blue-800 font-bold font-mono text-xs">
                Markup: {marginPercentage}%
              </span>
            </div>
          </div>

          {/* Section 3: Stock */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 pb-2 border-b border-gray-100">
              <Boxes className="w-4 h-4 text-amber-600" />
              Stock &amp; Inventory Management
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Initial Stock Quantity (Ibtidai Stock)
                </label>
                <input
                  type="number"
                  min="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Low Stock Alert Threshold
                </label>
                <input
                  type="number"
                  min="1"
                  value={minStockThreshold}
                  onChange={(e) => setMinStockThreshold(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Description / Specifications (Optional)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Product specifications, features, warranty terms..."
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-6 border-t border-gray-200 flex items-center justify-end gap-3">
            <Link
              href="/inventory"
              className="px-5 py-3 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-all shadow-md shadow-blue-600/20 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  <span>Saving Product...</span>
                </>
              ) : (
                <>
                  <PackagePlus className="w-4 h-4" />
                  <span>Save Product (Mahfooz Karein)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* QR / Barcode Scanner Modal */}
      <QrBarcodeScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onScan={handleScanQrCode}
        title="Product QR / Barcode Scanner"
        description="Product box ya label ka QR Code ya Barcode camera ke samne layein"
      />
    </div>
  );
}
