import bcrypt from "bcryptjs";
import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

export const ADMIN_COOKIE_NAME = "lovokit_admin_session";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "Super Admin" | "Admin" | "Product Manager" | "Order Manager" | "Support Staff";
  tokenVersion?: number;
}

export interface AdminAuthResult {
  ok: boolean;
  status: number;
  error?: string;
  session?: AdminSessionPayload;
}

function getSigningKey(): Uint8Array {
  const secret = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Missing ADMIN_JWT_SECRET or JWT_SECRET environment variable.");
  }
  return new TextEncoder().encode(secret);
}

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

async function logAdminSecurityEvent(params: {
  customerId?: string | null;
  actorEmail: string;
  eventType: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  details?: Record<string, unknown>;
}) {
  try {
    const admin = getSupabaseAdminClient();
    await admin.from("security_audit_logs").insert({
      customer_id: params.customerId ?? null,
      actor_email: params.actorEmail,
      event_type: params.eventType,
      ip_address: params.ipAddress ?? null,
      user_agent: params.userAgent ?? null,
      details: params.details ?? {},
      created_at: new Date().toISOString(),
    });
  } catch {
    // Non-blocking audit logging
  }
}

/**
 * Authenticates an administrator against the production Supabase `customers` table
 * (`role = 'admin'`) using bcrypt password hashing, with optional `.env.local`
 * `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH`/`ADMIN_PASSWORD` server-only support.
 */
export async function authenticateAdminCredentials(
  rawEmail: string,
  rawPassword: string,
  meta?: { ipAddress?: string | null; userAgent?: string | null }
): Promise<AdminAuthResult> {
  const email = rawEmail.trim().toLowerCase();
  const password = rawPassword;

  if (!email || !password) {
    return {
      ok: false,
      status: 400,
      error: "Email and password are required.",
    };
  }

  const nowIso = new Date().toISOString();

  try {
    const admin = getSupabaseAdminClient();
    const { data: user, error: queryError } = await admin
      .from("customers")
      .select(
        "id, full_name, email, password_hash, role, token_version, failed_login_attempts, locked_until"
      )
      .ilike("email", email)
      .limit(1)
      .maybeSingle();

    if (!queryError && user && String(user.role || "").toLowerCase() === "admin") {
      if (user.locked_until && new Date(String(user.locked_until)) > new Date()) {
        await logAdminSecurityEvent({
          customerId: String(user.id),
          actorEmail: email,
          eventType: "ADMIN_LOGIN_LOCKED",
          ipAddress: meta?.ipAddress,
          userAgent: meta?.userAgent,
          details: { locked_until: user.locked_until },
        });
        return {
          ok: false,
          status: 429,
          error: "Too many failed attempts. Administrator account is temporarily locked.",
        };
      }

      const hash = typeof user.password_hash === "string" ? user.password_hash : "";
      const passwordMatches = hash ? await bcrypt.compare(password, hash) : false;

      if (passwordMatches) {
        await admin
          .from("customers")
          .update({
            failed_login_attempts: 0,
            locked_until: null,
            last_login_at: nowIso,
            updated_at: nowIso,
          })
          .eq("id", user.id);

        await logAdminSecurityEvent({
          customerId: String(user.id),
          actorEmail: email,
          eventType: "ADMIN_LOGIN_SUCCESS",
          ipAddress: meta?.ipAddress,
          userAgent: meta?.userAgent,
          details: { portal: "admin", role: "Super Admin" },
        });

        return {
          ok: true,
          status: 200,
          session: {
            sub: String(user.id),
            email: String(user.email),
            name: String(user.full_name || "LOVOKIT Administrator"),
            role: "Super Admin",
            tokenVersion: Number(user.token_version || 1),
          },
        };
      }

      const nextFailed = Number(user.failed_login_attempts || 0) + 1;
      const shouldLock = nextFailed >= 5;
      const lockUntil = shouldLock
        ? new Date(Date.now() + 15 * 60 * 1000).toISOString()
        : null;

      await admin
        .from("customers")
        .update({
          failed_login_attempts: nextFailed,
          locked_until: lockUntil,
          updated_at: nowIso,
        })
        .eq("id", user.id);

      await logAdminSecurityEvent({
        customerId: String(user.id),
        actorEmail: email,
        eventType: "ADMIN_LOGIN_FAILED",
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        details: { reason: "invalid_password", attempts: nextFailed },
      });

      return {
        ok: false,
        status: 401,
        error: "Invalid administrator email or password.",
      };
    }
  } catch {
    // Fall through to explicit server environment check only if configured
  }

  // Optional explicit server environment credential override (never hardcoded)
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPasswordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const envPassword = process.env.ADMIN_PASSWORD;

  if (envEmail && safeEqualHex(sha256Hex(email), sha256Hex(envEmail))) {
    let matched = false;
    if (envPasswordHash) {
      matched = await bcrypt.compare(password, envPasswordHash);
    } else if (envPassword) {
      matched = safeEqualHex(sha256Hex(password), sha256Hex(envPassword));
    }

    if (matched) {
      await logAdminSecurityEvent({
        actorEmail: email,
        eventType: "ADMIN_LOGIN_SUCCESS",
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        details: { portal: "admin", source: "env" },
      });
      return {
        ok: true,
        status: 200,
        session: {
          sub: "admin-env-1",
          email: envEmail,
          name: "LOVOKIT Administrator",
          role: "Super Admin",
          tokenVersion: 1,
        },
      };
    }
  }

  await logAdminSecurityEvent({
    actorEmail: email,
    eventType: "ADMIN_LOGIN_FAILED",
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    details: { reason: "unauthorized_or_not_found" },
  });

  return {
    ok: false,
    status: 401,
    error: "Invalid administrator email or password.",
  };
}

export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
    tokenVersion: payload.tokenVersion ?? 1,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getSigningKey());
}

export async function verifyAdminToken(
  token: string | undefined
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSigningKey());
    if (
      typeof payload.sub === "string" &&
      typeof payload.email === "string" &&
      typeof payload.name === "string" &&
      typeof payload.role === "string"
    ) {
      return {
        sub: payload.sub,
        email: payload.email,
        name: payload.name,
        role: payload.role as AdminSessionPayload["role"],
        tokenVersion:
          typeof payload.tokenVersion === "number" ? payload.tokenVersion : 1,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Verifies admin session cookie and confirms the administrator row in Supabase
 * has not been revoked, locked, or downgraded.
 */
export async function requireAuthenticatedAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminToken(token);
  if (!session) return null;

  if (session.sub === "admin-env-1") {
    return session;
  }

  try {
    const admin = getSupabaseAdminClient();
    const { data: user } = await admin
      .from("customers")
      .select("id, email, full_name, role, token_version, locked_until")
      .eq("id", session.sub)
      .maybeSingle();

    if (!user || String(user.role || "").toLowerCase() !== "admin") {
      return null;
    }
    if (user.locked_until && new Date(String(user.locked_until)) > new Date()) {
      return null;
    }
    if (
      typeof session.tokenVersion === "number" &&
      Number(user.token_version || 1) !== session.tokenVersion
    ) {
      return null;
    }

    return {
      sub: String(user.id),
      email: String(user.email),
      name: String(user.full_name || session.name),
      role: session.role,
      tokenVersion: Number(user.token_version || 1),
    };
  } catch {
    return null;
  }
}
