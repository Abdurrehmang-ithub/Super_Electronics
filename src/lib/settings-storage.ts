export interface ShopSettingsState {
  shopName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  taxRate: string;
  invoicePrefix: string;
  repairPrefix: string;
  quotationPrefix: string;
  receiptFooter: string;
  adminSecurityPassword: string;
}

export const DEFAULT_SETTINGS: ShopSettingsState = {
  shopName: "Super Electronic",
  tagline: "Solar Inverters, Tubular Batteries, UPS & Electronic Spares",
  address: "Shop #12, Electronic Market, Hall Road, Lahore, Pakistan",
  phone: "+92 300 1234567",
  email: "contact@superelectronic.pk",
  currency: "PKR",
  taxRate: "0",
  invoicePrefix: "SE-INV-",
  repairPrefix: "SE-REP-",
  quotationPrefix: "SE-QT-",
  receiptFooter:
    "Thank you for shopping at Super Electronic! Keep this receipt for warranty claims. Electronics items must be checked before leaving counter.",
  adminSecurityPassword: "1234",
};

const LOCAL_STORAGE_SETTINGS_KEY = "super_electronic_settings_v1";

/**
 * Retrieve saved shop settings from browser persistent storage
 */
export function getStoredShopSettings(): ShopSettingsState {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_SETTINGS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch (e) {
    console.error("Failed to parse settings from storage:", e);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save shop settings permanently to storage
 */
export function saveStoredShopSettings(newSettings: ShopSettingsState): ShopSettingsState {
  if (typeof window === "undefined") return newSettings;
  try {
    localStorage.setItem(LOCAL_STORAGE_SETTINGS_KEY, JSON.stringify(newSettings));

    // Dispatch event to sync POS, receipts, and headers immediately
    try {
      window.dispatchEvent(
        new CustomEvent("super_electronic_settings_changed", { detail: { settings: newSettings } })
      );
    } catch {
      // non-browser environments
    }

    return newSettings;
  } catch (e) {
    console.error("Failed to save settings to persistent storage:", e);
    return newSettings;
  }
}

/**
 * Reset shop settings back to defaults
 */
export function resetStoredShopSettings(): ShopSettingsState {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    localStorage.setItem(LOCAL_STORAGE_SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
    try {
      window.dispatchEvent(
        new CustomEvent("super_electronic_settings_changed", { detail: { settings: DEFAULT_SETTINGS } })
      );
    } catch {
      // non-browser environments
    }
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
