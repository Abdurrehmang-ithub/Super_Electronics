"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Boxes,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  ArrowUpDown,
  FileSpreadsheet,
  RefreshCw,
  Edit,
  History,
  ArrowDownUp,
  PackageCheck,
  AlertCircle,
  TrendingUp,
  Tag,
  CheckCircle2,
  XCircle,
  Database,
  SlidersHorizontal,
} from "lucide-react";
import {
  getProductsAction,
  getCategoriesAction,
  getStockMovementsAction,
} from "@/actions/products";
import { Product, ProductCategory, StockMovement, SHOP_CATEGORIES } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { AddProductModal } from "@/components/inventory/AddProductModal";
import { EditProductModal } from "@/components/inventory/EditProductModal";
import { StockAdjustModal } from "@/components/inventory/StockAdjustModal";
import { StockMovementsModal } from "@/components/inventory/StockMovementsModal";
import {
  getLocalProducts,
  updateLocalProduct,
  getLocalStockMovements,
} from "@/lib/products-storage";

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedStockFilter, setSelectedStockFilter] = useState<
    "all" | "in_stock" | "low_stock" | "out_of_stock"
  >("all");
  const [sortField, setSortField] = useState<"name" | "stock" | "price">("name");
  const [sortAsc, setSortAsc] = useState(true);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [isMovementsModalOpen, setIsMovementsModalOpen] = useState(false);

  // Fetch initial data
  const loadData = async () => {
    setLoading(true);
    setError(null);

    // 1. Load local cache first so UI is instant
    const localItems = getLocalProducts();
    const localMovements = getLocalStockMovements();
    let finalProducts = [...localItems];
    let finalMovements = [...localMovements];

    try {
      const [prodRes, catRes, movRes] = await Promise.all([
        getProductsAction(),
        getCategoriesAction(),
        getStockMovementsAction(),
      ]);

      if (catRes.success && catRes.data && catRes.data.length > 0) {
        setCategories(catRes.data);
      } else {
        setCategories(
          SHOP_CATEGORIES.map((cat, idx) => ({
            id: `cat-${idx + 1}`,
            name: cat,
            is_active: true,
          }))
        );
      }

      if (prodRes.success && prodRes.data && prodRes.data.length > 0) {
        const dbSkus = new Set(prodRes.data.map((p) => p.sku));
        const nonDuplicateLocal = localItems.filter((p) => !dbSkus.has(p.sku));
        finalProducts = [...prodRes.data, ...nonDuplicateLocal];
      }

      if (movRes.success && movRes.data && movRes.data.length > 0) {
        finalMovements = [...movRes.data, ...localMovements];
      }
    } catch (err: unknown) {
      console.warn("Using offline inventory store:", err);
    } finally {
      setProducts(finalProducts);
      setMovements(finalMovements);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // When a product is added successfully
  const handleProductAdded = (newProd: Product) => {
    setProducts((prev) => [
      newProd,
      ...prev.filter((p) => p.id !== newProd.id && p.sku !== newProd.sku),
    ]);
  };

  // When a product is updated successfully
  const handleProductUpdated = (updatedProd: Product) => {
    updateLocalProduct(updatedProd);
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProd.id ? updatedProd : p))
    );
  };

  // When stock is adjusted (Stock In / Out)
  const handleStockAdjusted = (updatedProd: Product, movement: StockMovement) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProd.id ? updatedProd : p))
    );
    setMovements((prev) => [movement, ...prev]);
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((prod) => {
        // Search query filter
        const query = searchQuery.toLowerCase();
        const matchesQuery =
          !query ||
          prod.name.toLowerCase().includes(query) ||
          prod.sku.toLowerCase().includes(query) ||
          (prod.barcode && prod.barcode.toLowerCase().includes(query));

        // Category filter
        const matchesCategory =
          selectedCategory === "All" ||
          prod.category_name === selectedCategory ||
          prod.category === selectedCategory;

        // Stock filter
        let matchesStock = true;
        if (selectedStockFilter === "in_stock") {
          matchesStock = prod.stock_quantity > prod.min_stock_threshold;
        } else if (selectedStockFilter === "low_stock") {
          matchesStock =
            prod.stock_quantity > 0 && prod.stock_quantity <= prod.min_stock_threshold;
        } else if (selectedStockFilter === "out_of_stock") {
          matchesStock = prod.stock_quantity <= 0;
        }

        return matchesQuery && matchesCategory && matchesStock;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === "name") {
          cmp = a.name.localeCompare(b.name);
        } else if (sortField === "stock") {
          cmp = a.stock_quantity - b.stock_quantity;
        } else if (sortField === "price") {
          cmp = a.sale_price - b.sale_price;
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [products, searchQuery, selectedCategory, selectedStockFilter, sortField, sortAsc]);

  // Aggregate stats
  const totalSkus = products.length;
  const lowStockCount = products.filter(
    (p) => p.stock_quantity > 0 && p.stock_quantity <= p.min_stock_threshold
  ).length;
  const outOfStockCount = products.filter((p) => p.stock_quantity <= 0).length;
  const totalStockValue = products.reduce(
    (sum, p) => sum + p.cost_price * p.stock_quantity,
    0
  );

  // CSV Export helper
  const handleExportCSV = () => {
    if (products.length === 0) return;
    const headers = [
      "ID",
      "SKU",
      "Name",
      "Category",
      "Cost Price (PKR)",
      "Sale Price (PKR)",
      "Stock",
      "Min Alert",
      "Unit",
      "Barcode",
    ];
    const rows = products.map((p) => [
      p.id,
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category_name || ""}"`,
      p.cost_price,
      p.sale_price,
      p.stock_quantity,
      p.min_stock_threshold,
      p.unit,
      p.barcode || "",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `super-electronic-inventory-${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Electronics Inventory &amp; Stock
            </h1>
            <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
              Live Catalog
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            UPS, Solar Inverters, Batteries, Spare Parts aur Electronics ka stock manage karein.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            title="Refresh inventory"
            className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => setIsMovementsModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-colors shadow-xs"
          >
            <History className="w-4 h-4 text-purple-600" />
            Stock Movements History
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={products.length === 0}
            className="inline-flex items-center gap-1.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-colors shadow-xs disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-xl text-xs sm:text-sm transition-all shadow-md shadow-blue-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product (Naya Product)</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Total Catalog SKUs
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1 font-mono">{totalSkus}</p>
          <p className="text-xs text-gray-400 mt-1">Active electronic items</p>
        </div>

        <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Low Stock Alerts
          </p>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-2xl font-bold text-amber-600 font-mono">{lowStockCount}</p>
            {lowStockCount > 0 && (
              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                Attention
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1">At or below minimum threshold</p>
        </div>

        <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Out of Stock
          </p>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-2xl font-bold text-red-600 font-mono">{outOfStockCount}</p>
            {outOfStockCount > 0 && (
              <span className="text-[10px] font-bold bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                Restock Needed
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1">Zero quantity available</p>
        </div>

        <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-xs">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Stock Valuation (Cost Basis)
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-1 font-mono">
            {formatCurrency(totalStockValue, "PKR")}
          </p>
          <p className="text-xs text-gray-400 mt-1">Total capital locked in inventory</p>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name, SKU, or barcode..."
              className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
            >
              <option value="All">All Categories</option>
              {SHOP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Stock Level Filter Tabs */}
            <div className="inline-flex rounded-xl bg-gray-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSelectedStockFilter("all")}
                className={`px-3 py-1 rounded-lg transition-all ${
                  selectedStockFilter === "all"
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                All ({products.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedStockFilter("low_stock")}
                className={`px-3 py-1 rounded-lg transition-all ${
                  selectedStockFilter === "low_stock"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-gray-600 hover:text-amber-700"
                }`}
              >
                Low ({lowStockCount})
              </button>
              <button
                type="button"
                onClick={() => setSelectedStockFilter("out_of_stock")}
                className={`px-3 py-1 rounded-lg transition-all ${
                  selectedStockFilter === "out_of_stock"
                    ? "bg-red-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-red-700"
                }`}
              >
                Out ({outOfStockCount})
              </button>
            </div>

            {/* Sort Toggle */}
            <button
              type="button"
              onClick={() => {
                if (sortField === "name") setSortField("stock");
                else if (sortField === "stock") setSortField("price");
                else setSortField("name");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-300 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-700 transition-colors"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-500" />
              <span>Sort: {sortField.toUpperCase()}</span>
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="p-16 text-center">
            <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500 font-medium">
              Loading inventory products...
            </p>
          </div>
        )}

        {/* Products Table */}
        {!loading && filteredProducts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-700">
              <thead className="bg-gray-50/80 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="py-3 px-4">Product Info</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Cost Price</th>
                  <th className="py-3 px-4 text-right">Sale Price</th>
                  <th className="py-3 px-4 text-center">Stock Level</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Stock &amp; Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {filteredProducts.map((prod) => {
                  const isOutOfStock = prod.stock_quantity <= 0;
                  const isLowStock =
                    prod.stock_quantity > 0 &&
                    prod.stock_quantity <= prod.min_stock_threshold;
                  const profit = prod.sale_price - prod.cost_price;

                  return (
                    <tr
                      key={prod.id}
                      className="hover:bg-blue-50/40 transition-colors group"
                    >
                      {/* Name & SKU */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                            {prod.name}
                          </span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] font-mono text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200">
                              {prod.sku}
                            </span>
                            {prod.barcode && (
                              <span className="text-[11px] font-mono text-gray-400">
                                ║▌ {prod.barcode}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-800 border border-gray-200">
                          <Tag className="w-3 h-3 text-blue-500" />
                          {prod.category_name || prod.category || "General"}
                        </span>
                      </td>

                      {/* Cost Price */}
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-gray-600">
                        {formatCurrency(prod.cost_price, "PKR")}
                      </td>

                      {/* Sale Price */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-sm text-gray-900">
                        {formatCurrency(prod.sale_price, "PKR")}
                        {prod.cost_price > 0 && (
                          <div className="text-[10px] text-emerald-600 font-medium">
                            +{formatCurrency(profit, "PKR")}
                          </div>
                        )}
                      </td>

                      {/* Current Stock */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-baseline gap-1">
                          <span
                            className={`text-base font-bold font-mono ${
                              isOutOfStock
                                ? "text-red-600"
                                : isLowStock
                                ? "text-amber-600"
                                : "text-gray-900"
                            }`}
                          >
                            {prod.stock_quantity}
                          </span>
                          <span className="text-xs text-gray-400 font-normal">
                            {prod.unit || "pcs"}
                          </span>
                        </div>
                        <div className="text-[10px] text-gray-400">
                          Min Alert: {prod.min_stock_threshold}
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-center">
                        {isOutOfStock ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">
                            <XCircle className="w-3.5 h-3.5" />
                            Out of Stock
                          </span>
                        ) : isLowStock ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            In Stock
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAdjustingProduct(prod)}
                            title="Stock In / Stock Out"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-purple-200 bg-purple-50 text-xs font-semibold text-purple-700 hover:bg-purple-100 transition-colors"
                          >
                            <ArrowDownUp className="w-3.5 h-3.5" />
                            <span>Stock In/Out</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingProduct(prod)}
                            title="Edit Product"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Footer */}
        {!loading && filteredProducts.length > 0 && (
          <div className="px-4 py-3 bg-gray-50/60 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
            <span>
              Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> products
            </span>
            <span>
              Super Electronic Inventory &amp; Stock System • Currency: PKR (Rs.)
            </span>
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductAdded={handleProductAdded}
        categories={categories}
      />

      {/* Edit Product Modal */}
      <EditProductModal
        isOpen={!!editingProduct}
        onClose={() => setEditingProduct(null)}
        product={editingProduct}
        onProductUpdated={handleProductUpdated}
        categories={categories}
      />

      {/* Stock In / Out Adjustment Modal */}
      <StockAdjustModal
        isOpen={!!adjustingProduct}
        onClose={() => setAdjustingProduct(null)}
        product={adjustingProduct}
        onStockAdjusted={handleStockAdjusted}
      />

      {/* Stock Movements Audit History Modal */}
      <StockMovementsModal
        isOpen={isMovementsModalOpen}
        onClose={() => setIsMovementsModalOpen(false)}
        movements={movements}
      />
    </div>
  );
}
