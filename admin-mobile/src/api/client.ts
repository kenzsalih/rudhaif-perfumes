import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

const CONFIG_KEY = "rudhaif_admin_api_config_v1";

export interface AdminApiConfig {
  baseUrl: string;
  bearerToken: string;
}

function detectDefaultBaseUrl(): string {
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    if (host) {
      return `http://${host}:3000`;
    }
  }
  return "http://10.0.2.2:3000";
}

export const DEFAULT_CONFIG: AdminApiConfig = {
  baseUrl: detectDefaultBaseUrl(),
  bearerToken: "",
};

let memoryConfig: AdminApiConfig = { ...DEFAULT_CONFIG };

export async function loadApiConfig(): Promise<AdminApiConfig> {
  try {
    const raw = await SecureStore.getItemAsync(CONFIG_KEY);
    if (!raw) return memoryConfig;
    const parsed = JSON.parse(raw) as Partial<AdminApiConfig>;
    memoryConfig = {
      baseUrl: parsed.baseUrl?.trim() || DEFAULT_CONFIG.baseUrl,
      bearerToken: parsed.bearerToken?.trim() || "",
    };
    return memoryConfig;
  } catch {
    return memoryConfig;
  }
}

export async function saveApiConfig(config: AdminApiConfig): Promise<void> {
  const sanitized: AdminApiConfig = {
    baseUrl: config.baseUrl.replace(/\/+$/, "").trim(),
    bearerToken: config.bearerToken.trim(),
  };
  memoryConfig = sanitized;
  try {
    await SecureStore.setItemAsync(CONFIG_KEY, JSON.stringify(sanitized));
  } catch {
    // Fallback to in-memory config on web/unsupported environments
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const config = await loadApiConfig();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (config.bearerToken) {
    headers.Authorization = `Bearer ${config.bearerToken}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(`${config.baseUrl}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        (json as { error?: string }).error || `Request failed (${res.status})`
      );
    }
    return json as T;
  } catch (err) {
    if (controller.signal.aborted) {
      throw new Error(
        `Timed out reaching ${config.baseUrl}. Ensure "npm run dev" is running and port 3000 is open.`
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export interface OverviewResponse {
  source: string;
  metrics: {
    productCount: number;
    variantCount: number;
    orderCount: number;
    lowStockCount: number;
  };
  lowStock: Array<{
    sku: string;
    label: string;
    stockQuantity: number;
    productName: string;
    productType: string;
  }>;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerPhone: string;
  status: string;
  totalAmountInr: string | number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string;
    quantity: number;
  }>;
  shipment?: {
    carrierName: string;
    trackingNumber: string;
  } | null;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  productType: "PERFUME" | "OUD_BAKHOOR" | "CHARCOAL" | "ACCESSORY";
  categoryName: string;
  isActive: boolean;
  variants: Array<{
    id: string;
    sku: string;
    label: string;
    priceInr: number;
    stockQuantity: number;
    lowStockThreshold: number;
    isAvailable: boolean;
  }>;
}

export const adminApi = {
  checkHealth: () => apiFetch<{ status: string; service: string }>("/api/health"),
  getOverview: () => apiFetch<OverviewResponse>("/api/admin/overview"),
  getOrders: () => apiFetch<{ orders: AdminOrder[] }>("/api/admin/orders"),
  updateOrder: (payload: {
    orderId: string;
    status: "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED";
    carrierName?: string;
    trackingNumber?: string;
  }) =>
    apiFetch<{ order: AdminOrder }>("/api/admin/orders", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getProducts: () =>
    apiFetch<{ source: string; products: AdminProduct[] }>("/api/admin/products"),
  updateVariantStock: (payload: {
    sku: string;
    stockQuantity: number;
    priceInr?: number;
  }) =>
    apiFetch("/api/admin/products", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};

