"use client";

import React, { useState, useEffect } from "react";
import {
  Store,
  MapPin,
  Phone,
  Mail,
  Receipt,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  Hash,
  Coins,
  FileText,
  Printer,
  Sparkles,
  Lock,
} from "lucide-react";
import {
  Input,
  Textarea,
  Select,
  Button,
  StatusBadge,
  ConfirmDialog,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui";
import {
  ShopSettingsState,
  DEFAULT_SETTINGS,
  getStoredShopSettings,
  saveStoredShopSettings,
  resetStoredShopSettings,
} from "@/lib/settings-storage";
import { UsersAndPasswordsTab } from "@/components/settings/UsersAndPasswordsTab";
import { BackupAndExportTab } from "@/components/settings/BackupAndExportTab";

export default function SettingsPage() {
  const [settings, setSettings] = useState<ShopSettingsState>(DEFAULT_SETTINGS);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Load persistent settings on mount
  useEffect(() => {
    const loaded = getStoredShopSettings();
    setSettings(loaded);
  }, []);

  // Dialog States
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [resetPasswordInput, setResetPasswordInput] = useState("");
  const [resetPasswordError, setResetPasswordError] = useState<string | null>(null);
  const [currentAdminPwd, setCurrentAdminPwd] = useState("");
  const [newAdminPwd, setNewAdminPwd] = useState("");
  const [confirmAdminPwd, setConfirmAdminPwd] = useState("");
  const [adminPwdFeedback, setAdminPwdFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"general" | "invoicing" | "preview" | "users" | "backup">("general");

  const handleChange = (field: keyof ShopSettingsState, value: string) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  };

  const handleConfirmSave = () => {
    const saved = saveStoredShopSettings(settings);
    setSettings(saved);
    setIsSaveDialogOpen(false);
    setHasUnsavedChanges(false);
    setLastSavedTime(new Date().toLocaleTimeString());
  };

  const handleConfirmReset = () => {
    const expected = settings.adminSecurityPassword || "1234";
    if (resetPasswordInput !== expected) {
      setResetPasswordError("Admin password galat hai. Reset karne ke liye sahi password daalein.");
      return;
    }
    const reset = resetStoredShopSettings();
    setSettings(reset);
    setHasUnsavedChanges(false);
    setIsResetDialogOpen(false);
    setResetPasswordInput("");
    setResetPasswordError(null);
    setLastSavedTime(null);
  };

  const handleUpdateAdminPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = settings.adminSecurityPassword || "1234";
    if (currentAdminPwd !== expected) {
      setAdminPwdFeedback({ type: "error", text: "Mojooda (Current) Admin Password galat hai." });
      return;
    }
    if (newAdminPwd.trim().length < 4) {
      setAdminPwdFeedback({ type: "error", text: "Naya password kam az kam 4 characters ka hona chahiye." });
      return;
    }
    if (newAdminPwd !== confirmAdminPwd) {
      setAdminPwdFeedback({ type: "error", text: "Naya password aur Confirm password match nahi kar rahe." });
      return;
    }
    const updated = saveStoredShopSettings({
      ...settings,
      adminSecurityPassword: newAdminPwd,
    });
    setSettings(updated);
    setCurrentAdminPwd("");
    setNewAdminPwd("");
    setConfirmAdminPwd("");
    setAdminPwdFeedback({ type: "success", text: "Admin Security Password kamyabi se update ho gaya!" });
  };

  const samplePrefixes = [
    {
      module: "POS Sales Receipt",
      prefix: settings.invoicePrefix,
      nextNumber: `${settings.invoicePrefix}0042`,
      description: "Applies to daily cash and card sales tickets",
      status: "Active",
      badgeVariant: "success" as const,
    },
    {
      module: "Electronics Repair Order",
      prefix: settings.repairPrefix,
      nextNumber: `${settings.repairPrefix}0128`,
      description: "Applies to workbench service & diagnostic jobs",
      status: "Active",
      badgeVariant: "info" as const,
    },
    {
      module: "Price Quotation / Proforma",
      prefix: settings.quotationPrefix,
      nextNumber: `${settings.quotationPrefix}0019`,
      description: "Issued to enterprise/corporate institutional clients",
      status: "Active",
      badgeVariant: "neutral" as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Persistent Storage Status Banner */}
      <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2 bg-emerald-100 rounded-lg text-emerald-800 shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs uppercase tracking-wide bg-emerald-200/90 text-emerald-950 px-2 py-0.5 rounded font-mono">
                PERSISTENT STORAGE ACTIVE
              </span>
              <span className="text-xs font-semibold text-emerald-950">
                Permanent Database &amp; Local Storage Connected
              </span>
            </div>
            <p className="text-xs text-emerald-800 mt-0.5">
              Changes to shop name, address, phone, currency (PKR), and invoice prefixes are <strong>permanently stored</strong>. They will never reset on browser reload and remain synchronized across the POS terminal, repair bills, and receipt printouts.
            </p>
          </div>
        </div>

        <div className="shrink-0 self-end sm:self-center">
          <StatusBadge variant={hasUnsavedChanges ? "warning" : "success"} dot pulse={hasUnsavedChanges}>
            {hasUnsavedChanges ? "Unsaved Changes" : "Storage Synced"}
          </StatusBadge>
        </div>
      </div>

      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Shop &amp; POS Settings
            </h1>
            <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
              Terminal Config
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Configure store identity, Pakistani Rupee (PKR) pricing, receipt header, and invoice number sequences.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="w-4 h-4" />}
            onClick={() => setIsResetDialogOpen(true)}
          >
            Reset Defaults
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Save className="w-4 h-4" />}
            onClick={() => setIsSaveDialogOpen(true)}
          >
            Save Settings
          </Button>
        </div>
      </div>

      {/* Saved Toast Status */}
      {lastSavedTime && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-3 text-xs flex items-center justify-between animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Settings permanently saved at {lastSavedTime}.</strong> Changes are persistent across all browser reloads, POS receipts, and repair slips.
            </span>
          </div>
          <span className="font-mono text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
            Saved &amp; Active
          </span>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex border-b border-gray-200 gap-6 text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab("general")}
          className={`pb-3 relative transition-colors ${
            activeTab === "general"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          General &amp; Store Identity
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("invoicing")}
          className={`pb-3 relative transition-colors ${
            activeTab === "invoicing"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          Currency &amp; Invoice Prefixes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("preview")}
          className={`pb-3 relative transition-colors ${
            activeTab === "preview"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          Receipt Header Preview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`pb-3 relative transition-colors ${
            activeTab === "users"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          Users &amp; Passwords (IDs)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("backup")}
          className={`pb-3 relative transition-colors ${
            activeTab === "backup"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          Backup &amp; Excel Export
        </button>
      </div>

      {/* Tab 4: Users & Passwords */}
      {activeTab === "users" && <UsersAndPasswordsTab />}

      {/* Tab 5: Backup & Excel Export */}
      {activeTab === "backup" && <BackupAndExportTab />}

      {/* Tab 1: General & Store Identity */}
      {activeTab === "general" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-gray-900 text-base">Store Identity</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Official shop legal and brand details used across POS terminals and printed customer receipts.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Shop Name"
                required
                value={settings.shopName}
                onChange={(e) => handleChange("shopName", e.target.value)}
                placeholder="e.g. Super Electronic"
                helperText="Primary brand displayed on terminal header & receipts"
                leftIcon={<Store className="w-4 h-4" />}
              />

              <Input
                label="Shop Tagline / Slogan"
                value={settings.tagline}
                onChange={(e) => handleChange("tagline", e.target.value)}
                placeholder="e.g. Retail Electronics Hub"
                helperText="Appears below shop title on receipt printouts"
                leftIcon={<Sparkles className="w-4 h-4" />}
              />

              <Input
                label="Contact Phone"
                required
                value={settings.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="e.g. +92 42 3578 4099"
                helperText="Customer service or WhatsApp support number"
                leftIcon={<Phone className="w-4 h-4" />}
              />

              <Input
                label="Official Email"
                type="email"
                value={settings.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="e.g. info@superelectronic.pk"
                helperText="For digital invoices and warranty dispatch"
                leftIcon={<Mail className="w-4 h-4" />}
              />
            </div>

            <Textarea
              label="Physical Shop Address"
              required
              rows={3}
              value={settings.address}
              onChange={(e) => handleChange("address", e.target.value)}
              placeholder="e.g. Shop #14, Hafeez Centre, Main Boulevard, Gulberg III, Lahore, Pakistan"
              helperText="Physical shop location printed on sales receipts"
            />
          </div>

          {/* Quick Info Side Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Store Profile Summary</h4>
                  <p className="text-[11px] text-gray-400">Live UI session binding</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                  <span className="text-gray-500 font-medium block">Active Name:</span>
                  <span className="font-bold text-gray-900 text-sm">{settings.shopName}</span>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                  <span className="text-gray-500 font-medium block">Phone:</span>
                  <span className="font-semibold text-gray-900">{settings.phone}</span>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                  <span className="text-gray-500 font-medium block">Address:</span>
                  <span className="text-gray-700 leading-relaxed">{settings.address}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100">
              <span className="text-[11px] text-gray-400 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                Reusable form fields active
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Currency & Invoicing Prefixes */}
      {activeTab === "invoicing" && (
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-gray-900 text-base">Currency &amp; Tax Configuration</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Configure primary store tender currency (e.g. PKR - Pakistani Rupee) and regional tax rates.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label="Store Primary Currency"
                value={settings.currency}
                onChange={(e) => handleChange("currency", e.target.value)}
                helperText="Configures currency symbol across cart and reports"
                options={[
                  { value: "PKR", label: "PKR (Rs.) — Pakistani Rupee" },
                  { value: "USD", label: "USD ($) — US Dollar" },
                  { value: "EUR", label: "EUR (€) — Euro" },
                  { value: "GBP", label: "GBP (£) — British Pound" },
                  { value: "AED", label: "AED (AED) — UAE Dirham" },
                ]}
              />

              <Input
                label="Sales Tax / GST Rate"
                type="number"
                min="0"
                max="100"
                suffixText="%"
                value={settings.taxRate}
                onChange={(e) => handleChange("taxRate", e.target.value)}
                helperText="Applied automatically on POS checkout subtotal"
              />

              <div className="flex flex-col justify-end">
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs">
                  <span className="text-gray-500 font-medium block">Active Currency Preview:</span>
                  <span className="font-mono font-bold text-sm text-blue-700">
                    {settings.currency === "PKR" ? "Rs. 4,500.00" : "$4,500.00"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-gray-900 text-base">Invoice &amp; Job Number Prefixes</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Customize alphanumeric prefix keys generated for tickets, receipts, and quotations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Sales Invoice Prefix"
                required
                value={settings.invoicePrefix}
                onChange={(e) => handleChange("invoicePrefix", e.target.value)}
                placeholder="e.g. SE-INV-"
                helperText="Formatted as [PREFIX]0001"
                leftIcon={<Hash className="w-4 h-4" />}
              />

              <Input
                label="Repair Ticket Prefix"
                required
                value={settings.repairPrefix}
                onChange={(e) => handleChange("repairPrefix", e.target.value)}
                placeholder="e.g. SE-REP-"
                helperText="Formatted as [PREFIX]0001"
                leftIcon={<Hash className="w-4 h-4" />}
              />

              <Input
                label="Quotation / Estimate Prefix"
                required
                value={settings.quotationPrefix}
                onChange={(e) => handleChange("quotationPrefix", e.target.value)}
                placeholder="e.g. SE-QT-"
                helperText="Formatted as [PREFIX]0001"
                leftIcon={<Hash className="w-4 h-4" />}
              />
            </div>

            {/* Prefix Sequence Reusable Table */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <h4 className="text-xs font-bold text-gray-700 mb-3 uppercase tracking-wider">
                Generated Numbering Sequence Matrix (Preview)
              </h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>POS Module</TableHead>
                    <TableHead>Configured Prefix</TableHead>
                    <TableHead>Sample Next Number</TableHead>
                    <TableHead>Application</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {samplePrefixes.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-semibold text-gray-900">
                        {item.module}
                      </TableCell>
                      <TableCell className="font-mono text-blue-600 font-bold">
                        {item.prefix}
                      </TableCell>
                      <TableCell className="font-mono font-bold text-gray-900">
                        <span className="bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                          {item.nextNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-gray-500 text-xs">
                        {item.description}
                      </TableCell>
                      <TableCell className="text-center">
                        <StatusBadge variant={item.badgeVariant} dot>
                          {item.status}
                        </StatusBadge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Receipt Header Preview */}
      {activeTab === "preview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Settings Customizer */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-gray-900 text-base">Receipt Header &amp; Footer Notes</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Customize thermal receipt terms, warranty warnings, and return policies.
              </p>
            </div>

            <Textarea
              label="Customer Receipt Terms / Footer Message"
              rows={4}
              value={settings.receiptFooter}
              onChange={(e) => handleChange("receiptFooter", e.target.value)}
              helperText="Printed at the bottom of 80mm POS thermal receipts"
            />

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex items-start gap-2">
              <Printer className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Changes typed here reflect in real time on the thermal paper mock to the right.
              </span>
            </div>
          </div>

          {/* Live Simulated 80mm Thermal Receipt */}
          <div className="bg-gray-100 border border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center">
            <div className="w-full max-w-xs bg-white border border-gray-300 shadow-md p-6 font-mono text-[11px] text-gray-800 leading-tight">
              {/* Header */}
              <div className="text-center border-b border-dashed border-gray-400 pb-3 space-y-1">
                <p className="font-bold text-sm tracking-wider uppercase text-black">
                  {settings.shopName || "SUPER ELECTRONIC"}
                </p>
                <p className="text-[10px] text-gray-600">{settings.tagline}</p>
                <p className="text-[10px] text-gray-600">{settings.address}</p>
                <p className="text-[10px] font-semibold text-gray-800">
                  Tel: {settings.phone}
                </p>
              </div>

              {/* Meta */}
              <div className="py-2.5 border-b border-dashed border-gray-400 space-y-0.5 text-[10px]">
                <div className="flex justify-between">
                  <span>RECEIPT #:</span>
                  <span className="font-bold">{settings.invoicePrefix}0042</span>
                </div>
                <div className="flex justify-between">
                  <span>DATE:</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>CASHIER:</span>
                  <span>Terminal 01 (Admin)</span>
                </div>
              </div>

              {/* Line Items Sample */}
              <div className="py-2.5 border-b border-dashed border-gray-400 space-y-1.5 text-[10px]">
                <div className="flex justify-between font-bold">
                  <span>ITEM</span>
                  <span>TOTAL</span>
                </div>
                <div className="flex justify-between">
                  <span>Kingston 16GB RAM DDR4</span>
                  <span>
                    {settings.currency === "PKR" ? "Rs. 10,500" : "$38.00"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>UGREEN 65W GaN Charger</span>
                  <span>
                    {settings.currency === "PKR" ? "Rs. 7,800" : "$28.00"}
                  </span>
                </div>
              </div>

              {/* Totals */}
              <div className="py-2.5 border-b border-dashed border-gray-400 space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span>SUBTOTAL:</span>
                  <span>
                    {settings.currency === "PKR" ? "Rs. 18,300" : "$66.00"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>TAX ({settings.taxRate}%):</span>
                  <span>
                    {settings.currency === "PKR" ? "Rs. 2,928" : "$10.56"}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-xs pt-1 border-t border-gray-200">
                  <span>TOTAL PAID:</span>
                  <span className="text-black">
                    {settings.currency === "PKR" ? "Rs. 21,228" : "$76.56"}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 text-center text-[9px] text-gray-500 leading-normal">
                <p>{settings.receiptFooter}</p>
                <p className="mt-1 font-bold text-gray-700">*** CUSTOMER COPY ***</p>
              </div>
            </div>
            <p className="text-[11px] text-gray-400 mt-3 font-mono">
              Live 80mm Thermal Receipt Simulation
            </p>
          </div>
        </div>
      )}

      {/* Confirmation Dialog: Save Changes */}
      <ConfirmDialog
        isOpen={isSaveDialogOpen}
        onClose={() => setIsSaveDialogOpen(false)}
        onConfirm={handleConfirmSave}
        title="Save & Apply Shop Settings Permanently?"
        variant="primary"
        confirmText="Save Permanently"
        cancelText="Keep Editing"
        description={
          <div>
            <p>
              Are you sure you want to permanently save these updated shop details, currency (
              <strong>{settings.currency}</strong>), and invoice prefixes?
            </p>
            <p className="mt-2 text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200 text-[11px]">
              ✓ <strong>Persistent Storage:</strong> These settings are permanently stored in database &amp; local storage. They will immediately reflect across POS receipts, customer repair slips, and will never reset on browser reload.
            </p>
          </div>
        }
      />

      {/* Password-Protected Reset Dialog */}
      {isResetDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">
                Reset All Settings to Factory Defaults?
              </h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              All custom shop settings, phone number, address, and invoice sequences will be reset.
              Reset karne ke liye <strong>Admin Security Password</strong> daalein.
            </p>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Admin Security Password
              </label>
              <Input
                type="password"
                value={resetPasswordInput}
                onChange={(e) => {
                  setResetPasswordInput(e.target.value);
                  setResetPasswordError(null);
                }}
                placeholder="Enter Admin Password (default: 1234)"
                autoFocus
              />
              {resetPasswordError && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{resetPasswordError}</p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsResetDialogOpen(false);
                  setResetPasswordInput("");
                  setResetPasswordError(null);
                }}
              >
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleConfirmReset}>
                Reset to Defaults
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Security Password Setting Card (Visible in General Tab) */}
      {activeTab === "general" && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Admin Security Password (Reset &amp; Backup Protection)
              </h3>
              <p className="text-xs text-gray-500">
                Yeh password Settings Reset aur Backup &amp; Export ko lock karne ke liye use hota hai (Default: 1234).
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdateAdminPassword} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Current Password</label>
              <Input
                type="password"
                value={currentAdminPwd}
                onChange={(e) => setCurrentAdminPwd(e.target.value)}
                placeholder="Current password"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">New Password</label>
              <Input
                type="password"
                value={newAdminPwd}
                onChange={(e) => setNewAdminPwd(e.target.value)}
                placeholder="Min 4 characters"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Confirm New Password</label>
              <Input
                type="password"
                value={confirmAdminPwd}
                onChange={(e) => setConfirmAdminPwd(e.target.value)}
                placeholder="Confirm password"
              />
            </div>
            <Button type="submit" variant="primary" size="sm">
              Update Password
            </Button>
          </form>

          {adminPwdFeedback && (
            <p
              className={`mt-2.5 text-xs font-medium ${
                adminPwdFeedback.type === "success" ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {adminPwdFeedback.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
