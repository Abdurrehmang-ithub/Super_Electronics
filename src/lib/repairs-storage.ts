import { DetailedRepairJob, CustomerProfile, RepairPart } from "@/types";

const LOCAL_STORAGE_REPAIRS_KEY = "super_electronic_repairs_v1";
const LOCAL_STORAGE_CUSTOMERS_KEY = "super_electronic_customers_v1";

// Initial realistic Pakistani electronics customers
export const INITIAL_DEMO_CUSTOMERS: CustomerProfile[] = [
  {
    id: "cust-demo-1",
    name: "Muhammad Bilal",
    phone: "0300-1234567",
    address: "Gulberg III, Lahore",
    total_jobs: 2,
    total_spent: 12500,
    last_visited: new Date(Date.now() - 86400000 * 2).toISOString(),
    notes: "Regular customer for solar inverters and UPS maintenance",
  },
  {
    id: "cust-demo-2",
    name: "Tariq Mahmood",
    phone: "0321-7654321",
    address: "Model Town, Link Road, Lahore",
    total_jobs: 1,
    total_spent: 4500,
    last_visited: new Date(Date.now() - 86400000 * 5).toISOString(),
    notes: "Shop owner - needs urgent delivery on battery chargers",
  },
  {
    id: "cust-demo-3",
    name: "Haji Asif Electronics",
    phone: "0333-5551234",
    address: "Hall Road Electronics Market, Shop #45",
    total_jobs: 3,
    total_spent: 28000,
    last_visited: new Date(Date.now() - 86400000 * 8).toISOString(),
    notes: "Wholesale repairs partner",
  },
  {
    id: "cust-demo-4",
    name: "Kamran Khan",
    phone: "0312-9876543",
    address: "DHA Phase 5, Lahore",
    total_jobs: 1,
    total_spent: 6000,
    last_visited: new Date(Date.now() - 86400000 * 12).toISOString(),
    notes: "Solar system owner",
  },
];

