# Rudhaif Perfumes — API Contracts & Validation Conventions

---

## 1. Architectural Philosophy for Data Exchange

**Rudhaif Perfumes** leverages modern Next.js primitives for all data exchange:
1. **Server Actions (Primary for UI Mutations):** Type-safe, RPC-style server mutations executed directly from client components, with automatic CSRF protection, optimistic UI updates, and fine-grained revalidation.
2. **Route Handlers (Specialized REST Endpoints):** Used strictly for third-party webhooks (e.g., payment confirmations) and external service integrations where standard HTTP request/response semantics are required.
3. **Zod Runtime Enforcement:** Every incoming payload—whether to a Server Action or Route Handler—must pass validation against a strict Zod schema before executing any database or service logic.

---

## 2. Standardized Response Envelope

All Server Actions and Route Handlers adhere to a standardized result envelope:

```typescript
// Success Response Shape
export type ActionSuccess<T> = {
  success: true;
  data: T;
  message?: string;
};

// Error Response Shape
export type ActionError = {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    fieldErrors?: Record<string, string[]>; // Form-specific validation errors
  };
};

export type ActionResult<T> = ActionSuccess<T> | ActionError;
```

### 2.1 Standard Error Code Dictionary

| Error Code | HTTP Equivalent | Description |
| :--- | :--- | :--- |
| `VALIDATION_ERROR` | 422 Unprocessable | Input payload failed Zod schema parsing. |
| `UNAUTHORIZED` | 401 Unauthorized | User session missing or expired. |
| `FORBIDDEN` | 403 Forbidden | User lacks necessary RBAC privileges (e.g., non-admin accessing `/admin`). |
| `NOT_FOUND` | 404 Not Found | Requested entity (product, order, address) does not exist. |
| `INSUFFICIENT_STOCK`| 409 Conflict | Fragrance variant is out of stock or requested quantity exceeds available inventory. |
| `PAYMENT_FAILED` | 400 Bad Request | Payment verification or gateway session initiation failed. |
| `INTERNAL_ERROR` | 500 Internal Server | Unhandled server exception (sanitized in production). |

---

## 3. Server Action Contracts

### 3.1 Cart & Inventory Mutations

#### `addToCartAction`
- **Trigger:** PDP "Add to Bag" interaction.
- **Input Schema:**
  ```typescript
  const AddToCartSchema = z.object({
    variantId: z.string().cuid(),
    quantity: z.number().int().min(1).max(5),
  });
  ```
- **Returns:** `ActionResult<{ cartId: string; totalItems: number; subtotalInr: number }>`
- **Behavior:** Validates variant availability; if quantity exceeds current stock, returns `INSUFFICIENT_STOCK`.

---

### 3.2 Checkout & Payment Initiation

#### `initiateCheckoutAction`
- **Trigger:** Checkout form submission ("Proceed to Payment").
- **Input Schema (Indian Customer & Address):**
  ```typescript
  const InitiateCheckoutSchema = z.object({
    customer: z.object({
      name: z.string().min(2, "Full name required"),
      email: z.string().email("Valid email required"),
      phone: z.string().regex(/^[6-9]\d{9}$/, "Valid 10-digit Indian mobile number required"),
    }),
    shippingAddress: z.object({
      addressLine1: z.string().min(5, "Address line 1 required"),
      addressLine2: z.string().optional(),
      city: z.string().min(2, "City required"),
      state: z.string().min(2, "State required"),
      pincode: z.string().regex(/^\d{6}$/, "Valid 6-digit Indian PIN code required"),
    }),
  });
  ```
- **Returns:**
  ```typescript
  ActionResult<{
    orderId: string;
    orderNumber: string;
    amountInr: number;
    gatewayOrderId: string; // e.g., Razorpay order_id
    currency: "INR";
  }>
  ```
- **Behavior:**
  1. Recalculates total price server-side against database inventory.
  2. Atomically locks or checks stock.
  3. Creates `PENDING_PAYMENT` order in PostgreSQL.
  4. Calls Payment Gateway API to create merchant order session.

#### `verifyPaymentAction`
- **Trigger:** Client-side gateway completion callback.
- **Input Schema:**
  ```typescript
  const VerifyPaymentSchema = z.object({
    orderId: z.string().cuid(),
    gatewayOrderId: z.string(),
    gatewayPaymentId: z.string(),
    gatewaySignature: z.string(),
  });
  ```
- **Returns:** `ActionResult<{ orderNumber: string; isConfirmed: boolean }>`
- **Behavior:** Verifies cryptographic signature using gateway secret key. If valid, marks order as `PAID` and triggers confirmation email.

---

### 3.3 Admin Catalog Mutations (Protected)

#### `createProductAction` / `updateProductAction`
- **Protection:** Requires active session with role `ADMIN`.
- **Input Schema:**
  ```typescript
  const ProductMutationSchema = z.object({
    name: z.string().min(3),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    categoryId: z.string().cuid(),
    productType: z.enum(["PERFUME", "OUD_BAKHOOR", "CHARCOAL", "ACCESSORY"]),
    tagline: z.string().max(120),
    description: z.string().min(20),
    olfactoryFamily: z.enum(["ORIENTAL", "WOODY", "FLORAL", "FRESH", "AMBER", "GOURMAND"]).optional(),
    concentration: z.enum(["EXTRAIT_DE_PARFUM", "EAU_DE_PARFUM", "ATTAR_OIL"]).optional(),
    longevity: z.string().optional(),
    sillage: z.string().optional(),
    specifications: z.record(z.string(), z.string()).optional(),
    notes: z.array(z.object({
      noteId: z.string().cuid(),
      tier: z.enum(["TOP", "HEART", "BASE"]),
    })).default([]),
    variants: z.array(z.object({
      sku: z.string().min(3),
      label: z.string().min(1),
      unitType: z.enum(["ML", "GRAMS", "TOLA", "COUNT", "PIECE"]),
      unitValue: z.number().positive(),
      priceInr: z.number().positive(),
      stockQuantity: z.number().int().nonnegative(),
    })).min(1),
    images: z.array(z.object({
      publicId: z.string(),
      secureUrl: z.string().url(),
      altText: z.string(),
      isPrimary: z.boolean(),
    })),
  });
  ```
- **Returns:** `ActionResult<{ productId: string; slug: string }>`

---

## 4. Route Handler Contracts

### 4.1 Payment Gateway Webhook
- **Endpoint:** `POST /api/webhooks/payment`
- **Authentication:** HMAC signature header verification (e.g., `X-Razorpay-Signature`).
- **Payload:** Raw JSON payload from payment gateway.
- **Processing Logic:**
  - Validates webhook signature against `PAYMENT_GATEWAY_WEBHOOK_SECRET`.
  - Handles `payment.captured` / `order.paid` events.
  - Idempotently updates `Order.status = "PAID"`.
  - Dispatches customer notification email via Resend.
- **HTTP Response:**
  - `200 OK` on successful handling.
  - `400 Bad Request` if signature verification fails.

### 4.2 Cloudinary Signed Upload Token
- **Endpoint:** `POST /api/media/sign`
- **Authentication:** Admin session required.
- **Payload:** `{ folder: "rudhaif/products", timestamp: number }`
- **Returns:** `{ signature: string; timestamp: number; apiKey: string }`
- **Behavior:** Signs parameters server-side so client can upload directly to Cloudinary without exposing secret keys.
