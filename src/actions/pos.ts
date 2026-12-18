"use server";

import { createSupabaseServerClient } from "@/lib/supabase-server";
import { SaleInvoice, SaleInvoiceItem, PaymentMethod } from "@/types";
import { revalidatePath } from "next/cache";

export interface CreateSaleInput {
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
  cashier_name?: string;
}

export interface POSActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  isOffline?: boolean;
}

/**
 * Process a sale invoice via Supabase.
 * Checks stock, deducts inventory, records stock movements,
 * inserts sales_invoice and sales_invoice_items.
 */
export async function createSaleInvoiceAction(
  input: CreateSaleInput
): Promise<POSActionResult<SaleInvoice>> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return {
        success: false,
        isOffline: true,
        error: "Supabase not connected. Local storage fallback activated.",
      };
    }

    // 1. Verify stock availability for all products in DB
    for (const item of input.items) {
      const { data: prod, error: prodErr } = await supabase
        .from("products")
        .select("id, name, stock_quantity")
        .eq("id", item.product_id)
        .single();

      if (prodErr || !prod) {
        // If product doesn't exist in Supabase DB (e.g. demo local product), fallback to offline
        return {
          success: false,
          isOffline: true,
          error: `Product '${item.product_name}' Supabase mein nahi mila. Local mode active.`,
        };
      }

      if (prod.stock_quantity < item.quantity) {
        return {
          success: false,
          error: `Stock na-kafi hai for '${prod.name}'. Mojooda stock: ${prod.stock_quantity}, Mangwaya: ${item.quantity}.`,
        };
      }
    }

    // 2. Generate Invoice Number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const invoiceNumber = `SE-INV-${dateStr}-${randomSuffix}`;

    // 3. Insert Invoice Header
    const { data: invoiceData, error: invoiceErr } = await supabase
      .from("sales_invoices")
      .insert({
        invoice_number: invoiceNumber,
        customer_snapshot: {
          name: input.customer_name,
          phone: input.customer_phone || null,
          type: input.customer_type,
        },
        subtotal: input.subtotal,
        discount_amount: input.discount_amount,
        tax_amount: input.tax_amount,
        total_amount: input.total_amount,
        paid_amount: input.paid_amount,
        outstanding_amount: Math.max(0, input.total_amount - input.paid_amount),
        status: input.paid_amount >= input.total_amount ? "completed" : "partially_paid",
        payment_method: input.payment_method.toLowerCase().replace(/[^a-z0-9]/g, "_"),
        notes: input.notes || null,
      })
      .select()
      .single();

    if (invoiceErr || !invoiceData) {
      console.warn("Could not insert into sales_invoices table in Supabase:", invoiceErr);
      return {
        success: false,
        isOffline: true,
        error: "Supabase table inaccessible. Using local fallback.",
      };
    }

    // 4. Insert Invoice Items & Update Stock
    const invoiceItemsRows = input.items.map((item) => ({
      invoice_id: invoiceData.id,
      product_id: item.product_id,
      product_snapshot: {
        name: item.product_name,
        sku: item.sku,
        unit: item.unit || "pcs",
      },
      quantity: item.quantity,
      unit_price: item.unit_price,
      discount_per_item: 0,
      subtotal: item.subtotal,
    }));

    await supabase.from("sales_invoice_items").insert(invoiceItemsRows);

    // 5. Deduct stock and record stock movements
    for (const item of input.items) {
      const { data: prod } = await supabase
        .from("products")
        .select("stock_quantity")
        .eq("id", item.product_id)
        .single();

      if (prod) {
        const prevStock = prod.stock_quantity;
        const newStock = Math.max(0, prevStock - item.quantity);

        await supabase
          .from("products")
          .update({ stock_quantity: newStock, updated_at: new Date().toISOString() })
          .eq("id", item.product_id);

        await supabase.from("stock_movements").insert({
          product_id: item.product_id,
          movement_type: "sale",
          quantity_change: -item.quantity,
          stock_before: prevStock,
          stock_after: newStock,
          reference_type: "sales_invoice",
          reference_id: invoiceData.id,
          notes: `POS Sale Checkout #${invoiceNumber}`,
        });
      }
    }

    revalidatePath("/inventory");
    revalidatePath("/pos");
    revalidatePath("/");

    const completeInvoice: SaleInvoice = {
      id: invoiceData.id,
      invoice_number: invoiceNumber,
      invoice_date: invoiceData.created_at || new Date().toISOString(),
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      customer_type: input.customer_type,
      items: input.items,
      subtotal: input.subtotal,
      discount_amount: input.discount_amount,
      tax_amount: input.tax_amount,
      total_amount: input.total_amount,
      paid_amount: input.paid_amount,
      change_amount: input.change_amount,
      payment_method: input.payment_method,
      notes: input.notes,
      status: input.paid_amount >= input.total_amount ? "completed" : "partial",
      created_by: input.cashier_name || "Cashier",
    };

    return {
      success: true,
      data: completeInvoice,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to record sale";
    return {
      success: false,
      isOffline: true,
      error: msg,
    };
  }
}
