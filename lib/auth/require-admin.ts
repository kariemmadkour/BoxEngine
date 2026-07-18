import { adminAuth } from "@/lib/firebase/admin";
import type { DecodedIdToken } from "firebase-admin/auth";

/** Verifies the request's Bearer token and checks the `admin` custom claim
 * — used by every API route that requires an admin-authenticated caller. */
export async function requireAdmin(request: Request): Promise<DecodedIdToken | null> {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return decoded.admin === true ? decoded : null;
  } catch {
    return null;
  }
}
