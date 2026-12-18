import { Product, ProductCategory, StockMovement, SHOP_CATEGORIES, SaleInvoice } from "@/types";

const LOCAL_STORAGE_KEY = "super_electronic_products_v1";
const LOCAL_STORAGE_MOVEMENTS_KEY = "super_electronic_stock_movements_v1";
const LOCAL_STORAGE_INVOICES_KEY = "super_electronic_invoices_v1";

export const INITIAL_DEMO_INVOICES: SaleInvoice[] = [
  {
    id: "inv-demo-1001",
    invoice_number: "SE-INV-1001",
    invoice_date: new Date(Date.now() - 86400000 * 2).toISOString(),
    customer_name: "Muhammad Bilal",
    customer_phone: "0300-1234567",
    customer_type: "registered",
    items: [
      {
        product_id: "prod-demo-1",
        product_name: "Inverex Yukon 3.2kW Solar Inverter (VM-II)",
        sku: "SE-INV-3200",
        unit_price: 165000,
        quantity: 1,
        subtotal: 165000,
        unit: "pcs",
      },
    ],
    subtotal: 165000,
    discount_amount: 2000,
    tax_amount: 0,
    total_amount: 163000,
    paid_amount: 163000,
    change_amount: 0,
    payment_method: "Cash",
    notes: "Counter sale with 1 year official inverter warranty card handed over",
    status: "completed",
    created_by: "Cashier",
  },
  {
    id: "inv-demo-1002",
    invoice_number: "SE-INV-1002",
    invoice_date: new Date(Date.now() - 86400000 * 1).toISOString(),
    customer_name: "Tariq Mahmood",
    customer_phone: "0321-7654321",
    customer_type: "registered",
    items: [
      {
        product_id: "prod-demo-2",
        product_name: "Phoenix TX-1800 Deep Cycle Tubular Battery",
        sku: "SE-BAT-1800",
        unit_price: 49500,
        quantity: 2,
        subtotal: 99000,
        unit: "pcs",
      },
    ],
    subtotal: 99000,
    discount_amount: 0,
    tax_amount: 0,
    total_amount: 99000,
    paid_amount: 99000,
    change_amount: 0,
    payment_method: "Bank Transfer",
    notes: "Meezan Bank online transfer confirmed",
    status: "completed",
    created_by: "Cashier",
  },
  {
    id: "inv-demo-1003",
    invoice_number: "SE-INV-1003",
    invoice_date: new Date(Date.now() - 3600000 * 5).toISOString(),
    customer_name: "Walk-in Customer",
    customer_phone: "",
    customer_type: "walk_in",
    items: [
      {
        product_id: "prod-demo-4",
        product_name: "Solar DC Cable 4mm Single Core (90m Coil)",
        sku: "SE-ACC-4090",
        unit_price: 18500,
        quantity: 1,
        subtotal: 18500,
        unit: "box",
      },
    ],
    subtotal: 18500,
    discount_amount: 500,
    tax_amount: 0,
    total_amount: 18000,
    paid_amount: 20000,
    change_amount: 2000,
    payment_method: "Cash",
    notes: "Counter cash sale",
    status: "completed",
    created_by: "Cashier",
  },
];

