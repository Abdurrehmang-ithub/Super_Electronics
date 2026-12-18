"use server";

import { createSupabaseServerClient } from "@/lib/supabase-server";
import { Product, ProductCategory, StockMovement, SHOP_CATEGORIES } from "@/types";
import { revalidatePath } from "next/cache";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Fetch all categories. If product_categories table is empty,
 * automatically seed the 6 standard Super Electronic categories.
 */
export async function getCategoriesAction(): Promise<ActionResult<ProductCategory[]>> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      // Fallback for local preview if Supabase not configured yet
      return {
        success: true,
        data: SHOP_CATEGORIES.map((cat, idx) => ({
          id: `cat-${idx + 1}`,
          name: cat,
          is_active: true,
        })),
      };
    }

    const { data, error } = await supabase
      .from("product_categories")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.error("Error fetching categories:", error);
      return {
        success: true,
        data: SHOP_CATEGORIES.map((cat, idx) => ({
          id: `cat-${idx + 1}`,
          name: cat,
          is_active: true,
        })),
      };
    }

    if (!data || data.length === 0) {
      // Auto-seed default categories if empty
      const defaultCats = SHOP_CATEGORIES.map((name) => ({
        name,
        description: `${name} category for Super Electronic`,
        is_active: true,
      }));

      const { data: inserted } = await supabase
        .from("product_categories")
        .insert(defaultCats)
        .select();

      return {
        success: true,
        data: inserted || [],
      };
    }

    return {
      success: true,
      data: data,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load categories";
    return { success: false, error: message };
  }
}

/**
 * Fetch all products from Supabase with their category names.
 */
