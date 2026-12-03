import crypto from "crypto";
import { auth } from "@/lib/auth";

/**
 * Authorize requests coming from the Rudhaif Admin Mobile App via
 * `Authorization: Bearer <ADMIN_API_SECRET>` (or an authenticated ADMIN session).
 */
export async function authorizeAdminRequest(req: Request): Promise<boolean> {
  const secret = process.env.ADMIN_API_SECRET;
  const authHeader = req.headers.get("authorization");

  if (secret && authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice("Bearer ".length).trim();
    if (token.length === secret.length) {
      return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(secret));
    }
    return false;
  }

  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  return Boolean(session?.user && (role === "ADMIN" || role === "FULFILLMENT"));
}

