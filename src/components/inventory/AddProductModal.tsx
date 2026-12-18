"use client";

import React, { useState, useEffect } from "react";
import {
  X,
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
import { ProductCategory, Product, SHOP_CATEGORIES } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { saveLocalProduct } from "@/lib/products-storage";
import { QrBarcodeScannerModal } from "@/components/common/QrBarcodeScannerModal";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductAdded: (product: Product) => void;
  categories: ProductCategory[];
}

export function AddProductModal({
  isOpen,
  onClose,
  onProductAdded,
  categories,
}: AddProductModalProps) {
  // Form fields
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [categoryId, setCategoryId] = useState("");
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

  // Auto-generate SKU initially when modal opens if empty
  useEffect(() => {
    if (isOpen && !sku) {
      handleGenerateSku();
    }
  }, [isOpen]);

  useEffect(() => {
    if (categories.length > 0 && !categoryId) {
      setCategoryId(categories[0].id);
      setCategoryName(categories[0].name);
    }
  }, [categories, categoryId]);

  if (!isOpen) return null;

  // Auto-generate SKU helper based on selected category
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

  // Generate random barcode
  const handleGenerateBarcode = () => {
    const randomBarcode = "890" + Math.floor(100000000 + Math.random() * 900000000);
    setBarcode(randomBarcode);
  };

  // Handle QR / Barcode Scanner result
  const handleScanQrCode = (scannedCode: string) => {
    try {
      // Check if it's JSON data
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
      // Plain text or standard barcode
      setBarcode(scannedCode);
      setSuccessMsg(`Scanned Barcode/QR: ${scannedCode}`);
    }
  };

  // Profit calculation
  const numericCost = parseFloat(costPrice) || 0;
  const numericSale = parseFloat(salePrice) || 0;
  const profitPerUnit = numericSale - numericCost;
  const marginPercentage =
    numericCost > 0 ? ((profitPerUnit / numericCost) * 100).toFixed(1) : "0";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    // Basic client validations
    if (!name.trim()) {
      setError("Product ka naam likhna lazmi hai (Product name is required).");
      return;
    }
    if (!sku.trim()) {
      setError("SKU / Product Code lazmi hai. 'Auto Generate' button dabayein.");
      return;
    }
    if (numericSale < 0) {
      setError("Sale price zero ya us se zyada honi chahiye.");
      return;
    }
    if (numericCost < 0) {
      setError("Cost price negative nahi ho sakti.");
      return;
    }

    setLoading(true);

    const inputData: CreateProductInput = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      barcode: barcode.trim() || undefined,
      category_id: categoryId || undefined,
      category_name: categoryName,
      cost_price: numericCost,
      sale_price: numericSale,
      stock_quantity: parseInt(stockQuantity) || 0,
      min_stock_threshold: parseInt(minStockThreshold) || 5,
      unit,
      description: description.trim() || undefined,
    };

    // Prepare product object
    let createdProduct: Product = {
      id: `prod-${Date.now()}`,
      name: inputData.name,
      sku: inputData.sku,
      barcode: inputData.barcode || null,
      category_id: inputData.category_id || null,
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
      // 1. Try saving to Supabase
      const result = await createProductAction(inputData);
      if (result.success && result.data) {
        createdProduct = result.data;
      }
    } catch (err) {
      console.warn("Supabase insert notice (saving locally):", err);
    }

    // 2. Always persist locally so data never disappears
    saveLocalProduct(createdProduct);
    onProductAdded(createdProduct);

    setSuccessMsg(`✅ '${createdProduct.name}' kamyabi se add ho gaya!`);
    setLoading(false);

    // Reset form fields
    setName("");
    setSku("");
    setBarcode("");
    setCostPrice("");
    setSalePrice("");
    setStockQuantity("10");
    setDescription("");

    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-tight">
                Add New Product (Naya Product Shamil Karein)
              </h2>
              <p className="text-xs text-gray-500">
                Super Electronic POS Inventory Catalog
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Status Banners */}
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

          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              Product Details
            </h3>

            {/* Product Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Product Name (Product Ka Naam) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Inverex Yukon 3.2kW Solar Inverter"
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              />
            </div>

            {/* Category & Unit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={categoryName}
                  onChange={(e) => {
                    const selName = e.target.value;
                    setCategoryName(selName);
                    const found = categories.find((c) => c.name === selName);
                    if (found) setCategoryId(found.id);
                  }}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                >
                  {SHOP_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Unit (Ikai)
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                >
                  <option value="pcs">Pieces (pcs)</option>
                  <option value="box">Box (box)</option>
                  <option value="set">Set (set)</option>
                  <option value="meter">Meter (m)</option>
                  <option value="kg">Kilogram (kg)</option>
                </select>
              </div>
            </div>

            {/* SKU and Barcode with Auto-Generate */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-gray-700">
                    SKU / Product Code <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateSku}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                  >
                    <Sparkles className="w-3 h-3" />
                    Auto Generate
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="e.g. SE-INV-3200"
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all uppercase"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Barcode / QR Code
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsQrScannerOpen(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-md border border-blue-200 transition-colors"
                    >
                      <Camera className="w-3 h-3" />
                      Scan QR / Barcode
                    </button>
                    <button
                      type="button"
                      onClick={handleGenerateBarcode}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-700"
                    >
                      <Barcode className="w-3 h-3" />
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
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-3.5 pr-10 py-2.5 text-sm font-mono text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setIsQrScannerOpen(true)}
                    title="Camera se QR code ya barcode scan karein"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Pricing & Profit Preview */}
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              Pricing (PKR) &amp; Profit Margin
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Cost Price (Kharid Qimat)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                    Rs.
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-11 pr-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Sale Price (Farokht Qimat) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-600">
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
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-11 pr-3.5 py-2.5 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Profit margin preview */}
            <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 flex items-center justify-between text-xs">
              <div>
                <span className="text-gray-600 font-medium">Estimated Profit per Unit: </span>
                <span
                  className={`font-bold font-mono ${
                    profitPerUnit >= 0 ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {formatCurrency(profitPerUnit, "PKR")}
                </span>
              </div>
              <span className="bg-white px-2 py-0.5 rounded border border-blue-200 text-blue-800 font-bold font-mono text-[11px]">
                Markup: {marginPercentage}%
              </span>
            </div>
          </div>

          {/* Section 3: Stock Management */}
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 text-amber-600" />
              Stock &amp; Alert Level
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Initial Stock Quantity (Ibtidai Stock)
                </label>
                <input
                  type="number"
                  min="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Low Stock Alert Level (Khatra Warning)
                </label>
                <input
                  type="number"
                  min="1"
                  value={minStockThreshold}
                  onChange={(e) => setMinStockThreshold(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-mono"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Description / Specifications (Optional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Pure sine wave, supports 24V battery, 1 year warranty..."
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all resize-none"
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
            className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-blue-600/20 disabled:opacity-50"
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
      </div>

      {/* Camera QR / Barcode Scanner Modal */}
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
