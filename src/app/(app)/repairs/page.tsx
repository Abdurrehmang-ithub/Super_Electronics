"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Wrench,
  Plus,
  Search,
  Filter,
  Printer,
  Edit,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  User,
  Phone,
  Cpu,
  History,
  DollarSign,
  Shield,
  Layers,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { DetailedRepairJob, RepairStatus, CustomerProfile } from "@/types";
import {
  getStoredRepairJobs,
  getStoredCustomers,
  deleteStoredRepairJob,
} from "@/lib/repairs-storage";
import { RepairJobModal } from "@/components/repairs/RepairJobModal";
import { RepairReceiptModal } from "@/components/repairs/RepairReceiptModal";

export default function RepairsPage() {
  const [jobs, setJobs] = useState<DetailedRepairJob[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [selectedDeviceType, setSelectedDeviceType] = useState<string>("All");

  // Modals
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<DetailedRepairJob | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [activeJobForReceipt, setActiveJobForReceipt] = useState<DetailedRepairJob | null>(null);
  const [receiptDefaultMode, setReceiptDefaultMode] = useState<"intake_ticket" | "final_bill">("final_bill");

  // Customer History Drawer / Filter
  const [selectedCustomerFilter, setSelectedCustomerFilter] = useState<string | null>(null);

  // Load initial data
  const loadData = () => {
    try {
      setLoading(true);
      const repairList = getStoredRepairJobs();
      setJobs(repairList);

      const customerList = getStoredCustomers();
      setCustomers(customerList);
    } catch (e) {
      console.error("Error loading repairs:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleDataChange = () => {
      loadData();
    };

    window.addEventListener("super_electronic_repairs_changed", handleDataChange);
    return () => {
      window.removeEventListener("super_electronic_repairs_changed", handleDataChange);
    };
  }, []);

  // Filtered Jobs
  const filteredJobs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return jobs.filter((job) => {
      // Status filter
      let matchesStatus = true;
      if (selectedStatus === "Active") {
        matchesStatus =
          job.status === "Received" ||
          job.status === "Diagnosing" ||
          job.status === "In Progress";
      } else if (selectedStatus !== "All") {
        matchesStatus = job.status === selectedStatus;
      }

      // Device type filter
      const matchesDevice =
        selectedDeviceType === "All" ||
        job.device_type.toLowerCase() === selectedDeviceType.toLowerCase();

      // Customer filter
      const matchesCustomer =
        !selectedCustomerFilter ||
        job.customer_phone === selectedCustomerFilter ||
        job.customer_name.toLowerCase() === selectedCustomerFilter.toLowerCase();

      // Query search
      const matchesSearch =
        !q ||
        job.ticket_number.toLowerCase().includes(q) ||
        job.customer_name.toLowerCase().includes(q) ||
        job.customer_phone.includes(q) ||
        job.brand_model.toLowerCase().includes(q) ||
        job.reported_fault.toLowerCase().includes(q) ||
        (job.serial_number && job.serial_number.toLowerCase().includes(q));

      return matchesStatus && matchesDevice && matchesCustomer && matchesSearch;
    });
  }, [jobs, searchQuery, selectedStatus, selectedDeviceType, selectedCustomerFilter]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const active = jobs.filter(
      (j) => j.status === "Received" || j.status === "Diagnosing" || j.status === "In Progress"
    ).length;
    const ready = jobs.filter((j) => j.status === "Ready for Pickup").length;
    const delivered = jobs.filter((j) => j.status === "Delivered").length;
    const totalRevenue = jobs.reduce((sum, j) => sum + j.total_bill, 0);

    return { active, ready, delivered, totalRevenue };
  }, [jobs]);

  // Handlers
  const handleOpenNewIntake = () => {
    setEditingJob(null);
    setIsJobModalOpen(true);
  };

  const handleEditJob = (job: DetailedRepairJob) => {
    setEditingJob(job);
    setIsJobModalOpen(true);
  };

  const handlePrintSlip = (job: DetailedRepairJob, mode: "intake_ticket" | "final_bill") => {
    setActiveJobForReceipt(job);
    setReceiptDefaultMode(mode);
    setIsReceiptModalOpen(true);
  };

  const handleDeleteJob = (id: string) => {
    if (confirm("Kya aap waqayi is repair record ko delete karna chahte hain?")) {
      deleteStoredRepairJob(id);
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <Wrench className="w-6 h-6 text-blue-600" />
              Repairing & Service Management
            </h1>
            <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
              Service Center Live
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Customer intake descriptions • Automatic previous customer history lookup • Instant repair bill generator
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenNewIntake}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors shadow-md shadow-blue-500/20 active:scale-98"
          >
            <Plus className="w-4 h-4" />
            New Repair Intake & Bill
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Under Repair */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
            <span>In Diagnostics / Working</span>
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          </div>
          <p className="text-2xl font-black text-amber-700 mt-1 font-sans">{metrics.active}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">Units currently on workbench</p>
        </div>

        {/* Ready for Pickup */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
            <span>Ready For Pickup</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1 font-sans">{metrics.ready}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">Repaired & tested OK</p>
        </div>

        {/* Delivered & Settled */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
            <span>Delivered & Settled</span>
            <Shield className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-black text-slate-800 mt-1 font-sans">{metrics.delivered}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">Handed over to customer</p>
        </div>

        {/* Total Service Revenue */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase">
            <span>Repair Billing Volume</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-blue-600 mt-1 font-sans">
            Rs. {metrics.totalRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">Labor + Replaced Parts</p>
        </div>
      </div>

      {/* Returning Customer Filter Badge (If Active) */}
      {selectedCustomerFilter && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center justify-between text-xs text-blue-900">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            <span>
              Showing previous repair history for: <strong>{selectedCustomerFilter}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedCustomerFilter(null)}
            className="text-blue-700 hover:text-blue-900 font-bold underline text-xs"
          >
            Clear Filter (Show All)
          </button>
        </div>
      )}

      {/* Search & Status Filters Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search Ticket # (e.g. SE-REP-1001), Customer Name, Mobile, Model (Inverex, Homage)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-gray-300 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
            />
          </div>

          {/* Device Type Select */}
          <div className="w-full sm:w-48">
            <select
              value={selectedDeviceType}
              onChange={(e) => setSelectedDeviceType(e.target.value)}
              className="w-full bg-slate-50 border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="All">All Device Types</option>
              <option value="Solar Inverter">Solar Inverter</option>
              <option value="UPS">UPS</option>
              <option value="Battery Charger">Battery Charger</option>
              <option value="Solar Charge Controller">Charge Controller</option>
              <option value="Stabilizer">Stabilizer</option>
            </select>
          </div>
        </div>

        {/* Status Navigation Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar text-xs">
          {[
            { label: "All Records", value: "All" },
            { label: "Active Jobs", value: "Active" },
            { label: "Received", value: "Received" },
            { label: "Diagnosing", value: "Diagnosing" },
            { label: "In Progress", value: "In Progress" },
            { label: "Ready for Pickup", value: "Ready for Pickup" },
            { label: "Delivered", value: "Delivered" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setSelectedStatus(tab.value)}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                selectedStatus === tab.value
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Repair Jobs Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-24 text-center text-gray-400">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-semibold text-gray-600">Loading repair records...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="py-24 text-center text-gray-400">
            <Layers className="w-12 h-12 mx-auto text-gray-300 mb-2" />
            <h3 className="text-sm font-bold text-gray-700">Koi repair record nahi mila</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Naya repair job enter karne ke liye upar &quot;New Repair Intake &amp; Bill&quot; button dabayein.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-200 text-gray-500 uppercase text-[10px] tracking-wider font-semibold">
                  <th className="py-3 px-4">Ticket & Date</th>
                  <th className="py-3 px-4">Customer Details</th>
                  <th className="py-3 px-4">Device & Reported Fault</th>
                  <th className="py-3 px-4">Tech & Priority</th>
                  <th className="py-3 px-4 text-right">Bill & Balance</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredJobs.map((job) => {
                  const isReady = job.status === "Ready for Pickup";
                  const isDelivered = job.status === "Delivered";

                  return (
                    <tr
                      key={job.id}
                      className="hover:bg-blue-50/20 transition-colors group align-top"
                    >
                      {/* Ticket & Date */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono font-bold text-blue-700 text-xs">
                          {job.ticket_number}
                        </div>
                        <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {new Date(job.created_at).toLocaleDateString("en-PK", {
                            day: "numeric",
                            month: "short",
                          })}
                        </div>
                      </td>

                      {/* Customer Info */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-gray-900 flex items-center gap-1.5">
                          {job.customer_name}
                          <button
                            type="button"
                            title="Filter by this customer's previous records"
                            onClick={() => setSelectedCustomerFilter(job.customer_phone)}
                            className="text-blue-500 hover:text-blue-700 inline-block"
                          >
                            <History className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                          {job.customer_phone}
                        </div>
                        {job.customer_address && (
                          <div className="text-[10px] text-gray-400 truncate max-w-[150px]">
                            {job.customer_address}
                          </div>
                        )}
                      </td>

                      {/* Device & Fault */}
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-bold text-gray-900 flex items-center gap-1.5">
                          <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-normal">
                            {job.device_type}
                          </span>
                          <span className="truncate">{job.brand_model}</span>
                        </div>
                        <div className="text-[11px] text-amber-800 line-clamp-2 mt-1 italic bg-amber-50/50 p-1 rounded border border-amber-100/60">
                          {job.reported_fault}
                        </div>
                        {job.parts_used.length > 0 && (
                          <div className="text-[10px] text-gray-400 mt-1">
                            Parts: {job.parts_used.map((p) => p.name).join(", ")}
                          </div>
                        )}
                      </td>

                      {/* Tech & Priority */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-medium text-gray-700">{job.assigned_technician}</div>
                        <div className="mt-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              job.priority === "Urgent"
                                ? "bg-rose-100 text-rose-700"
                                : job.priority === "High Priority"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {job.priority}
                          </span>
                        </div>
                      </td>

                      {/* Bill & Balance */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="font-bold text-gray-900 font-sans text-xs">
                          Rs. {job.total_bill.toLocaleString()}
                        </div>
                        {job.balance_due > 0 ? (
                          <div className="text-[11px] font-semibold text-rose-600 mt-0.5">
                            Bal: Rs. {job.balance_due.toLocaleString()}
                          </div>
                        ) : (
                          <div className="text-[10px] font-bold text-emerald-600 mt-0.5">
                            Fully Settled
                          </div>
                        )}
                        <div className="text-[10px] text-gray-400">
                          Adv: Rs. {job.advance_paid.toLocaleString()}
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            job.status === "Delivered"
                              ? "bg-slate-100 text-slate-800"
                              : job.status === "Ready for Pickup"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : job.status === "In Progress"
                              ? "bg-blue-100 text-blue-800"
                              : job.status === "Diagnosing"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Print Bill Button */}
                          <button
                            type="button"
                            onClick={() => handlePrintSlip(job, isDelivered || isReady ? "final_bill" : "intake_ticket")}
                            title="Print Bill / Intake Ticket"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-blue-600 hover:text-white text-gray-700 transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Bill</span>
                          </button>

                          {/* Edit / Update Button */}
                          <button
                            type="button"
                            onClick={() => handleEditJob(job)}
                            title="Edit or Update Status / Add Parts"
                            className="p-1 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" />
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
      </div>

      {/* Repair Intake & Billing Modal */}
      <RepairJobModal
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
        jobToEdit={editingJob}
        onJobSaved={(savedJob) => {
          loadData();
          // Prompt user to immediately print the generated bill/slip!
          handlePrintSlip(savedJob, savedJob.status === "Delivered" ? "final_bill" : "intake_ticket");
        }}
      />

      {/* Printable Receipt & Intake Ticket Modal */}
      <RepairReceiptModal
        isOpen={isReceiptModalOpen}
        job={activeJobForReceipt}
        defaultMode={receiptDefaultMode}
        onClose={() => setIsReceiptModalOpen(false)}
      />
    </div>
  );
}