// Initial realistic repair jobs for Super Electronic
export const INITIAL_DEMO_REPAIRS: DetailedRepairJob[] = [
  {
    id: "rep-demo-1001",
    ticket_number: "SE-REP-1001",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    customer_id: "cust-demo-1",
    customer_name: "Muhammad Bilal",
    customer_phone: "0300-1234567",
    customer_address: "Gulberg III, Lahore",
    device_type: "Solar Inverter",
    brand_model: "Inverex Yukon 3.2kW (VM-II)",
    serial_number: "INV-2023-8849",
    reported_fault: "Fault 09 (Bus Soft Start Fail) - Tripping under 1.5kW load and red warning light flashing",
    physical_condition: "Minor scratches on top casing, cooling fan clogged with dust",
    accessories_included: "Wall bracket and DC terminal screws attached",
    technician_notes: "Replaced 4x high-voltage MOSFETs (IRFP460) on DC-DC booster stage, cleaned dust filters, calibrated output",
    assigned_technician: "Ustad Rashid (Senior Tech)",
    priority: "Urgent",
    estimated_delivery_date: new Date(Date.now() + 86400000 * 1).toISOString(),
    labor_charges: 3500,
    parts_used: [
      {
        id: "part-1",
        name: "IRFP460 Power MOSFET (Original IR)",
        quantity: 4,
        unit_price: 1200,
        subtotal: 4800,
      },
      {
        id: "part-2",
        name: "470uF 450V High Frequency Filter Capacitor",
        quantity: 2,
        unit_price: 600,
        subtotal: 1200,
      },
    ],
    parts_total: 6000,
    subtotal: 9500,
    discount_amount: 500,
    total_bill: 9000,
    advance_paid: 3000,
    balance_due: 6000,
    paid_amount: 3000,
    payment_method: "Cash",
    warranty_days: 15,
    status: "Ready for Pickup",
  },
  {
    id: "rep-demo-1002",
    ticket_number: "SE-REP-1002",
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    customer_id: "cust-demo-2",
    customer_name: "Tariq Mahmood",
    customer_phone: "0321-7654321",
    customer_address: "Model Town, Link Road, Lahore",
    device_type: "UPS",
    brand_model: "Homage Octane 1000VA (HEX-1004)",
    serial_number: "HM-OCT-7721",
    reported_fault: "Not switching to battery backup during loadshedding, gives continuous overload beep",
    physical_condition: "Good condition, battery cable terminals clean",
    accessories_included: "Original AC input power lead",
    technician_notes: "Testing 12V relay circuit and driver transistors on main logic motherboard",
    assigned_technician: "Dave (Electronics Tech)",
    priority: "Normal",
    estimated_delivery_date: new Date(Date.now() + 86400000 * 2).toISOString(),
    labor_charges: 2000,
    parts_used: [
      {
        id: "part-3",
        name: "Songle 12V 30A Inverter Changeover Relay",
        quantity: 2,
        unit_price: 450,
        subtotal: 900,
      },
    ],
    parts_total: 900,
    subtotal: 2900,
    discount_amount: 0,
    total_bill: 2900,
    advance_paid: 1000,
    balance_due: 1900,
    paid_amount: 1000,
    payment_method: "JazzCash",
    warranty_days: 7,
    status: "In Progress",
  },
  {
    id: "rep-demo-1003",
    ticket_number: "SE-REP-1003",
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    delivered_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    customer_id: "cust-demo-3",
    customer_name: "Haji Asif Electronics",
    customer_phone: "0333-5551234",
    customer_address: "Hall Road Electronics Market, Shop #45",
    device_type: "Solar Charge Controller",
    brand_model: "Fronus 60A MPPT Solar Charge Controller",
    serial_number: "FR-MPPT-60A-110",
    reported_fault: "No PV input sensing, screen blank even when 80V DC connected",
    physical_condition: "Dusty casing",
    accessories_included: "None (bare unit)",
    technician_notes: "Replaced blown SMD zener diode and optocoupler, tested on 500W solar panel array",
    assigned_technician: "Ustad Rashid (Senior Tech)",
    priority: "High Priority",
    labor_charges: 2500,
    parts_used: [
      {
        id: "part-4",
        name: "PC817 Optocoupler & SMD Zener Protection Kit",
        quantity: 1,
        unit_price: 800,
        subtotal: 800,
      },
    ],
    parts_total: 800,
    subtotal: 3300,
    discount_amount: 300,
    total_bill: 3000,
    advance_paid: 1000,
    balance_due: 0,
    paid_amount: 3000,
    payment_method: "Cash",
    warranty_days: 30,
    status: "Delivered",
  },
];

/**
 * Retrieve all stored customers
 */
export function getStoredCustomers(): CustomerProfile[] {
  if (typeof window === "undefined") return INITIAL_DEMO_CUSTOMERS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_CUSTOMERS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_CUSTOMERS_KEY, JSON.stringify(INITIAL_DEMO_CUSTOMERS));
      return INITIAL_DEMO_CUSTOMERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DEMO_CUSTOMERS;
  } catch {
    return INITIAL_DEMO_CUSTOMERS;
  }
}

/**
 * Save or update customer record.
 * Matches by phone number (or name).
 */
export function saveOrUpdateCustomer(custData: {
  name: string;
  phone: string;
  address?: string;
  amountSpentToAdd?: number;
}): CustomerProfile {
  const current = getStoredCustomers();
  const cleanPhone = custData.phone.trim();
  const cleanName = custData.name.trim();

  const existingIndex = current.findIndex(
    (c) =>
      (cleanPhone && c.phone.replace(/[^0-9]/g, "") === cleanPhone.replace(/[^0-9]/g, "")) ||
      c.name.toLowerCase() === cleanName.toLowerCase()
  );

  let updatedCustomer: CustomerProfile;

  if (existingIndex !== -1) {
    const existing = current[existingIndex];
    updatedCustomer = {
      ...existing,
      name: cleanName || existing.name,
      phone: cleanPhone || existing.phone,
      address: custData.address?.trim() || existing.address,
      total_jobs: existing.total_jobs + 1,
      total_spent: existing.total_spent + (custData.amountSpentToAdd || 0),
      last_visited: new Date().toISOString(),
    };
    current[existingIndex] = updatedCustomer;
  } else {
    updatedCustomer = {
      id: `cust-${Date.now()}`,
      name: cleanName,
      phone: cleanPhone,
      address: custData.address?.trim() || "",
      total_jobs: 1,
      total_spent: custData.amountSpentToAdd || 0,
      last_visited: new Date().toISOString(),
    };
    current.unshift(updatedCustomer);
  }

  try {
    localStorage.setItem(LOCAL_STORAGE_CUSTOMERS_KEY, JSON.stringify(current));
  } catch (e) {
    console.error("Failed to save customer:", e);
  }

  return updatedCustomer;
}