export const INITIAL_DEMO_PRODUCTS: Product[] = [
  {
    id: "prod-demo-1",
    name: "Inverex Yukon 3.2kW Solar Inverter (VM-II)",
    sku: "SE-INV-3200",
    barcode: "8901234001",
    category_name: "Solar Inverter",
    cost_price: 145000,
    sale_price: 165000,
    stock_quantity: 8,
    min_stock_threshold: 3,
    unit: "pcs",
    description: "Pure sine wave solar inverter, 24V DC battery, built-in 80A MPPT",
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "prod-demo-2",
    name: "Phoenix TX-1800 Deep Cycle Tubular Battery",
    sku: "SE-BAT-1800",
    barcode: "8901234002",
    category_name: "Battery",
    cost_price: 43000,
    sale_price: 49500,
    stock_quantity: 14,
    min_stock_threshold: 4,
    unit: "pcs",
    description: "Heavy duty tubular lead acid battery for UPS & solar backup",
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "prod-demo-3",
    name: "Homage Octane 1000VA UPS Inverter (HEX-1004)",
    sku: "SE-UPS-1000",
    barcode: "8901234003",
    category_name: "UPS",
    cost_price: 32000,
    sale_price: 37500,
    stock_quantity: 3,
    min_stock_threshold: 5, // Low Stock Alert
    unit: "pcs",
    description: "1000VA / 700W modified sine wave home UPS, 12V system",
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "prod-demo-4",
    name: "Solar DC Cable 4mm Single Core (90m Coil)",
    sku: "SE-ACC-4090",
    barcode: "8901234004",
    category_name: "Solar Accessories",
    cost_price: 14500,
    sale_price: 18500,
    stock_quantity: 20,
    min_stock_threshold: 5,
    unit: "box",
    description: "Tinned copper solar cable, UV and weather resistant",
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: "prod-demo-5",
    name: "Tomzn 63A 2-Pole DC Circuit Breaker",
    sku: "SE-PRT-0063",
    barcode: "8901234005",
    category_name: "Spare Parts",
    cost_price: 1600,
    sale_price: 2400,
    stock_quantity: 0, // Out of Stock Alert
    min_stock_threshold: 10,
    unit: "pcs",
    description: "DC miniature circuit breaker for solar panel & battery protection",
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
];

export const INITIAL_DEMO_MOVEMENTS: StockMovement[] = [
  {
    id: "mov-demo-1",
    product_id: "prod-demo-1",
    product_name: "Inverex Yukon 3.2kW Solar Inverter (VM-II)",
    product_sku: "SE-INV-3200",
    movement_type: "in",
    quantity: 10,
    reason: "Supplier Delivery (Invoice #SUP-4819)",
    reference_number: "SUP-4819",
    previous_stock: 0,
    new_stock: 10,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    created_by: "Admin",
  },
  {
    id: "mov-demo-2",
    product_id: "prod-demo-1",
    product_name: "Inverex Yukon 3.2kW Solar Inverter (VM-II)",
    product_sku: "SE-INV-3200",
    movement_type: "out",
    quantity: 2,
    reason: "Customer Sale (Invoice #SE-INV-0012)",
    reference_number: "SE-INV-0012",
    previous_stock: 10,
    new_stock: 8,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    created_by: "Admin",
  },
  {
    id: "mov-demo-3",
    product_id: "prod-demo-3",
    product_name: "Homage Octane 1000VA UPS Inverter (HEX-1004)",
    product_sku: "SE-UPS-1000",
    movement_type: "in",
    quantity: 5,
    reason: "Opening Stock Intake",
    reference_number: "OPENING",
    previous_stock: 0,
    new_stock: 5,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    created_by: "Admin",
  },
  {
    id: "mov-demo-4",
    product_id: "prod-demo-3",
    product_name: "Homage Octane 1000VA UPS Inverter (HEX-1004)",
    product_sku: "SE-UPS-1000",
    movement_type: "out",
    quantity: 2,
    reason: "Sale to Customer (SE-INV-0015)",
    reference_number: "SE-INV-0015",
    previous_stock: 5,
    new_stock: 3,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    created_by: "Admin",
  },
];

/**
 * Retrieve locally stored products from browser localStorage
 */
export function getLocalProducts(): Product[] {
  if (typeof window === "undefined") return INITIAL_DEMO_PRODUCTS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_PRODUCTS));
      return INITIAL_DEMO_PRODUCTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DEMO_PRODUCTS;
  } catch {
    return INITIAL_DEMO_PRODUCTS;
  }
}

/**
 * Save new product to localStorage
 */
