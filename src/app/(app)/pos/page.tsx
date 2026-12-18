"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  ShoppingCart,
  ScanBarcode,
  Search,
  CreditCard,
  Banknote,
  Receipt,
  Plus,
  Minus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  User,
  Phone,
  Tag,
  Building2,
  Smartphone,
  Coins,
  History,
  X,
  Printer,
  Sparkles,
  Layers,
  ArrowRight,
  Moon,
  QrCode,
  Camera,
} from "lucide-react";
import { Product, CartItem, SaleInvoice, PaymentMethod, SHOP_CATEGORIES, DetailedRepairJob } from "@/types";
import { getProductsAction } from "@/actions/products";
import { createSaleInvoiceAction } from "@/actions/pos";
import {
  getLocalProducts,
  processLocalSale,
  getLocalInvoices,
} from "@/lib/products-storage";
import { getStoredRepairJobs } from "@/lib/repairs-storage";
import { ReceiptModal } from "@/components/pos/ReceiptModal";
import { RecentInvoicesModal } from "@/components/pos/RecentInvoicesModal";
import { EndOfDayModal } from "@/components/pos/EndOfDayModal";
import { QrBarcodeScannerModal } from "@/components/common/QrBarcodeScannerModal";

export default function PosPage() {
  // Inventory & Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Cart & Customer State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerType, setCustomerType] = useState<"walk_in" | "registered">("walk_in");
  const [customerName, setCustomerName] = useState("Walk-in Customer");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paidAmountInput, setPaidAmountInput] = useState<string>("");
  const [saleNotes, setSaleNotes] = useState("");

  // Modals & Invoices & Repairs
  const [recentInvoices, setRecentInvoices] = useState<SaleInvoice[]>([]);
  const [repairs, setRepairs] = useState<DetailedRepairJob[]>([]);
  const [completedInvoice, setCompletedInvoice] = useState<SaleInvoice | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isInvoicesModalOpen, setIsInvoicesModalOpen] = useState(false);
  const [isEndOfDayOpen, setIsEndOfDayOpen] = useState(false);
  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  // Search input ref for instant focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Handle scanned code from camera QR / barcode modal
  const handlePosScan = (scannedCode: string) => {
    const q = scannedCode.trim().toLowerCase();
    if (!q) return;

    // Try exact barcode, SKU, or name match
    const match = products.find(
      (p) =>
        p.barcode?.toLowerCase() === q ||
        p.sku.toLowerCase() === q ||
        p.id.toLowerCase() === q ||
        p.name.toLowerCase() === q
    );

    if (match) {
      addToCart(match);
      showToast("success", `Scanned & Added: ${match.name}`);
    } else {
      showToast("error", `Barcode/QR Code '${scannedCode}' inventory mein nahi mila.`);
    }
  };

  // Play subtle scanner beep
  const playBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      }
    } catch {
      // AudioContext not allowed without gesture, ignore
    }
  };

  // Show auto-dismissing toast
  const showToast = (type: "success" | "error" | "info", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Load products and local invoices
  const loadData = async () => {
    try {
      setLoading(true);
      // Attempt server action
      const res = await getProductsAction();
      if (res.success && res.data && res.data.length > 0) {
        setProducts(res.data);
      } else {
        // Fallback to local storage
        const local = getLocalProducts();
        setProducts(local);
      }

      // Load past invoices
      const invoices = getLocalInvoices();
      setRecentInvoices(invoices);

      // Load repair records for Day Close (Z-Report)
      const repairJobs = getStoredRepairJobs();
      setRepairs(repairJobs);
    } catch (err) {
      console.error("Failed to load inventory:", err);
      const local = getLocalProducts();
      setProducts(local);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Listen for cross-tab or inventory / repair changes
    const handleStockChanged = () => {
      const local = getLocalProducts();
      setProducts(local);
      const invoices = getLocalInvoices();
      setRecentInvoices(invoices);
      const repairJobs = getStoredRepairJobs();
      setRepairs(repairJobs);
    };

    window.addEventListener("super_electronic_stock_changed", handleStockChanged);
    window.addEventListener("super_electronic_repairs_changed", handleStockChanged);
    return () => {
      window.removeEventListener("super_electronic_stock_changed", handleStockChanged);
      window.removeEventListener("super_electronic_repairs_changed", handleStockChanged);
    };
  }, []);

  // Keyboard shortcut handler (F2 = New sale / focus search, F3 = Camera QR Scanner, F9 = Cash, F10 = Online transfer)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        showToast("info", "F2: Barcode search focused");
      } else if (e.key === "F3") {
        e.preventDefault();
        setIsCameraScannerOpen(true);
        showToast("info", "F3: Camera QR / Barcode Scanner opened");
      } else if (e.key === "F9") {
        e.preventDefault();
        setPaymentMethod("Cash");
        showToast("info", "F9: Payment set to Cash");
      } else if (e.key === "F10") {
        e.preventDefault();
        setPaymentMethod("JazzCash");
        showToast("info", "F10: Payment set to JazzCash / Online");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filtered Products Catalog
  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return products.filter((prod) => {
      const matchesCategory =
        selectedCategory === "All" ||
        prod.category_name?.toLowerCase() === selectedCategory.toLowerCase();

      const matchesSearch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.sku.toLowerCase().includes(q) ||
        (prod.barcode && prod.barcode.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [products, searchQuery, selectedCategory]);

  // Handle barcode scanner Enter key
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const q = searchQuery.trim().toLowerCase();
      if (!q) return;

      // Exact barcode or SKU match
      const exactMatch = products.find(
        (p) =>
          p.barcode?.toLowerCase() === q ||
          p.sku.toLowerCase() === q ||
          p.name.toLowerCase() === q
      );

      if (exactMatch) {
        addToCart(exactMatch);
        setSearchQuery("");
      } else if (filteredProducts.length === 1) {
        addToCart(filteredProducts[0]);
        setSearchQuery("");
      } else if (filteredProducts.length === 0) {
        showToast("error", `Barcode/SKU '${searchQuery}' inventory mein nahi mila.`);
      }
    }
  };

  // Add product to cart
  const addToCart = (product: Product) => {
    if (product.stock_quantity <= 0) {
      showToast("error", `'${product.name}' out of stock hai!`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock_quantity) {
          showToast(
            "error",
            `Max available stock (${product.stock_quantity}) cart mein shamil ho chuka hai.`
          );
          return prev;
        }
        playBeep();
        showToast("success", `+1 ${product.name}`);
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.product.sale_price,
              }
            : item
        );
      } else {
        playBeep();
        showToast("success", `Added ${product.name} to cart`);
        return [
          ...prev,
          {
            product,
            quantity: 1,
            subtotal: product.sale_price,
          },
        ];
      }
    });
  };

  // Update item quantity
  const updateQuantity = (productId: string, newQty: number) => {
    setCart((prev) => {
      if (newQty <= 0) {
        return prev.filter((item) => item.product.id !== productId);
      }
      return prev.map((item) => {
        if (item.product.id === productId) {
          const maxAvailable = item.product.stock_quantity;
          const clampedQty = Math.min(newQty, maxAvailable);
          if (newQty > maxAvailable) {
            showToast("error", `Max stock limit is ${maxAvailable}`);
          }
          return {
            ...item,
            quantity: clampedQty,
            subtotal: clampedQty * item.product.sale_price,
          };
        }
        return item;
      });
    });
  };

  // Remove item
  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  // Reset / Clear cart
  const handleClearCart = () => {
    if (cart.length === 0) return;
    if (confirm("Cart ko mukammal clear karna chahte hain?")) {
      setCart([]);
      setDiscountAmount(0);
      setPaidAmountInput("");
      setSaleNotes("");
      showToast("info", "Cart cleared");
    }
  };

  // Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.subtotal, 0);
  }, [cart]);

  const taxAmount = 0; // Configurable tax if needed
  const totalAmount = Math.max(0, subtotal - discountAmount + taxAmount);

  // Paid and change calculations
  const numericPaid = paidAmountInput === "" ? totalAmount : parseFloat(paidAmountInput) || 0;
  const changeAmount = Math.max(0, numericPaid - totalAmount);
  const remainingBalance = Math.max(0, totalAmount - numericPaid);

  // Auto-set paid amount to exact total when cart changes if field wasn't manually typed
  useEffect(() => {
    if (paidAmountInput === "" || parseFloat(paidAmountInput) === 0) {
      // keep it clean
    }
  }, [totalAmount]);

  // Set quick cash shortcuts
  const handleQuickCash = (amount: number) => {
    setPaidAmountInput(amount.toString());
  };

  // Process Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) {
      showToast("error", "Cart khali hai! Pehle items add karein.");
      return;
    }

    // Verify stock before checkout
    for (const item of cart) {
      const currentProd = products.find((p) => p.id === item.product.id);
      if (!currentProd || currentProd.stock_quantity < item.quantity) {
        showToast(
          "error",
          `Stock na-kafi hai for '${item.product.name}'. Available: ${
            currentProd ? currentProd.stock_quantity : 0
          }`
        );
        return;
      }
    }

    try {
      setIsSubmitting(true);

      const invoiceItems = cart.map((c) => ({
        product_id: c.product.id,
        product_name: c.product.name,
        sku: c.product.sku,
        unit_price: c.product.sale_price,
        quantity: c.quantity,
        subtotal: c.subtotal,
        unit: c.product.unit || "pcs",
      }));

      const payload = {
        customer_name: customerName.trim() || "Walk-in Customer",
        customer_phone: customerPhone.trim() || undefined,
        customer_type: customerType,
        items: invoiceItems,
        subtotal,
        discount_amount: discountAmount,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        paid_amount: numericPaid,
        change_amount: changeAmount,
        payment_method: paymentMethod,
        notes: saleNotes.trim() || undefined,
        cashier_name: "Admin / Cashier",
        created_by: "Admin / Cashier",
        status: (numericPaid >= totalAmount ? "completed" : "partial") as "completed" | "partial",
      };

      // Try server action first
      const serverRes = await createSaleInvoiceAction(payload);

      let finalizedInvoice: SaleInvoice | null = null;

      if (serverRes.success && serverRes.data) {
        finalizedInvoice = serverRes.data;
      } else {
        // Fallback to local storage execution
        const localRes = processLocalSale(payload);
        if (!localRes.success || !localRes.invoice) {
          showToast("error", localRes.error || "Sale process karne mein rukawat aai.");
          setIsSubmitting(false);
          return;
        }
        finalizedInvoice = localRes.invoice;
      }

      // Refresh product stock locally
      const updatedProducts = getLocalProducts();
      setProducts(updatedProducts);

      // Refresh recent invoices
      const updatedInvoices = getLocalInvoices();
      setRecentInvoices(updatedInvoices);

      // Open printable receipt
      setCompletedInvoice(finalizedInvoice);
      setIsReceiptOpen(true);

      // Reset cart and checkout fields
      setCart([]);
      setDiscountAmount(0);
      setPaidAmountInput("");
      setSaleNotes("");
      if (customerType === "walk_in") {
        setCustomerName("Walk-in Customer");
        setCustomerPhone("");
      }

      showToast("success", `Sale invoice #${finalizedInvoice.invoice_number} saved!`);
    } catch (err: unknown) {
      console.error("Checkout error:", err);
      const msg = err instanceof Error ? err.message : "Checkout failed";
      showToast("error", msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Start fresh sale
  const handleStartNewSale = () => {
    setIsReceiptOpen(false);
    setCompletedInvoice(null);
    setCart([]);
    setDiscountAmount(0);
    setPaidAmountInput("");
    setSaleNotes("");
    setCustomerName("Walk-in Customer");
    setCustomerPhone("");
    setCustomerType("walk_in");
    searchInputRef.current?.focus();
  };

  return (
    <div className="space-y-4">
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div
          className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-sm font-medium transition-all shadow-md animate-in fade-in slide-in-from-top-2 duration-200 ${
            toastMessage.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : toastMessage.type === "error"
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-blue-50 border-blue-200 text-blue-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {toastMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : toastMessage.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            type="button"
            className="text-gray-400 hover:text-gray-600 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* POS Top Control Strip (Clean & Attractive Alignment) */}
      <div className="bg-white border border-gray-200/90 rounded-2xl p-4 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Left: Terminal Brand & Status */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
            <ScanBarcode className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight whitespace-nowrap">
                POS Billing Terminal
              </h1>
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Terminal 01 • Active
              </span>
            </div>
            <p className="text-xs text-gray-500 truncate mt-0.5">
              Super Electronic • Hall Road Lahore • Barcode Scan &amp; Quick Counter Sale
            </p>
          </div>
        </div>

        {/* Right: Unified Action Buttons & Keyboard Shortcuts */}
        <div className="flex items-center gap-2.5 flex-wrap xl:flex-nowrap shrink-0">
          {/* Keyboard Shortcuts Pill */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-gray-500 bg-slate-50 px-3 py-2 rounded-xl border border-gray-200 font-mono shadow-2xs">
            <div className="flex items-center gap-1">
              <kbd className="bg-white px-1.5 py-0.5 rounded border border-gray-300 font-bold text-gray-700 shadow-2xs text-[11px]">
                F2
              </kbd>
              <span className="text-[11px] font-sans text-gray-600">Scan</span>
            </div>
            <span className="text-gray-300">|</span>
            <div className="flex items-center gap-1">
              <kbd className="bg-white px-1.5 py-0.5 rounded border border-gray-300 font-bold text-gray-700 shadow-2xs text-[11px]">
                F3
              </kbd>
              <span className="text-[11px] font-sans text-gray-600">Camera</span>
            </div>
            <span className="text-gray-300">|</span>
            <div className="flex items-center gap-1">
              <kbd className="bg-white px-1.5 py-0.5 rounded border border-gray-300 font-bold text-gray-700 shadow-2xs text-[11px]">
                F9
              </kbd>
              <span className="text-[11px] font-sans text-gray-600">Cash</span>
            </div>
            <span className="text-gray-300">|</span>
            <div className="flex items-center gap-1">
              <kbd className="bg-white px-1.5 py-0.5 rounded border border-gray-300 font-bold text-gray-700 shadow-2xs text-[11px]">
                F10
              </kbd>
              <span className="text-[11px] font-sans text-gray-600">Online</span>
            </div>
          </div>

          {/* Recent Invoices Button */}
          <button
            type="button"
            onClick={() => setIsInvoicesModalOpen(true)}
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-gray-700 font-semibold px-3.5 py-2 rounded-xl text-xs border border-gray-300 transition-all shadow-2xs hover:shadow-xs active:scale-98"
          >
            <History className="w-4 h-4 text-gray-500" />
            <span>Recent Invoices</span>
            <span className="bg-gray-100 text-gray-700 font-bold px-1.5 py-0.5 rounded-full text-[10px]">
              {recentInvoices.length}
            </span>
          </button>

          {/* End of Day (Z-Report) Button */}
          <button
            type="button"
            onClick={() => setIsEndOfDayOpen(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm shadow-amber-500/20 active:scale-98 shrink-0"
          >
            <Moon className="w-4 h-4 text-amber-100" />
            <span>End of Day (Z-Report)</span>
          </button>
        </div>
      </div>

      {/* Main Register Workspace (2 Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (Cols 1-7 on desktop): Search, Filter & Product Grid */}
        <div className="lg:col-span-7 space-y-4">
          {/* Barcode & Search Input with Live Camera Scanner Button */}
          <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-xs space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-1.5 pointer-events-none">
                  <Search className="w-4 h-4 text-blue-600" />
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                    Scan / Type
                  </span>
                </div>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Scan barcode or type name/SKU (Press Enter to add)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  className="w-full bg-slate-50 border border-gray-300 rounded-lg pl-28 pr-10 py-2.5 text-sm text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all shadow-inner"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Dedicated Camera QR / Barcode Scanner Button */}
              <button
                type="button"
                onClick={() => setIsCameraScannerOpen(true)}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-4 py-2.5 rounded-lg text-xs transition-all shadow-sm shadow-blue-500/20 active:scale-98 shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>Camera QR Scanner</span>
                <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
                  F3
                </span>
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-3 pb-1 no-scrollbar text-xs">
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === "All"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All Items ({products.length})
              </button>
              {SHOP_CATEGORIES.map((cat) => {
                const count = products.filter(
                  (p) => p.category_name?.toLowerCase() === cat.toLowerCase()
                ).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {cat} {count > 0 && `(${count})`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Cards Catalog Grid */}
          <div className="bg-slate-50/60 border border-gray-200 rounded-2xl p-4 min-h-[460px]">
            {loading ? (
              <div className="py-24 text-center text-gray-400">
                <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-600">Loading inventory catalog...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-24 text-center text-gray-400">
                <Layers className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                <h3 className="text-sm font-bold text-gray-700">Koi item nahi mila</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Search query &apos;{searchQuery}&apos; ya selected category adjust karein.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredProducts.map((prod) => {
                  const inCartItem = cart.find((i) => i.product.id === prod.id);
                  const inCartQty = inCartItem?.quantity || 0;
                  const isOutOfStock = prod.stock_quantity <= 0;
                  const isMaxInCart = inCartQty >= prod.stock_quantity;

                  return (
                    <div
                      key={prod.id}
                      onClick={() => !isOutOfStock && !isMaxInCart && addToCart(prod)}
                      className={`group relative bg-white border rounded-xl p-3.5 transition-all flex flex-col justify-between cursor-pointer select-none ${
                        isOutOfStock
                          ? "opacity-60 border-gray-200 bg-gray-50/70 cursor-not-allowed"
                          : isMaxInCart
                          ? "border-amber-300 bg-amber-50/20 shadow-xs"
                          : inCartQty > 0
                          ? "border-blue-400 ring-2 ring-blue-500/10 shadow-xs"
                          : "border-gray-200 hover:border-blue-400 hover:shadow-md"
                      }`}
                    >
                      {/* Top Badges */}
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 truncate max-w-[120px]">
                            {prod.category_name || "General"}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isOutOfStock
                                ? "bg-red-100 text-red-700"
                                : prod.stock_quantity <= 3
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {isOutOfStock
                              ? "Out of Stock"
                              : `${prod.stock_quantity} in stock`}
                          </span>
                        </div>

                        {/* Title & SKU */}
                        <h4 className="text-xs font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                          {prod.name}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-1 font-mono">
                          <span>SKU: {prod.sku}</span>
                          {prod.barcode && <span>• Barcode: {prod.barcode}</span>}
                        </div>
                      </div>

                      {/* Bottom Price & Add Action */}
                      <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-gray-400 block">Sale Price</span>
                          <span className="text-sm font-black text-gray-900 font-sans">
                            Rs. {prod.sale_price.toLocaleString()}
                          </span>
                        </div>

                        {inCartQty > 0 ? (
                          <div className="flex items-center gap-1.5 bg-blue-600 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-xs">
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span>{inCartQty}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isOutOfStock}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                              isOutOfStock
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                : "bg-slate-100 hover:bg-blue-600 text-gray-700 hover:text-white"
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Cols 8-12 on desktop): Cart, Customer & Checkout */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden flex flex-col min-h-[640px]">
          {/* Cart Header */}
          <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-sm">Active Cart</h2>
                <p className="text-[11px] text-slate-400">
                  {cart.reduce((s, i) => s + i.quantity, 0)} items in bill
                </p>
              </div>
            </div>

            {cart.length > 0 && (
              <button
                type="button"
                onClick={handleClearCart}
                className="text-xs text-rose-300 hover:text-white transition-colors flex items-center gap-1 bg-rose-500/20 px-2 py-1 rounded hover:bg-rose-600"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>

          {/* Customer Selection Row */}
          <div className="p-3.5 bg-slate-50 border-b border-gray-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-700 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-blue-600" />
                Customer:
              </span>
              <div className="flex items-center gap-1 bg-white p-0.5 rounded-md border border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setCustomerType("walk_in");
                    setCustomerName("Walk-in Customer");
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    customerType === "walk_in"
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  Walk-in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCustomerType("registered");
                    if (customerName === "Walk-in Customer") setCustomerName("");
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    customerType === "registered"
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  Named / Account
                </button>
              </div>
            </div>

            {customerType === "registered" && (
              <div className="grid grid-cols-2 gap-2 pt-1 animate-in fade-in duration-150">
                <input
                  type="text"
                  placeholder="Customer Name..."
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
                <input
                  type="text"
                  placeholder="Phone (0300-...)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>
            )}
          </div>

          {/* Cart Item Rows */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2 max-h-[280px]">
            {cart.length === 0 ? (
              <div className="py-12 text-center text-gray-400">
                <ShoppingCart className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                <p className="font-semibold text-gray-600 text-sm">Cart abhi khali hai</p>
                <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                  Left catalog se product pe click karein ya barcode scan karke item cart mein shamil karein.
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product.id}
                  className="p-2.5 bg-gray-50/80 border border-gray-200 rounded-xl flex items-center justify-between gap-3 text-xs"
                >
                  {/* Name and Price */}
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-gray-900 truncate">{item.product.name}</h5>
                    <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-0.5">
                      <span>Rs. {item.product.sale_price.toLocaleString()}</span>
                      <span>•</span>
                      <span className="text-gray-400">Stock: {item.product.stock_quantity}</span>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5 bg-white border border-gray-300 rounded-lg p-0.5 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-bold text-gray-900 font-mono text-xs">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock_quantity}
                      className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Item Subtotal & Delete */}
                  <div className="text-right min-w-[70px]">
                    <div className="font-bold text-gray-900 font-sans text-xs">
                      Rs. {item.subtotal.toLocaleString()}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-0.5 inline-block"
                      title="Remove from cart"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pricing Calculations & Discounts */}
          <div className="border-t border-gray-200 bg-slate-50/60 p-4 space-y-3">
            <div className="space-y-1.5 text-xs text-gray-600">
              <div className="flex justify-between items-center">
                <span>Subtotal ({cart.length} items)</span>
                <span className="font-semibold text-gray-900 font-mono">
                  Rs. {subtotal.toLocaleString()}
                </span>
              </div>

              {/* Discount Input */}
              <div className="flex justify-between items-center gap-2">
                <span className="text-gray-600">Discount (PKR):</span>
                <div className="w-32">
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={discountAmount === 0 ? "" : discountAmount}
                    onChange={(e) => {
                      const val = Math.max(0, parseFloat(e.target.value) || 0);
                      setDiscountAmount(Math.min(val, subtotal));
                    }}
                    className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-right text-xs font-mono font-medium focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* Net Payable Highlight */}
              <div className="flex justify-between items-baseline pt-2 border-t border-gray-200">
                <span className="text-sm font-bold text-gray-900">Total Payable:</span>
                <span className="text-xl font-black text-blue-600 font-sans">
                  Rs. {totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[11px] font-semibold text-gray-700 block">
                Payment Method:
              </label>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(
                  [
                    "Cash",
                    "Bank Transfer",
                    "JazzCash",
                    "Easypaisa",
                    "Credit / Udhaar",
                    "Card",
                  ] as PaymentMethod[]
                ).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-1.5 px-2 rounded-lg font-medium text-[11px] transition-all border ${
                      paymentMethod === method
                        ? "bg-slate-900 border-slate-900 text-white shadow-2xs font-semibold"
                        : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount Tendered & Baqaya (Cash Return) */}
            <div className="space-y-1.5 pt-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-gray-700 font-medium">Paid / Tendered:</span>
                <div className="w-36">
                  <input
                    type="number"
                    min="0"
                    placeholder={totalAmount.toString()}
                    value={paidAmountInput}
                    onChange={(e) => setPaidAmountInput(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-right text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* Quick Cash Buttons */}
              {totalAmount > 0 && (
                <div className="flex items-center justify-end gap-1 overflow-x-auto text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleQuickCash(totalAmount)}
                    className="px-2 py-0.5 rounded bg-gray-200 text-gray-700 font-bold hover:bg-gray-300"
                  >
                    Exact
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickCash(Math.ceil(totalAmount / 1000) * 1000)}
                    className="px-2 py-0.5 rounded bg-gray-200 text-gray-700 font-bold hover:bg-gray-300"
                  >
                    Round 1K
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickCash(Math.ceil(totalAmount / 5000) * 5000)}
                    className="px-2 py-0.5 rounded bg-gray-200 text-gray-700 font-bold hover:bg-gray-300"
                  >
                    Round 5K
                  </button>
                </div>
              )}

              {/* Change or Remaining Balance */}
              {changeAmount > 0 && (
                <div className="flex justify-between items-center text-xs bg-emerald-50 text-emerald-800 p-2 rounded-lg border border-emerald-200 font-medium">
                  <span>Change Return (Baqaya):</span>
                  <span className="font-bold font-sans">
                    Rs. {changeAmount.toLocaleString()}
                  </span>
                </div>
              )}
              {numericPaid < totalAmount && totalAmount > 0 && (
                <div className="flex justify-between items-center text-xs bg-amber-50 text-amber-800 p-2 rounded-lg border border-amber-200 font-medium">
                  <span>Remaining / Udhaar Balance:</span>
                  <span className="font-bold font-sans">
                    Rs. {remainingBalance.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Optional Sale Remarks */}
            <input
              type="text"
              placeholder="Sale notes (e.g. Serial #, warranty card handed)..."
              value={saleNotes}
              onChange={(e) => setSaleNotes(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />

            {/* Checkout Action Button */}
            <button
              type="button"
              disabled={cart.length === 0 || isSubmitting}
              onClick={handleCheckout}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white transition-all shadow-md ${
                cart.length === 0 || isSubmitting
                  ? "bg-gray-400 cursor-not-allowed opacity-70"
                  : "bg-blue-600 hover:bg-blue-700 active:scale-98 shadow-blue-500/20"
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Sale...</span>
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4" />
                  <span>Complete Sale & Print Receipt</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Printable Thermal & A4 Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        invoice={completedInvoice}
        onClose={() => setIsReceiptOpen(false)}
        onNewSale={handleStartNewSale}
      />

      {/* Past Invoices History Modal */}
      <RecentInvoicesModal
        isOpen={isInvoicesModalOpen}
        onClose={() => setIsInvoicesModalOpen(false)}
        invoices={recentInvoices}
        onSelectInvoice={(inv) => {
          setCompletedInvoice(inv);
          setIsReceiptOpen(true);
        }}
      />

      {/* End of Day (Z-Report) Summary Modal */}
      <EndOfDayModal
        isOpen={isEndOfDayOpen}
        onClose={() => setIsEndOfDayOpen(false)}
        invoices={recentInvoices}
        repairs={repairs}
      />

      {/* Live Camera QR Code / Barcode Scanner Modal */}
      <QrBarcodeScannerModal
        isOpen={isCameraScannerOpen}
        onClose={() => setIsCameraScannerOpen(false)}
        onScan={handlePosScan}
        continuous={true}
        title="POS Camera QR / Barcode Scanner"
        description="Barcode ya QR code scan karein — product khud-bakhud cart mein shamil ho jayega"
      />
    </div>
  );
}