/**
 * Search previous customers by typing name or phone
 */
export function searchStoredCustomers(query: string): CustomerProfile[] {
  if (!query || query.trim().length < 2) return [];
  const q = query.toLowerCase().trim();
  const cleanNum = query.replace(/[^0-9]/g, "");

  const all = getStoredCustomers();
  return all.filter((c) => {
    const nameMatch = c.name.toLowerCase().includes(q);
    const phoneMatch = cleanNum.length >= 3 && c.phone.replace(/[^0-9]/g, "").includes(cleanNum);
    return nameMatch || phoneMatch;
  });
}

/**
 * Retrieve all repair jobs
 */
export function getStoredRepairJobs(): DetailedRepairJob[] {
  if (typeof window === "undefined") return INITIAL_DEMO_REPAIRS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_REPAIRS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_REPAIRS_KEY, JSON.stringify(INITIAL_DEMO_REPAIRS));
      return INITIAL_DEMO_REPAIRS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DEMO_REPAIRS;
  } catch {
    return INITIAL_DEMO_REPAIRS;
  }
}

/**
 * Save new or update existing repair job
 */
export function saveStoredRepairJob(
  job: Omit<DetailedRepairJob, "id" | "ticket_number" | "created_at"> & {
    id?: string;
    ticket_number?: string;
    created_at?: string;
  }
): { success: boolean; job: DetailedRepairJob; error?: string } {
  try {
    const currentJobs = getStoredRepairJobs();
    const nowIso = new Date().toISOString();

    let ticketNum = job.ticket_number;
    if (!ticketNum) {
      const nextSeq = 1000 + currentJobs.length + 1;
      ticketNum = `SE-REP-${nextSeq}`;
    }

    const finalizedJob: DetailedRepairJob = {
      ...job,
      id: job.id || `rep-${Date.now()}`,
      ticket_number: ticketNum,
      created_at: job.created_at || nowIso,
      updated_at: nowIso,
      status: job.status || "Received",
    };

    // Update or Insert in list
    const existingIdx = currentJobs.findIndex((j) => j.id === finalizedJob.id);
    let updatedList: DetailedRepairJob[];
    if (existingIdx !== -1) {
      currentJobs[existingIdx] = finalizedJob;
      updatedList = currentJobs;
    } else {
      updatedList = [finalizedJob, ...currentJobs];
    }

    localStorage.setItem(LOCAL_STORAGE_REPAIRS_KEY, JSON.stringify(updatedList));

    // Also auto-save customer record so next time they visit, everything is saved!
    saveOrUpdateCustomer({
      name: finalizedJob.customer_name,
      phone: finalizedJob.customer_phone,
      address: finalizedJob.customer_address,
      amountSpentToAdd: finalizedJob.status === "Delivered" ? finalizedJob.total_bill : finalizedJob.advance_paid,
    });

    // Notify listeners
    try {
      window.dispatchEvent(new CustomEvent("super_electronic_repairs_changed", { detail: { job: finalizedJob } }));
    } catch {
      // non-browser safe
    }

    return { success: true, job: finalizedJob };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to save repair job";
    return { success: false, job: job as DetailedRepairJob, error: msg };
  }
}

/**
 * Delete a repair job
 */
export function deleteStoredRepairJob(id: string): boolean {
  try {
    const current = getStoredRepairJobs();
    const filtered = current.filter((j) => j.id !== id);
    localStorage.setItem(LOCAL_STORAGE_REPAIRS_KEY, JSON.stringify(filtered));
    return true;
  } catch {
    return false;
  }
}
