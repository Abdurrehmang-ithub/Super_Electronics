export interface Product {
  id: string;
  sku: string;
  barcode?: string | null;
  name: string;
  description?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  supplier_id?: string | null;
  cost_price: number;
  sale_price: number;
  stock_quantity: number;
  min_stock_threshold: number;
  unit: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;

  // Legacy compatibility fields if needed
  price?: number;
  stock?: number;
  category?: string;
  image?: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface StockMovement {
  id: string;
  product_id: string;
  product_name?: string;
  product_sku?: string;
  movement_type: "in" | "out" | "adjustment";
  quantity: number;
  reason: string;
  reference_number?: string | null;
  previous_stock: number;
  new_stock: number;
  created_at: string;
  created_by?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

export type PaymentMethod =
  | "Cash"
  | "Bank Transfer"
  | "JazzCash"
  | "Easypaisa"
  | "Credit / Udhaar"
  | "Card";

export interface SaleInvoiceItem {
  id?: string;
  product_id: string;
  product_name: string;
  sku: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  unit?: string;
}

export interface SaleInvoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  customer_name: string;
  customer_phone?: string;
  customer_type: "walk_in" | "registered";
  items: SaleInvoiceItem[];
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  change_amount: number;
  payment_method: PaymentMethod;
  notes?: string;
  status: "completed" | "partial" | "pending";
  created_by?: string;
}

export interface SaleTransaction {
  id: string;
  timestamp: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: "cash" | "card" | "transfer";
  cashierName: string;
}

export interface RecentTransaction {
  id: string;
  receiptNumber: string;
  customerName: string;
  itemsSummary: string;
  itemsCount: number;
  totalAmount: number;
  paymentMethod: "Cash" | "Credit Card" | "Bank Transfer";
  time: string;
  status: "Completed" | "Pending Invoice" | "Refunded";
}

export interface RepairPart {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export type RepairStatus =
  | "Received"
  | "Diagnosing"
  | "In Progress"
  | "Ready for Pickup"
  | "Delivered"
  | "Cancelled / Returned";

export interface DetailedRepairJob {
  id: string;
  ticket_number: string;
  created_at: string;
  updated_at?: string;
  delivered_at?: string;

  // Customer details
  customer_id?: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;

  // Device & Fault details
  device_type: string;
  brand_model: string;
  serial_number?: string;
  reported_fault: string;
  physical_condition?: string;
  accessories_included?: string;
  technician_notes?: string;
  assigned_technician: string;
  priority: "Normal" | "Urgent" | "High Priority";
  estimated_delivery_date?: string;

  // Billing & Charges
  labor_charges: number;
  parts_used: RepairPart[];
  parts_total: number;
  subtotal: number;
  discount_amount: number;
  total_bill: number;
  advance_paid: number;
  balance_due: number;
  paid_amount: number;
  payment_method?: string;
  warranty_days: number;

  // Status
  status: RepairStatus;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  address?: string;
  total_jobs: number;
  total_spent: number;
  last_visited: string;
  notes?: string;
}

export interface RepairJob {
  id: string;
  ticketNumber: string;
  customerName: string;
  device: string;
  issue: string;
  estimatedCost: number;
  status: "Diagnosing" | "In Progress" | "Ready for Pickup" | "Delivered";
  assignedTechnician: string;
}

export interface ExpenseRecord {
  id: string;
  category: string;
  description: string;
  amount: number;
  recordedBy: string;
  time: string;
}

export const SHOP_CATEGORIES = [
  "UPS",
  "Solar Inverter",
  "Battery",
  "Spare Parts",
  "Solar Accessories",
  "Other Electronics",
] as const;

export type Category = (typeof SHOP_CATEGORIES)[number];