export function saveLocalProduct(newProduct: Product): Product[] {
  if (typeof window === "undefined") return [newProduct];
  try {
    const current = getLocalProducts();
    const updated = [newProduct, ...current.filter((p) => p.id !== newProduct.id && p.sku !== newProduct.sku)];
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));

    // Also record opening stock movement if stock > 0
    if (newProduct.stock_quantity > 0) {
      saveLocalStockMovement({
        id: `mov-${Date.now()}`,
        product_id: newProduct.id,
        product_name: newProduct.name,
        product_sku: newProduct.sku,
        movement_type: "in",
        quantity: newProduct.stock_quantity,
        reason: "Initial Opening Stock upon Product Creation",
        reference_number: "INITIAL",
        previous_stock: 0,
        new_stock: newProduct.stock_quantity,
        created_at: new Date().toISOString(),
        created_by: "Admin",
      });
    }

    return updated;
  } catch (e) {
    console.error("Failed to save to localStorage:", e);
    return [newProduct];
  }
}

/**
 * Update existing product in localStorage
 */
export function updateLocalProduct(updatedProduct: Product): Product[] {
  if (typeof window === "undefined") return [updatedProduct];
  try {
    const current = getLocalProducts();
    const updated = current.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Failed to update in localStorage:", e);
    return [];
  }
}

/**
 * Retrieve all stock movements from localStorage
 */
export function getLocalStockMovements(): StockMovement[] {
  if (typeof window === "undefined") return INITIAL_DEMO_MOVEMENTS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_MOVEMENTS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_MOVEMENTS_KEY, JSON.stringify(INITIAL_DEMO_MOVEMENTS));
      return INITIAL_DEMO_MOVEMENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DEMO_MOVEMENTS;
  } catch {
    return INITIAL_DEMO_MOVEMENTS;
  }
}

/**
 * Save a stock movement to localStorage
 */
export function saveLocalStockMovement(movement: StockMovement): StockMovement[] {
  if (typeof window === "undefined") return [movement];
  try {
    const current = getLocalStockMovements();
    const updated = [movement, ...current];
    localStorage.setItem(LOCAL_STORAGE_MOVEMENTS_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Failed to save stock movement:", e);
    return [];
  }
}

/**
 * Adjust stock in localStorage with full audit trail and negative stock check
 */
export function adjustLocalStock(
  productId: string,
  movementType: "in" | "out",
  quantity: number,
  reason: string,
  referenceNumber?: string
): { success: boolean; product?: Product; movement?: StockMovement; error?: string } {
  const currentProducts = getLocalProducts();
  const prodIndex = currentProducts.findIndex((p) => p.id === productId);

  if (prodIndex === -1) {
    return { success: false, error: "Product nahi mila (Product not found)." };
  }

  const product = currentProducts[prodIndex];
  const prevStock = product.stock_quantity;

  let newStock = prevStock;
  if (movementType === "in") {
    newStock = prevStock + quantity;
  } else {
    if (prevStock - quantity < 0) {
      return {
        success: false,
        error: `Negative stock allowed nahi hai. Mojooda stock: ${prevStock}, Stock Out request: ${quantity}.`,
      };
    }
    newStock = prevStock - quantity;
  }

  // Update product stock
  const updatedProduct: Product = {
    ...product,
    stock_quantity: newStock,
    stock: newStock,
    updated_at: new Date().toISOString(),
  };

  currentProducts[prodIndex] = updatedProduct;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(currentProducts));

  // Record movement
  const movement: StockMovement = {
    id: `mov-${Date.now()}`,
    product_id: product.id,
    product_name: product.name,
    product_sku: product.sku,
    movement_type: movementType,
    quantity,
    reason: reason.trim(),
    reference_number: referenceNumber?.trim() || null,
    previous_stock: prevStock,
    new_stock: newStock,
    created_at: new Date().toISOString(),
    created_by: "Admin",
  };

  saveLocalStockMovement(movement);

  return { success: true, product: updatedProduct, movement };
}

/**
 * Retrieve all local sale invoices
 */
export function getLocalInvoices(): SaleInvoice[] {
  if (typeof window === "undefined") return INITIAL_DEMO_INVOICES;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_INVOICES_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_INVOICES_KEY, JSON.stringify(INITIAL_DEMO_INVOICES));
      return INITIAL_DEMO_INVOICES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DEMO_INVOICES;
  } catch {
    return INITIAL_DEMO_INVOICES;
  }
}

