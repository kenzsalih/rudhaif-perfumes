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
  let normalizedUrl = config.baseUrl.replace(/\/+$/, "").trim();
  if (normalizedUrl.startsWith("http://") && normalizedUrl.includes(".vercel.app")) {
    normalizedUrl = normalizedUrl.replace("http://", "https://");
  }
  const sanitized: AdminApiConfig = {
    baseUrl: normalizedUrl,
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
  tagline: string;
  description: string;
  productType: "PERFUME" | "OUD_BAKHOOR" | "CHARCOAL" | "ACCESSORY";
  categoryName: string;
  isActive: boolean;
  isFeatured: boolean;
  imageUrl?: string;
  variants: Array<{
    id: string;
    sku: string;
    label: string;
    unitType: "ML" | "GRAMS" | "TOLA" | "COUNT" | "PIECE";
    unitValue: number;
    priceInr: number;
    stockQuantity: number;
    lowStockThreshold: number;
    isAvailable: boolean;
  }>;
}

export interface CreateProductPayload {
  name: string;
  productType: "PERFUME" | "OUD_BAKHOOR" | "CHARCOAL" | "ACCESSORY";
  tagline: string;
  description: string;
  sku: string;
  variantLabel: string;
  unitType: "ML" | "GRAMS" | "TOLA" | "COUNT" | "PIECE";
  unitValue: number;
  priceInr: number;
  stockQuantity: number;
  image?: {
    publicId: string;
    secureUrl: string;
    altText?: string;
  };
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
  createProduct: (payload: CreateProductPayload) =>
    apiFetch<{ product: AdminProduct }>("/api/admin/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteProduct: (productId: string) =>
    apiFetch<{ deletedId: string }>("/api/admin/products", {
      method: "DELETE",
      body: JSON.stringify({ productId }),
    }),
  editProduct: (payload: {
    productId: string;
    name: string;
    productType: "PERFUME" | "OUD_BAKHOOR" | "CHARCOAL" | "ACCESSORY";
    tagline: string;
    description: string;
    isFeatured?: boolean;
    image?: { publicId: string; secureUrl: string; altText?: string };
  }) =>
    apiFetch<{ product: AdminProduct }>("/api/admin/products", {
      method: "PATCH",
      body: JSON.stringify({ action: "edit_product", ...payload }),
    }),
  addVariant: (payload: {
    productId: string;
    sku: string;
    label: string;
    unitType: "ML" | "GRAMS" | "TOLA" | "COUNT" | "PIECE";
    unitValue: number;
    priceInr: number;
    stockQuantity: number;
  }) =>
    apiFetch("/api/admin/products", {
      method: "PATCH",
      body: JSON.stringify({ action: "add_variant", ...payload }),
    }),
  deleteVariant: (variantId: string) =>
    apiFetch("/api/admin/products", {
      method: "PATCH",
      body: JSON.stringify({ action: "delete_variant", variantId }),
    }),
  updateVariantStock: (payload: {
    sku: string;
    stockQuantity: number;
    priceInr?: number;
  }) =>
    apiFetch("/api/admin/products", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  uploadProductPhoto: async (
    fileDataUri: string
  ): Promise<{ publicId: string; secureUrl: string }> => {
    const timestamp = Math.floor(Date.now() / 1000);
    const sign = await apiFetch<{
      signature: string;
      timestamp: number;
      apiKey: string;
      cloudName: string;
      folder: string;
    }>("/api/media/sign", {
      method: "POST",
      body: JSON.stringify({ folder: "rudhaif/products", timestamp }),
    });

    const form = new FormData();
    form.append("file", fileDataUri);
    form.append("api_key", sign.apiKey);
    form.append("timestamp", String(sign.timestamp));
    form.append("signature", sign.signature);
    form.append("folder", sign.folder);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`,
      { method: "POST", body: form }
    );
    const uploadJson = (await uploadRes.json()) as {
      public_id?: string;
      secure_url?: string;
      error?: { message?: string };
    };
    if (!uploadRes.ok || !uploadJson.public_id || !uploadJson.secure_url) {
      throw new Error(
        uploadJson.error?.message || "Cloudinary upload failed."
      );
    }
    return {
      publicId: uploadJson.public_id,
      secureUrl: uploadJson.secure_url,
    };
  },
};

