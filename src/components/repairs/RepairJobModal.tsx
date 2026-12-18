"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Wrench,
  User,
  Phone,
  MapPin,
  Cpu,
  Plus,
  Trash2,
  DollarSign,
  Shield,
  Clock,
  Sparkles,
  History,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  DetailedRepairJob,
  RepairPart,
  RepairStatus,
  CustomerProfile,
} from "@/types";
import {
  saveStoredRepairJob,
  searchStoredCustomers,
  getStoredCustomers,
} from "@/lib/repairs-storage";

interface RepairJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobToEdit?: DetailedRepairJob | null;
  onJobSaved: (job: DetailedRepairJob) => void;
}

const COMMON_DEVICE_TYPES = [
  "Solar Inverter",
  "UPS",
  "Battery Charger",
  "Solar Charge Controller",
  "Stabilizer",
  "SMPS Power Supply",
  "Solar DC Fan / Motor",
  "Audio Amplifier / Sound",
  "Other Electronics",
];

const COMMON_FAULTS = [
  "Fault 09 (Bus Soft Start Fail)",
  "No AC Output / Dead Unit",
  "Not Charging Battery (0A charge)",
  "Tripping Main DC/AC Breaker",
  "MOSFET Burnt / Smoke smell",
  "Cooling Fan Fault / Overheating",
  "Output Voltage Unstable / Fluctuation",
];

const TECHNICIANS = [
  "Ustad Rashid (Senior Tech)",
  "Master Aslam (Inverter Specialist)",
  "Engr. Umair (Solar Tech)",
  "Dave (Electronics Tech)",
];

