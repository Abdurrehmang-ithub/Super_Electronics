"use client";

import React, { useState, useEffect, useRef } from "react";
import * as XLSX from "xlsx";
import {
  FileSpreadsheet,
  CloudUpload,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  HardDrive,
  RefreshCw,
  FolderOpen,
  Lock,
} from "lucide-react";
import {
  getLocalProducts,
  getLocalInvoices,
  getLocalStockMovements,
} from "@/lib/products-storage";
import {
  getStoredRepairJobs,
  getStoredCustomers,
} from "@/lib/repairs-storage";
import { getStoredShopSettings } from "@/lib/settings-storage";

const GDRIVE_CONFIG_KEY = "super_electronic_gdrive_backup_v1";

interface GDriveConfig {
  folderUrl: string;
  accountEmail: string;
  lastBackupAt: string | null;
}

export function BackupAndExportTab() {
  const [counts, setCounts] = useState({
    products: 0,
    invoices: 0,
    repairs: 0,
    customers: 0,
    movements: 0,
  });

  const [gdriveConfig, setGdriveConfig] = useState<GDriveConfig>({
    folderUrl: "https://drive.google.com/drive/my-drive",
    accountEmail: "",
    lastBackupAt: null,
  });

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockPwd, setUnlockPwd] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);

  const handleUnlockBackup = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = getStoredShopSettings().adminSecurityPassword || "1234";
    if (unlockPwd !== expected) {
      setUnlockError("Admin password galat hai. Backup access karne ke liye sahi password daalein.");
      return;
    }
    setIsUnlocked(true);
    setUnlockPwd("");
    setUnlockError(null);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCounts({
      products: getLocalProducts().length,
      invoices: getLocalInvoices().length,
      repairs: getStoredRepairJobs().length,
      customers: getStoredCustomers().length,
      movements: getLocalStockMovements().length,
    });

    try {
      const raw = localStorage.getItem(GDRIVE_CONFIG_KEY);
      if (raw) {
        setGdriveConfig((prev) => ({ ...prev, ...JSON.parse(raw) }));
      }
    } catch {
      // ignore
    }
  }, []);

  const showNotice = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  const buildExcelWorkbook = () => {
    const products = getLocalProducts();
    const invoices = getLocalInvoices();
    const repairs = getStoredRepairJobs();
    const customers = getStoredCustomers();
    const movements = getLocalStockMovements();
    const shopSettings = getStoredShopSettings();

    const wb = XLSX.utils.book_new();

    // Sheet 1: Products & Stock
    const productRows = products.map((p) => ({
      SKU: p.sku,
      Barcode: p.barcode || "",
      "Product Name": p.name,
      Category: p.category_name || "General",
      "Cost Price (PKR)": p.cost_price,
      "Sale Price (PKR)": p.sale_price,
      "Stock Qty": p.stock_quantity,
      "Min Threshold": p.min_stock_threshold,
      Unit: p.unit,
      Status: p.stock_quantity <= 0 ? "Out of Stock" : p.stock_quantity <= p.min_stock_threshold ? "Low Stock" : "In Stock",
    }));
    const wsProducts = XLSX.utils.json_to_sheet(productRows.length ? productRows : [{ Info: "No products" }]);
    XLSX.utils.book_append_sheet(wb, wsProducts, "Products & Stock");

    // Sheet 2: POS Sales Invoices
    const invoiceRows = invoices.map((inv) => ({
      "Invoice #": inv.invoice_number,
      Date: new Date(inv.invoice_date).toLocaleString("en-PK"),
      Customer: inv.customer_name,
      Phone: inv.customer_phone || "",
      "Items Count": inv.items.length,
      "Items Summary": inv.items.map((i) => `${i.product_name} (x${i.quantity})`).join(", "),
      "Subtotal (PKR)": inv.subtotal,
      "Discount (PKR)": inv.discount_amount,
      "Total (PKR)": inv.total_amount,
      "Paid (PKR)": inv.paid_amount,
      "Change (PKR)": inv.change_amount,
      "Payment Method": inv.payment_method,
      Status: inv.status,
    }));
    const wsInvoices = XLSX.utils.json_to_sheet(invoiceRows.length ? invoiceRows : [{ Info: "No sales invoices" }]);
    XLSX.utils.book_append_sheet(wb, wsInvoices, "POS Sales");

    // Sheet 3: Repair Jobs
    const repairRows = repairs.map((r) => ({
      "Ticket #": r.ticket_number,
      "Created Date": new Date(r.created_at).toLocaleString("en-PK"),
      Customer: r.customer_name,
      Phone: r.customer_phone,
      "Device Type": r.device_type,
      "Brand & Model": r.brand_model,
      "Reported Fault": r.reported_fault,
      Technician: r.assigned_technician,
      Priority: r.priority,
      Status: r.status,
      "Labor (PKR)": r.labor_charges,
      "Parts Total (PKR)": r.parts_total,
      "Total Bill (PKR)": r.total_bill,
      "Advance Paid (PKR)": r.advance_paid,
      "Balance Due (PKR)": r.balance_due,
      "Warranty (Days)": r.warranty_days,
    }));
    const wsRepairs = XLSX.utils.json_to_sheet(repairRows.length ? repairRows : [{ Info: "No repair jobs" }]);
    XLSX.utils.book_append_sheet(wb, wsRepairs, "Repair Jobs");

    // Sheet 4: Customers
    const customerRows = customers.map((c) => ({
      Name: c.name,
      Phone: c.phone,
      Address: c.address || "",
      "Total Jobs": c.total_jobs,
      "Total Spent (PKR)": c.total_spent,
      "Last Visited": new Date(c.last_visited).toLocaleDateString("en-PK"),
    }));
    const wsCustomers = XLSX.utils.json_to_sheet(customerRows.length ? customerRows : [{ Info: "No customers" }]);
    XLSX.utils.book_append_sheet(wb, wsCustomers, "Customers");

    // Sheet 5: Stock Movements
    const movementRows = movements.map((m) => ({
      Date: new Date(m.created_at).toLocaleString("en-PK"),
      Product: m.product_name || "",
      SKU: m.product_sku || "",
      Type: m.movement_type.toUpperCase(),
      Quantity: m.quantity,
      "Previous Stock": m.previous_stock,
      "New Stock": m.new_stock,
      Reason: m.reason,
      Reference: m.reference_number || "",
    }));
    const wsMovements = XLSX.utils.json_to_sheet(movementRows.length ? movementRows : [{ Info: "No stock movements" }]);
    XLSX.utils.book_append_sheet(wb, wsMovements, "Stock Movements");

    // Sheet 6: Shop Settings
    const settingsRows = Object.entries(shopSettings).map(([key, value]) => ({
      Setting: key,
      Value: String(value),
    }));
    const wsSettings = XLSX.utils.json_to_sheet(settingsRows);
    XLSX.utils.book_append_sheet(wb, wsSettings, "Shop Settings");

    return wb;
  };

  const handleDownloadExcel = () => {
    try {
      const wb = buildExcelWorkbook();
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `Super-Electronic-Backup-${dateStr}.xlsx`;
      XLSX.writeFile(wb, fileName);
      showNotice("success", `Organized Excel Backup (${fileName}) download ho gaya hai!`);
    } catch (err) {
      console.error("Excel export error:", err);
      showNotice("error", "Excel file banane mein masla aaya.");
    }
  };

  const handleSaveGDriveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(GDRIVE_CONFIG_KEY, JSON.stringify(gdriveConfig));
    showNotice("success", "Google Drive backup settings save ho gayi hain!");
  };

  const handleBackupToGoogleDrive = () => {
    // 1. Download the organized Excel backup
    handleDownloadExcel();

    // 2. Update last backup timestamp
    const updated: GDriveConfig = {
      ...gdriveConfig,
      lastBackupAt: new Date().toLocaleString("en-PK"),
    };
    setGdriveConfig(updated);
    localStorage.setItem(GDRIVE_CONFIG_KEY, JSON.stringify(updated));

    // 3. Open Google Drive folder in new tab
    const targetUrl = gdriveConfig.folderUrl?.trim() || "https://drive.google.com/drive/my-drive";
    window.open(targetUrl, "_blank", "noopener,noreferrer");
    showNotice(
      "success",
      "Excel backup download ho gaya aur Google Drive open ho gaya — file wahan upload/drop kar dein!"
    );
  };

  const handleDownloadJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products: getLocalProducts(),
      invoices: getLocalInvoices(),
      repairs: getStoredRepairJobs(),
      customers: getStoredCustomers(),
      movements: getLocalStockMovements(),
      settings: getStoredShopSettings(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Super-Electronic-Full-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice("success", "Full JSON system backup download ho gaya!");
  };

  const handleRestoreJsonBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(String(ev.target?.result || "{}"));
        if (Array.isArray(data.products)) {
          localStorage.setItem("super_electronic_products_v1", JSON.stringify(data.products));
        }
        if (Array.isArray(data.invoices)) {
          localStorage.setItem("super_electronic_invoices_v1", JSON.stringify(data.invoices));
        }
        if (Array.isArray(data.repairs)) {
          localStorage.setItem("super_electronic_repairs_v1", JSON.stringify(data.repairs));
        }
        if (Array.isArray(data.customers)) {
          localStorage.setItem("super_electronic_customers_v1", JSON.stringify(data.customers));
        }
        if (Array.isArray(data.movements)) {
          localStorage.setItem("super_electronic_stock_movements_v1", JSON.stringify(data.movements));
        }
        if (data.settings) {
          localStorage.setItem("super_electronic_settings_v1", JSON.stringify(data.settings));
        }
        setCounts({
          products: getLocalProducts().length,
          invoices: getLocalInvoices().length,
          repairs: getStoredRepairJobs().length,
          customers: getStoredCustomers().length,
          movements: getLocalStockMovements().length,
        });
        showNotice("success", "Backup successfully restore ho gaya! Page refresh karein.");
      } catch {
        showNotice("error", "Invalid JSON backup file.");
      }
    };
    reader.readAsText(file);
  };

  if (!isUnlocked) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm max-w-md mx-auto my-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <Lock className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1">
          Backup &amp; Export Locked
        </h3>
        <p className="text-xs text-gray-500 mb-4">
          Backup download, restore, ya Excel export karne ke liye <strong>Admin Security Password</strong> daalein.
        </p>
        <form onSubmit={handleUnlockBackup} className="space-y-3 text-left">
          <input
            type="password"
            value={unlockPwd}
            onChange={(e) => {
              setUnlockPwd(e.target.value);
              setUnlockError(null);
            }}
            placeholder="Enter Admin Password (default: 1234)"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            autoFocus
          />
          {unlockError && (
            <p className="text-xs font-medium text-red-600">{unlockError}</p>
          )}
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition"
          >
            Unlock Backup &amp; Export
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Data Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Products", value: counts.products },
          { label: "POS Sales", value: counts.invoices },
          { label: "Repair Jobs", value: counts.repairs },
          { label: "Customers", value: counts.customers },
          { label: "Stock Logs", value: counts.movements },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white border border-gray-200 rounded-xl p-3.5 text-center shadow-2xs"
          >
            <div className="text-xl font-black text-gray-900">{item.value}</div>
            <div className="text-[11px] font-semibold text-gray-500 mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Main 2 Cards: Organized Excel Backup & Google Drive Backup */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Organized Excel Sheet (.xlsx) Backup */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Organized Excel Sheet Backup (.xlsx)
                </h3>
                <p className="text-xs text-gray-500">
                  Tamam data alag-alag organized sheets mein export karein
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-gray-700 space-y-1.5">
              <div className="font-bold text-gray-900">Included Excel Sheets (6 Tabs):</div>
              <ul className="grid grid-cols-2 gap-1 text-[11px] text-gray-600 list-disc list-inside">
                <li>Products &amp; Stock</li>
                <li>POS Sales Invoices</li>
                <li>Repair Jobs &amp; Bills</li>
                <li>Customer Directory</li>
                <li>Stock Movements</li>
                <li>Shop Settings</li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadExcel}
            className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download Organized Excel Backup (.xlsx)
          </button>
        </div>

        {/* Card 2: Google Drive Backup */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                  <CloudUpload className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Google Drive Backup</h3>
                  <p className="text-xs text-gray-500">
                    Apne Google Drive folder mein Excel backup mehfooz karein
                  </p>
                </div>
              </div>
              {gdriveConfig.lastBackupAt && (
                <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2.5 py-1 rounded-full border border-blue-200">
                  Last: {gdriveConfig.lastBackupAt}
                </span>
              )}
            </div>

            <form onSubmit={handleSaveGDriveConfig} className="space-y-2.5 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Google Account Email (Optional)
                </label>
                <input
                  type="email"
                  value={gdriveConfig.accountEmail}
                  onChange={(e) =>
                    setGdriveConfig((prev) => ({ ...prev, accountEmail: e.target.value }))
                  }
                  placeholder="e.g. superelectronic@gmail.com"
                  className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Google Drive Folder Link
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={gdriveConfig.folderUrl}
                    onChange={(e) =>
                      setGdriveConfig((prev) => ({ ...prev, folderUrl: e.target.value }))
                    }
                    placeholder="https://drive.google.com/drive/folders/..."
                    className="flex-1 bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </div>

          <button
            type="button"
            onClick={handleBackupToGoogleDrive}
            className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs transition-colors shadow-sm"
          >
            <FolderOpen className="w-4 h-4" />
            Backup Excel &amp; Open Google Drive
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Full JSON System Backup & Restore */}
      <div className="bg-slate-50 border border-gray-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 text-slate-700 flex items-center justify-center">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">Full System Backup &amp; Restore (.json)</h4>
            <p className="text-xs text-gray-500">
              Poora database file mein save karein ya purane backup se wapas restore karein
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadJsonBackup}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-gray-100 text-gray-800 font-semibold px-3.5 py-2 rounded-xl text-xs border border-gray-300 shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleRestoreJsonBackup}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-3.5 py-2 rounded-xl text-xs shadow-2xs"
          >
            <Upload className="w-3.5 h-3.5" />
            Restore Backup
          </button>
        </div>
      </div>
    </div>
  );
}