export async function getProductsAction(): Promise<ActionResult<Product[]>> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return {
        success: true,
        data: [],
      };
    }

    const { data, error } = await supabase
      .from("products")
      .select(`
        *,
        product_categories (
          id,
          name
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching products:", error);
      return { success: false, error: error.message };
    }

    const mappedProducts: Product[] = (data || []).map((item) => ({
      id: item.id,
      sku: item.sku,
      barcode: item.barcode,
      name: item.name,
      description: item.description,
      category_id: item.category_id,
      category_name: item.product_categories?.name || "Uncategorized",
      supplier_id: item.supplier_id,
      cost_price: Number(item.cost_price || 0),
      sale_price: Number(item.sale_price || 0),
      stock_quantity: Number(item.stock_quantity || 0),
      min_stock_threshold: Number(item.min_stock_threshold || 5),
      unit: item.unit || "pcs",
      is_active: item.is_active ?? true,
      created_at: item.created_at,
      updated_at: item.updated_at,
      price: Number(item.sale_price || 0),
      stock: Number(item.stock_quantity || 0),
      category: item.product_categories?.name || "Other Electronics",
    }));

    return { success: true, data: mappedProducts };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch products";
    return { success: false, error: message };
  }
}

export interface CreateProductInput {
  name: string;
  sku: string;
  barcode?: string;
  category_id?: string;
  category_name?: string;
  cost_price: number;
  sale_price: number;
  stock_quantity: number;
  min_stock_threshold: number;
  unit: string;
  description?: string;
}

/**
 * Add a new product to Supabase database.
 * Validates required fields, checks for duplicate SKU, and inserts record.
 */
export async function createProductAction(
  input: CreateProductInput
): Promise<ActionResult<Product>> {
  try {
    // 1. Validation
    if (!input.name || input.name.trim().length === 0) {
      return { success: false, error: "Product ka naam lazmi hai (Product name is required)." };
    }
    if (!input.sku || input.sku.trim().length === 0) {
      return { success: false, error: "Product SKU ya Code lazmi hai." };
    }
    if (input.sale_price < 0) {
      return { success: false, error: "Sale price negative nahi ho sakti." };
    }
    if (input.cost_price < 0) {
      return { success: false, error: "Cost price negative nahi ho sakti." };
    }
    if (input.stock_quantity < 0) {
      return { success: false, error: "Stock quantity negative nahi ho sakti." };
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return {
        success: false,
        error: "Supabase client connected nahi hai. Meharbani farma kar .env.local check karein.",
      };
    }

    // 2. Check if SKU already exists
    const { data: existingSku } = await supabase
      .from("products")
      .select("id")
      .eq("sku", input.sku.trim().toUpperCase())
      .maybeSingle();

    if (existingSku) {
      return {
        success: false,
        error: `SKU '${input.sku}' pehle se mojood hai. Mukhtalif SKU istemal karein.`,
      };
    }

    // 3. Resolve category_id if only category_name was provided
    let finalCategoryId = input.category_id;
    if (!finalCategoryId && input.category_name) {
      const { data: catRecord } = await supabase
        .from("product_categories")
        .select("id")
        .eq("name", input.category_name)
        .maybeSingle();

      if (catRecord) {
        finalCategoryId = catRecord.id;
      }
    }

    // 4. Insert product record
    const insertPayload = {
      name: input.name.trim(),
      sku: input.sku.trim().toUpperCase(),
      barcode: input.barcode?.trim() || null,
      category_id: finalCategoryId || null,
      cost_price: Number(input.cost_price || 0),
      sale_price: Number(input.sale_price || 0),
      stock_quantity: Math.floor(Number(input.stock_quantity || 0)),
      min_stock_threshold: Math.floor(Number(input.min_stock_threshold || 5)),
      unit: input.unit || "pcs",
      description: input.description?.trim() || null,
      is_active: true,
    };

    const { data: newProduct, error: insertError } = await supabase
      .from("products")
      .insert(insertPayload)
      .select(`
        *,
        product_categories (
          id,
          name
        )
      `)
      .single();

    if (insertError) {
      console.error("Insert product error:", insertError);
      return {
        success: false,
        error: `Database error: ${insertError.message}`,
      };
    }

    // 5. If initial stock > 0, record in stock_movements (audit log) if table exists
    if (insertPayload.stock_quantity > 0) {
      try {
        await supabase.from("stock_movements").insert({
          product_id: newProduct.id,
          movement_type: "in",
          quantity: insertPayload.stock_quantity,
          reference_type: "opening_stock",
          reference_id: null,
          notes: "Initial opening stock upon product creation",
        });
      } catch (smErr) {
        console.warn("Stock movement logging skipped:", smErr);
      }
    }

    revalidatePath("/inventory");
    revalidatePath("/pos");
    revalidatePath("/");

    const mappedProduct: Product = {
      id: newProduct.id,
      sku: newProduct.sku,
      barcode: newProduct.barcode,
      name: newProduct.name,
      description: newProduct.description,
      category_id: newProduct.category_id,
      category_name: newProduct.product_categories?.name || "Uncategorized",
      supplier_id: newProduct.supplier_id,
      cost_price: Number(newProduct.cost_price || 0),
      sale_price: Number(newProduct.sale_price || 0),
      stock_quantity: Number(newProduct.stock_quantity || 0),
      min_stock_threshold: Number(newProduct.min_stock_threshold || 5),
      unit: newProduct.unit || "pcs",
      is_active: newProduct.is_active ?? true,
      created_at: newProduct.created_at,
      updated_at: newProduct.updated_at,
    };

    return {
      success: true,
      data: mappedProduct,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create product";
    return { success: false, error: message };
  }
}

/**
 * Update an existing product.
 */
export async function updateProductAction(
  id: string,
  input: Partial<CreateProductInput> & { is_active?: boolean }
): Promise<ActionResult<Product>> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { success: false, error: "Database not connected" };
    }

    const updatePayload: Record<string, unknown> = {};
    if (input.name !== undefined) updatePayload.name = input.name.trim();
    if (input.sku !== undefined) updatePayload.sku = input.sku.trim().toUpperCase();
    if (input.barcode !== undefined) updatePayload.barcode = input.barcode?.trim() || null;
    if (input.category_id !== undefined) updatePayload.category_id = input.category_id || null;
    if (input.cost_price !== undefined) updatePayload.cost_price = Number(input.cost_price);
    if (input.sale_price !== undefined) updatePayload.sale_price = Number(input.sale_price);
    if (input.stock_quantity !== undefined) updatePayload.stock_quantity = Math.floor(Number(input.stock_quantity));
    if (input.min_stock_threshold !== undefined) updatePayload.min_stock_threshold = Math.floor(Number(input.min_stock_threshold));
    if (input.unit !== undefined) updatePayload.unit = input.unit;
    if (input.description !== undefined) updatePayload.description = input.description?.trim() || null;
    if (input.is_active !== undefined) updatePayload.is_active = input.is_active;

    const { data, error } = await supabase
      .from("products")
      .update(updatePayload)
      .eq("id", id)
      .select(`
        *,
        product_categories (
          id,
          name
        )
      `)
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/inventory");
    revalidatePath("/pos");

    return {
      success: true,
      data: {
        id: data.id,
        sku: data.sku,
        barcode: data.barcode,
        name: data.name,
        description: data.description,
        category_id: data.category_id,
        category_name: data.product_categories?.name || "Uncategorized",
        supplier_id: data.supplier_id,
        cost_price: Number(data.cost_price || 0),
        sale_price: Number(data.sale_price || 0),
        stock_quantity: Number(data.stock_quantity || 0),
        min_stock_threshold: Number(data.min_stock_threshold || 5),
        unit: data.unit || "pcs",
        is_active: data.is_active ?? true,
        created_at: data.created_at,
        updated_at: data.updated_at,
      },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update product";
    return { success: false, error: message };
  }
}

/**
 * Delete / deactivate a product.
 */
export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { success: false, error: "Database not connected" };
    }

    const { error: updateError } = await supabase
      .from("products")
      .update({ is_active: false })
      .eq("id", id);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    revalidatePath("/inventory");
    revalidatePath("/pos");

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete product";
    return { success: false, error: message };
  }
}

/**
 * Adjust Stock (Stock In / Stock Out) with negative stock prevention and movement logging.
 */
export async function adjustStockAction(
  productId: string,
  movementType: "in" | "out",
  quantity: number,
  reason: string,
  referenceNumber?: string
): Promise<ActionResult<{ product: Product; movement: StockMovement }>> {
  try {
    if (quantity <= 0) {
      return { success: false, error: "Quantity must be greater than zero." };
    }
    if (!reason || !reason.trim()) {
      return { success: false, error: "Adjustment reason is required." };
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { success: false, error: "Database client is not available." };
    }

    // 1. Fetch current product stock
    const { data: currentProd, error: fetchErr } = await supabase
      .from("products")
      .select(`
        *,
        product_categories (id, name)
      `)
      .eq("id", productId)
      .single();

    if (fetchErr || !currentProd) {
      return { success: false, error: "Product not found in database." };
    }

    const prevStock = Number(currentProd.stock_quantity || 0);

    // 2. Prevent negative stock
    let newStock = prevStock;
    if (movementType === "in") {
      newStock = prevStock + quantity;
    } else {
      if (prevStock - quantity < 0) {
        return {
          success: false,
          error: `Negative stock not allowed. Current stock is ${prevStock}, cannot deduct ${quantity}.`,
        };
      }
      newStock = prevStock - quantity;
    }

    // 3. Update stock in products table
    const { data: updatedProd, error: updateErr } = await supabase
      .from("products")
      .update({
        stock_quantity: newStock,
        updated_at: new Date().toISOString(),
      })
      .eq("id", productId)
      .select(`
        *,
        product_categories (id, name)
      `)
      .single();

    if (updateErr || !updatedProd) {
      return { success: false, error: updateErr?.message || "Failed to update stock." };
    }

    // 4. Log movement into stock_movements
    const movementRecord: Partial<StockMovement> = {
      product_id: productId,
      movement_type: movementType,
      quantity,
      reason: reason.trim(),
      reference_number: referenceNumber?.trim() || null,
      previous_stock: prevStock,
      new_stock: newStock,
      created_at: new Date().toISOString(),
      created_by: "Admin",
    };

    try {
      await supabase.from("stock_movements").insert({
        product_id: productId,
        movement_type: movementType,
        quantity,
        reference_type: referenceNumber ? "manual_ref" : "adjustment",
        reference_id: referenceNumber || null,
        notes: reason.trim(),
      });
    } catch (smErr) {
      console.warn("Stock movement logging warning:", smErr);
    }

    revalidatePath("/inventory");
    revalidatePath("/pos");
    revalidatePath("/");

    return {
      success: true,
      data: {
        product: {
          id: updatedProd.id,
          sku: updatedProd.sku,
          barcode: updatedProd.barcode,
          name: updatedProd.name,
          description: updatedProd.description,
          category_id: updatedProd.category_id,
          category_name: updatedProd.product_categories?.name || "Uncategorized",
          supplier_id: updatedProd.supplier_id,
          cost_price: Number(updatedProd.cost_price || 0),
          sale_price: Number(updatedProd.sale_price || 0),
          stock_quantity: Number(updatedProd.stock_quantity || 0),
          min_stock_threshold: Number(updatedProd.min_stock_threshold || 5),
          unit: updatedProd.unit || "pcs",
          is_active: updatedProd.is_active ?? true,
          created_at: updatedProd.created_at,
          updated_at: updatedProd.updated_at,
        },
        movement: {
          id: `mov-${Date.now()}`,
          product_id: productId,
          product_name: currentProd.name,
          product_sku: currentProd.sku,
          movement_type: movementType,
          quantity,
          reason: reason.trim(),
          reference_number: referenceNumber || null,
          previous_stock: prevStock,
          new_stock: newStock,
          created_at: new Date().toISOString(),
          created_by: "Admin",
        },
      },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to adjust stock";
    return { success: false, error: message };
  }
}

/**
 * Fetch recent stock movements history
 */
export async function getStockMovementsAction(): Promise<ActionResult<StockMovement[]>> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { success: true, data: [] };
    }

    const { data, error } = await supabase
      .from("stock_movements")
      .select(`
        id,
        product_id,
        movement_type,
        quantity,
        reference_type,
        reference_id,
        notes,
        created_at,
        products (
          name,
          sku
        )
      `)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.warn("Stock movements fetch notice:", error);
      return { success: true, data: [] };
    }

    const mapped: StockMovement[] = (data || []).map((m: any) => ({
      id: m.id,
      product_id: m.product_id,
      product_name: m.products?.name || "Product",
      product_sku: m.products?.sku || "SKU",
      movement_type: m.movement_type === "in" ? "in" : m.movement_type === "out" ? "out" : "adjustment",
      quantity: Number(m.quantity || 0),
      reason: m.notes || m.reference_type || "Stock update",
      reference_number: m.reference_id || null,
      previous_stock: 0,
      new_stock: Number(m.quantity || 0),
      created_at: m.created_at,
      created_by: "Staff",
    }));

    return { success: true, data: mapped };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch movements";
    return { success: false, error: message };
  }
}