/**
 * Save an invoice to localStorage
 */
export function saveLocalInvoice(invoice: SaleInvoice): SaleInvoice[] {
  if (typeof window === "undefined") return [invoice];
  try {
    const current = getLocalInvoices();
    const updated = [invoice, ...current];
    localStorage.setItem(LOCAL_STORAGE_INVOICES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Failed to save local invoice:", e);
    return [];
  }
}

/**
 * Process a complete POS sale:
 * 1. Checks that every item has sufficient available stock.
 * 2. Deducts the product stock from inventory.
 * 3. Records an audit stock_movement for each item sold.
 * 4. Saves the SaleInvoice.
 * 5. Dispatches custom window event for real-time reactivity.
 */
export function processLocalSale(
  invoice: Omit<SaleInvoice, "id" | "invoice_number" | "invoice_date" | "status"> & {
    id?: string;
    invoice_number?: string;
    invoice_date?: string;
    status?: "completed" | "partial" | "pending";
    cashier_name?: string;
  }
): { success: boolean; invoice?: SaleInvoice; error?: string } {
  if (typeof window === "undefined") {
    return { success: false, error: "Browser environment required for local checkout" };
  }

  const currentProducts = getLocalProducts();

  // 1. Stock verification pass
  for (const item of invoice.items) {
    const prod = currentProducts.find((p) => p.id === item.product_id);
    if (!prod) {
      return { success: false, error: `Product '${item.product_name}' inventory mein nahi mila.` };
    }
    if (prod.stock_quantity < item.quantity) {
      return {
        success: false,
        error: `Stock na-kafi hai for '${item.product_name}'. Mojooda stock: ${prod.stock_quantity}, Cart quantity: ${item.quantity}.`,
      };
    }
  }

  // Generate invoice number sequence
  const currentInvoices = getLocalInvoices();
  const nextSeq = 1000 + currentInvoices.length + 1;
  const invoiceNumber = invoice.invoice_number || `SE-INV-${nextSeq}`;
  const nowIso = new Date().toISOString();

  // 2. Stock deduction and movement recording
  for (const item of invoice.items) {
    const prodIndex = currentProducts.findIndex((p) => p.id === item.product_id);
    if (prodIndex !== -1) {
      const prod = currentProducts[prodIndex];
      const prevStock = prod.stock_quantity;
      const newStock = prevStock - item.quantity;

      currentProducts[prodIndex] = {
        ...prod,
        stock_quantity: newStock,
        stock: newStock,
        updated_at: nowIso,
      };

      // Record audit stock movement
      saveLocalStockMovement({
        id: `mov-${Date.now()}-${item.product_id}`,
        product_id: prod.id,
        product_name: prod.name,
        product_sku: prod.sku,
        movement_type: "out",
        quantity: item.quantity,
        reason: `POS Sale Checkout (#${invoiceNumber})`,
        reference_number: invoiceNumber,
        previous_stock: prevStock,
        new_stock: newStock,
        created_at: nowIso,
        created_by: invoice.created_by || "Cashier",
      });
    }
  }

  // Save updated products in localStorage
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(currentProducts));

  // 3. Assemble and save finalized invoice
  const finalizedInvoice: SaleInvoice = {
    ...invoice,
    id: invoice.id || `inv-${Date.now()}`,
    invoice_number: invoiceNumber,
    invoice_date: invoice.invoice_date || nowIso,
    status: invoice.status || "completed",
    created_by: invoice.created_by || "Cashier",
  };

  saveLocalInvoice(finalizedInvoice);

  // Trigger cross-component reactivity
  try {
    window.dispatchEvent(
      new CustomEvent("super_electronic_stock_changed", { detail: { invoice: finalizedInvoice } })
    );
  } catch {
    // Ignore in non-browser or test
  }

  return { success: true, invoice: finalizedInvoice };
}