export function RepairJobModal({
  isOpen,
  onClose,
  jobToEdit,
  onJobSaved,
}: RepairJobModalProps) {
  // Customer State
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerSuggestions, setCustomerSuggestions] = useState<CustomerProfile[]>([]);
  const [matchedCustomer, setMatchedCustomer] = useState<CustomerProfile | null>(null);

  // Device & Fault State
  const [deviceType, setDeviceType] = useState("Solar Inverter");
  const [brandModel, setBrandModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [reportedFault, setReportedFault] = useState("");
  const [physicalCondition, setPhysicalCondition] = useState("");
  const [accessoriesIncluded, setAccessoriesIncluded] = useState("");
  const [assignedTechnician, setAssignedTechnician] = useState(TECHNICIANS[0]);
  const [priority, setPriority] = useState<"Normal" | "Urgent" | "High Priority">("Normal");
  const [status, setStatus] = useState<RepairStatus>("Received");
  const [estimatedDeliveryDays, setEstimatedDeliveryDays] = useState(2);

  // Billing & Parts State
  const [laborCharges, setLaborCharges] = useState<number>(2000);
  const [partsUsed, setPartsUsed] = useState<RepairPart[]>([]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [advancePaid, setAdvancePaid] = useState<number>(0);
  const [warrantyDays, setWarrantyDays] = useState<number>(15);
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Populate when editing or opening
  useEffect(() => {
    if (jobToEdit) {
      setCustomerName(jobToEdit.customer_name);
      setCustomerPhone(jobToEdit.customer_phone);
      setCustomerAddress(jobToEdit.customer_address || "");
      setDeviceType(jobToEdit.device_type);
      setBrandModel(jobToEdit.brand_model);
      setSerialNumber(jobToEdit.serial_number || "");
      setReportedFault(jobToEdit.reported_fault);
      setPhysicalCondition(jobToEdit.physical_condition || "");
      setAccessoriesIncluded(jobToEdit.accessories_included || "");
      setAssignedTechnician(jobToEdit.assigned_technician);
      setPriority(jobToEdit.priority);
      setStatus(jobToEdit.status);
      setLaborCharges(jobToEdit.labor_charges);
      setPartsUsed(jobToEdit.parts_used || []);
      setDiscountAmount(jobToEdit.discount_amount);
      setAdvancePaid(jobToEdit.advance_paid);
      setWarrantyDays(jobToEdit.warranty_days);
      setPaymentMethod(jobToEdit.payment_method || "Cash");
      setMatchedCustomer(null);
    } else {
      // Reset to fresh intake
      setCustomerName("");
      setCustomerPhone("");
      setCustomerAddress("");
      setDeviceType("Solar Inverter");
      setBrandModel("");
      setSerialNumber("");
      setReportedFault("");
      setPhysicalCondition("Good condition");
      setAccessoriesIncluded("Bare unit");
      setAssignedTechnician(TECHNICIANS[0]);
      setPriority("Normal");
      setStatus("Received");
      setLaborCharges(2000);
      setPartsUsed([]);
      setDiscountAmount(0);
      setAdvancePaid(500);
      setWarrantyDays(15);
      setPaymentMethod("Cash");
      setMatchedCustomer(null);
    }
    setErrorMsg(null);
  }, [jobToEdit, isOpen]);

  if (!isOpen) return null;

  // Real-time lookup for returning customers as the user types phone or name
  const handlePhoneChange = (val: string) => {
    setCustomerPhone(val);
    if (val.trim().length >= 3) {
      const results = searchStoredCustomers(val);
      setCustomerSuggestions(results);
    } else {
      setCustomerSuggestions([]);
    }
  };

  const handleNameChange = (val: string) => {
    setCustomerName(val);
    if (val.trim().length >= 2 && !customerPhone) {
      const results = searchStoredCustomers(val);
      setCustomerSuggestions(results);
    } else {
      setCustomerSuggestions([]);
    }
  };

  const selectExistingCustomer = (cust: CustomerProfile) => {
    setCustomerName(cust.name);
    setCustomerPhone(cust.phone);
    setCustomerAddress(cust.address || "");
    setMatchedCustomer(cust);
    setCustomerSuggestions([]);
  };

  // Add a new spare part line
  const handleAddPart = () => {
    const newPart: RepairPart = {
      id: `part-${Date.now()}`,
      name: "",
      quantity: 1,
      unit_price: 500,
      subtotal: 500,
    };
    setPartsUsed([...partsUsed, newPart]);
  };

  const handleUpdatePart = (
    index: number,
    field: "name" | "quantity" | "unit_price",
    value: string | number
  ) => {
    const updated = [...partsUsed];
    const part = { ...updated[index] };

    if (field === "name") {
      part.name = String(value);
    } else if (field === "quantity") {
      part.quantity = Math.max(1, Number(value) || 1);
      part.subtotal = part.quantity * part.unit_price;
    } else if (field === "unit_price") {
      part.unit_price = Math.max(0, Number(value) || 0);
      part.subtotal = part.quantity * part.unit_price;
    }

    updated[index] = part;
    setPartsUsed(updated);
  };

  const handleRemovePart = (index: number) => {
    setPartsUsed(partsUsed.filter((_, idx) => idx !== index));
  };

  // Calculations
  const partsTotal = partsUsed.reduce((sum, p) => sum + p.subtotal, 0);
  const subtotal = laborCharges + partsTotal;
  const totalBill = Math.max(0, subtotal - discountAmount);
  const balanceDue = Math.max(0, totalBill - advancePaid);

  // Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim()) {
      setErrorMsg("Customer name likhna lazmi hai.");
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg("Customer phone number likhna lazmi hai.");
      return;
    }
    if (!brandModel.trim()) {
      setErrorMsg("Device model ya brand likhein (e.g. Inverex 3.2kW).");
      return;
    }
    if (!reportedFault.trim()) {
      setErrorMsg("Customer ka bataya hua fault likhein.");
      return;
    }

    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + estimatedDeliveryDays);

    const res = saveStoredRepairJob({
      id: jobToEdit?.id,
      ticket_number: jobToEdit?.ticket_number,
      created_at: jobToEdit?.created_at,
      customer_id: matchedCustomer?.id,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_address: customerAddress.trim() || undefined,
      device_type: deviceType,
      brand_model: brandModel.trim(),
      serial_number: serialNumber.trim() || undefined,
      reported_fault: reportedFault.trim(),
      physical_condition: physicalCondition.trim() || undefined,
      accessories_included: accessoriesIncluded.trim() || undefined,
      assigned_technician: assignedTechnician,
      priority,
      status,
      estimated_delivery_date: estimatedDate.toISOString(),
      labor_charges: laborCharges,
      parts_used: partsUsed.filter((p) => p.name.trim().length > 0),
      parts_total: partsTotal,
      subtotal,
      discount_amount: discountAmount,
      total_bill: totalBill,
      advance_paid: advancePaid,
      balance_due: balanceDue,
      paid_amount: status === "Delivered" ? totalBill : advancePaid,
      payment_method: paymentMethod,
      warranty_days: warrantyDays,
    });

    if (res.success && res.job) {
      onJobSaved(res.job);
      onClose();
    } else {
      setErrorMsg(res.error || "Job save karne mein masla pesh aya.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">
                {jobToEdit ? `Edit & Bill Repair (#${jobToEdit.ticket_number})` : "New Device Repair Intake & Bill"}
              </h3>
              <p className="text-xs text-slate-400">
                Customer history auto-lookup • Device fault description • Instant bill generator
              </p>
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

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 flex-1">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Customer Profile & Return Customer Lookup */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
                <User className="w-4 h-4 text-blue-600" />
                Customer Information & History
              </div>
              {matchedCustomer && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Returning Customer ({matchedCustomer.total_jobs} past repairs)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
              {/* Phone Input with Auto-Lookup */}
              <div className="relative">
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Mobile / Phone Number *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    required
                    placeholder="0300-1234567 (Type to search past records)"
                    value={customerPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-xs text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* Suggestions Dropdown */}
                {customerSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-blue-300 rounded-xl shadow-xl overflow-hidden divide-y divide-gray-100 max-h-48 overflow-y-auto">
                    <div className="px-3 py-1.5 bg-blue-50 text-[10px] font-bold text-blue-700 uppercase">
                      Matched Previous Customers:
                    </div>
                    {customerSuggestions.map((cust) => (
                      <div
                        key={cust.id}
                        onClick={() => selectExistingCustomer(cust)}
                        className="p-2.5 hover:bg-blue-50 cursor-pointer text-xs transition-colors flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-gray-900">{cust.name}</div>
                          <div className="text-[11px] text-gray-500 font-mono">{cust.phone}</div>
                        </div>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded border border-emerald-200">
                          {cust.total_jobs} past jobs • Rs. {cust.total_spent.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Name Input */}
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Customer Full Name *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tariq Mahmood"
                    value={customerName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-xs text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                Shop / City Address (Optional)
              </label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="e.g. Shop #45 Hall Road, Lahore"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Device Specification & Fault Description */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-800 uppercase tracking-wider">
              <Cpu className="w-4 h-4 text-blue-600" />
              Device Specification & Intake Fault
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Device Type *
                </label>
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {COMMON_DEVICE_TYPES.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Brand & Model *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inverex Yukon 3.2kW (VM-II) or Homage Octane 1000VA"
                  value={brandModel}
                  onChange={(e) => setBrandModel(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Serial Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. SN-2024-8849"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Physical Condition
                </label>
                <input
                  type="text"
                  placeholder="e.g. Casing scratched, dusty fan"
                  value={physicalCondition}
                  onChange={(e) => setPhysicalCondition(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Accessories Received
                </label>
                <input
                  type="text"
                  placeholder="e.g. Power lead, wall bracket"
                  value={accessoriesIncluded}
                  onChange={(e) => setAccessoriesIncluded(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Reported Fault & Quick Pills */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-700">
                  Reported Problem / Fault Description *
                </label>
                <span className="text-[10px] text-gray-400">Quick-fill common faults below</span>
              </div>
              <textarea
                required
                rows={2}
                placeholder="Describe what the customer reported (e.g. Fault 09 warning, continuous beep, tripping breaker)..."
                value={reportedFault}
                onChange={(e) => setReportedFault(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />

              {/* Quick Fault Pills */}
              <div className="flex flex-wrap gap-1.5 pt-1.5">
                {COMMON_FAULTS.map((fault) => (
                  <button
                    key={fault}
                    type="button"
                    onClick={() =>
                      setReportedFault((prev) => (prev ? `${prev}, ${fault}` : fault))
                    }
                    className="text-[10px] bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-gray-600 px-2 py-0.5 rounded-full border border-gray-200 transition-colors"
                  >
                    + {fault}
                  </button>
                ))}
              </div>
            </div>

            {/* Technician & Priority & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Assigned Technician
                </label>
                <select
                  value={assignedTechnician}
                  onChange={(e) => setAssignedTechnician(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {TECHNICIANS.map((tech) => (
                    <option key={tech} value={tech}>
                      {tech}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as "Normal" | "Urgent" | "High Priority")}
                  className="w-full bg-slate-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Normal">Normal</option>
                  <option value="Urgent">Urgent (Express)</option>
                  <option value="High Priority">High Priority</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Job Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as RepairStatus)}
                  className="w-full bg-slate-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Received">Received (Intake)</option>
                  <option value="Diagnosing">Diagnosing</option>
                  <option value="In Progress">In Progress (Soldering)</option>
                  <option value="Ready for Pickup">Ready for Pickup</option>
                  <option value="Delivered">Delivered & Settled</option>
                  <option value="Cancelled / Returned">Cancelled / Returned</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Billing & Spare Parts Generator ("Bill bi udr hi generate ho") */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                Repair Billing & Parts Replaced
              </div>
              <button
                type="button"
                onClick={handleAddPart}
                className="inline-flex items-center gap-1 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-lg border border-gray-300 shadow-2xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                Add Replaced Part
              </button>
            </div>

            {/* Parts Table */}
            {partsUsed.length > 0 && (
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-gray-500 uppercase px-1">
                  <div className="col-span-6">Part Description / Component</div>
                  <div className="col-span-2 text-center">Qty</div>
                  <div className="col-span-2 text-right">Rate (Rs)</div>
                  <div className="col-span-2 text-right">Subtotal</div>
                </div>
                {partsUsed.map((part, idx) => (
                  <div
                    key={part.id}
                    className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-lg border border-gray-200"
                  >
                    <div className="col-span-6">
                      <input
                        type="text"
                        placeholder="e.g. IRFP460 MOSFET or 12V Relay"
                        value={part.name}
                        onChange={(e) => handleUpdatePart(idx, "name", e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded px-2 py-1 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min="1"
                        value={part.quantity}
                        onChange={(e) => handleUpdatePart(idx, "quantity", e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded px-1.5 py-1 text-xs text-center font-bold focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min="0"
                        value={part.unit_price}
                        onChange={(e) => handleUpdatePart(idx, "unit_price", e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded px-1.5 py-1 text-xs text-right font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                    <div className="col-span-2 flex items-center justify-end gap-1">
                      <span className="text-xs font-bold font-mono text-gray-900">
                        {part.subtotal.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePart(idx)}
                        className="text-gray-400 hover:text-red-500 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Financial Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200 text-xs">
              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Labor / Service Fee (Rs.)
                </label>
                <input
                  type="number"
                  min="0"
                  value={laborCharges}
                  onChange={(e) => setLaborCharges(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Discount (Rs.)
                </label>
                <input
                  type="number"
                  min="0"
                  value={discountAmount === 0 ? "" : discountAmount}
                  placeholder="0"
                  onChange={(e) => setDiscountAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs font-medium text-emerald-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Advance Deposit Paid (Rs.)
                </label>
                <input
                  type="number"
                  min="0"
                  value={advancePaid === 0 ? "" : advancePaid}
                  placeholder="0"
                  onChange={(e) => setAdvancePaid(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs font-bold text-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="font-semibold text-gray-700 block mb-1">
                  Warranty (Days)
                </label>
                <select
                  value={warrantyDays}
                  onChange={(e) => setWarrantyDays(Number(e.target.value))}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-1.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-600"
                >
                  <option value={0}>No Warranty</option>
                  <option value={7}>7 Days Warranty</option>
                  <option value={15}>15 Days Warranty</option>
                  <option value={30}>30 Days (1 Month)</option>
                  <option value={60}>60 Days (2 Months)</option>
                </select>
              </div>
            </div>

            {/* Bill Calculation Summary Banner */}
            <div className="bg-white p-3 rounded-xl border border-gray-300 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-0.5 text-xs">
                <span className="text-gray-500">Breakdown:</span>
                <div className="font-medium text-gray-700">
                  Labor Rs. {laborCharges.toLocaleString()} + Parts Rs. {partsTotal.toLocaleString()}{" "}
                  {discountAmount > 0 && `- Discount Rs. ${discountAmount.toLocaleString()}`}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <span className="text-[11px] text-gray-500 block">Total Repair Bill:</span>
                  <span className="text-lg font-black text-slate-900 font-sans">
                    Rs. {totalBill.toLocaleString()}
                  </span>
                </div>
                <div className="text-right border-l pl-4 border-gray-200">
                  <span className="text-[11px] text-amber-700 font-semibold block">
                    Balance Payable:
                  </span>
                  <span className="text-lg font-black text-blue-700 font-sans">
                    Rs. {balanceDue.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-colors shadow-md"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Repair Job & Generate Bill
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
