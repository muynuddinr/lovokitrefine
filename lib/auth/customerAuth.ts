import { jwtVerify, SignJWT } from "jose";

export const CUSTOMER_COOKIE_NAME = "lovokit_customer_session";

export interface CustomerSessionPayload {
  sub: string;
  email: string;
  role: string;
  customerNumber: string;
  tokenVersion: number;
  avatarUrl?: string;
}

export interface CustomerProfile {
  id: string;
  customer_number: string;
  full_name: string;
  email: string;
  auth_provider: string;
  avatar_url?: string | null;
  company_name: string | null;
  phone_number: string | null;
  role: string;
  address_line_1: string | null;
  address_line_2: string | null;
  address_line_3: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pincode: string | null;
  gst_number: string | null;
  email_verified: boolean;
  last_login_at: string | null;
  created_at: string;
}

function getJwtSecretBytes(): Uint8Array {
  if (typeof window !== "undefined") {
    throw new Error("JWT secret must not be accessed in browser code.");
  }
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Missing JWT_SECRET server environment variable.");
  }
  return new TextEncoder().encode(secret);
}

export async function createCustomerSessionToken(
  payload: CustomerSessionPayload,
  remember = true
): Promise<string> {
  const expiry = remember ? "14d" : "1d";
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    customerNumber: payload.customerNumber,
    tokenVersion: payload.tokenVersion,
    ...(payload.avatarUrl ? { avatarUrl: payload.avatarUrl } : {}),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(expiry)
    .sign(getJwtSecretBytes());
}

export async function verifyCustomerSessionToken(
  token: string | undefined | null
): Promise<CustomerSessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes());
    if (!payload.sub || typeof payload.email !== "string") return null;
    return {
      sub: payload.sub,
      email: payload.email,
      role: typeof payload.role === "string" ? payload.role : "customer",
      customerNumber:
        typeof payload.customerNumber === "string" ? payload.customerNumber : "",
      tokenVersion:
        typeof payload.tokenVersion === "number" ? payload.tokenVersion : 1,
      avatarUrl:
        typeof payload.avatarUrl === "string" ? payload.avatarUrl : undefined,
    };
  } catch {
    return null;
  }
}

export function sanitizeCustomerRow(
  row: Record<string, unknown>,
  avatarUrl?: string | null
): CustomerProfile {
  return {
    id: String(row.id || ""),
    customer_number: String(row.customer_number || ""),
    full_name: String(row.full_name || ""),
    email: String(row.email || ""),
    auth_provider: String(row.auth_provider || "google"),
    avatar_url: avatarUrl ?? (row.avatar_url ? String(row.avatar_url) : null),
    company_name: row.company_name ? String(row.company_name) : null,
    phone_number: row.phone_number ? String(row.phone_number) : null,
    role: String(row.role || "customer"),
    address_line_1: row.address_line_1 ? String(row.address_line_1) : null,
    address_line_2: row.address_line_2 ? String(row.address_line_2) : null,
    address_line_3: row.address_line_3 ? String(row.address_line_3) : null,
    city: row.city ? String(row.city) : null,
    state: row.state ? String(row.state) : null,
    country: row.country ? String(row.country) : null,
    pincode: row.pincode ? String(row.pincode) : null,
    gst_number: row.gst_number ? String(row.gst_number) : null,
    email_verified: Boolean(row.email_verified),
    last_login_at: row.last_login_at ? String(row.last_login_at) : null,
    created_at: String(row.created_at || ""),
  };
}
