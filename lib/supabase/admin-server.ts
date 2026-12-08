import type {
  ActivityLogEntry,
  AdminBrand,
  AdminCartRecord,
  AdminCategory,
  AdminCoupon,
  AdminCustomer,
  AdminDeliveryRecord,
  AdminEnquiry,
  AdminOrder,
  AdminOrderItem,
  AdminProduct,
  AdminReturnRequest,
  AdminReviewRecord,
  AdminSettingsState,
  AdminSubcategory,
  AdminSupportTicket,
  AdminUserRecord,
  AdminWishlistRecord,
  HomepageBanner,
  ImportHistoryEntry,
  InventoryLogEntry,
  NewsletterSubscriber,
  OrderStatus,
  PaymentStatus,
  WebsiteSectionConfig,
} from "@/lib/types/admin";
import { fetchUncachedAdminCatalog } from "./catalogueServer";
import { getSupabaseAdminClient } from "./clients";

export const DEFAULT_ADMIN_SETTINGS: AdminSettingsState = {
  storeName: "LOVOKIT",
  supportEmail: "sales@lovosis.in",
  supportPhone: "",
  address: "",
  defaultGstRate: 18,
  companyGstin: "",
  freeShippingThreshold: 10000,
  standardShippingFee: 0,
  razorpayMode: "Live",
  enablePoCheckout: true,
  notifyNewOrders: true,
  notifyLowStock: true,
  notifyEnquiries: true,
  require2FaForAdmins: false,
  announcementText: "Authorized Industrial Partner: OWON · MATRIX · Lovosis",
};

export const DEFAULT_WEBSITE_SECTIONS: WebsiteSectionConfig[] = [
  {
    id: "sec-hero",
    key: "editorial_hero",
    label: "Editorial Hero & Flagship Spotlight",
    description: "Main above-the-fold hero with flagship instrument spotlight.",
    enabled: true,
  },
  {
    id: "sec-cats",
    key: "shop_by_category",
    label: "Shop by Category Grid",
    description: "Instrumentation taxonomy cards populated from Supabase categories.",
    enabled: true,
  },
  {
    id: "sec-featured",
    key: "featured_instruments",
    label: "Featured Instruments",
    description: "Featured bench instruments showcase.",
    enabled: true,
  },
  {
    id: "sec-bestsellers",
    key: "best_sellers",
    label: "Best Sellers Across Indian Labs",
    description: "Horizontal spec cards for top instruments.",
    enabled: true,
  },
  {
    id: "sec-brands",
    key: "featured_brands",
    label: "Featured Instrumentation Brands",
    description: "Authorized OEM partners strip.",
    enabled: true,
  },
  {
    id: "sec-solutions",
    key: "industry_solutions",
    label: "Industry Solutions Showcase",
    description: "R&D, EV Power, Academic & QA workflows.",
    enabled: true,
  },
];

function safeParseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeOrderStatus(status: string | null): OrderStatus {
  const s = (status || "").toLowerCase();
  if (s === "delivered" || s === "completed") return "Delivered";
  if (s === "dispatched" || s === "shipped" || s === "in_transit")
    return "Shipped";
  if (s === "confirmed") return "Confirmed";
  if (s === "processing" || s === "packed") return "Processing";
  if (s === "cancelled" || s === "canceled") return "Cancelled";
  if (s === "refunded") return "Refunded";
  return "New";
}

function normalizePaymentStatus(status: string | null): PaymentStatus {
  const s = (status || "").toLowerCase();
  if (s === "paid" || s === "captured" || s === "completed") return "Paid";
  if (s === "failed") return "Failed";
  if (s === "refunded") return "Refunded";
  return "Pending";
}

function normalizeDeliveryStatus(
  status: string | null
): AdminDeliveryRecord["shippingStatus"] {
  const s = (status || "").toLowerCase();
  if (s === "delivered") return "Delivered";
  if (s === "out_for_delivery" || s === "out for delivery")
    return "Out for Delivery";
  if (s === "dispatched" || s === "shipped" || s === "in_transit")
    return "In Transit";
  if (s === "picked_up" || s === "picked up") return "Picked Up";
  return "Packed";
}

export interface LiveAdminWorkspacePayload {
  brands: AdminBrand[];
  categories: AdminCategory[];
  subcategories: AdminSubcategory[];
  products: AdminProduct[];
  orders: AdminOrder[];
  deliveries: AdminDeliveryRecord[];
  returns: AdminReturnRequest[];
  carts: AdminCartRecord[];
  wishlists: AdminWishlistRecord[];
  customers: AdminCustomer[];
  adminUsers: AdminUserRecord[];
  enquiries: AdminEnquiry[];
  subscribers: NewsletterSubscriber[];
  reviews: AdminReviewRecord[];
  tickets: AdminSupportTicket[];
  importHistory: ImportHistoryEntry[];
  inventoryLogs: InventoryLogEntry[];
  activityLogs: ActivityLogEntry[];
  coupons: AdminCoupon[];
  banners: HomepageBanner[];
  sections: WebsiteSectionConfig[];
  settings: AdminSettingsState;
  source: "supabase";
}

export async function fetchLiveAdminWorkspace(): Promise<LiveAdminWorkspacePayload> {
  const catalog = await fetchUncachedAdminCatalog();
  const admin = getSupabaseAdminClient();
  const productById = new Map(catalog.adminProducts.map((p) => [p.id, p]));
  const brandById = new Map(catalog.adminBrands.map((b) => [b.id, b]));

  const [
    customersRes,
    ordersRes,
    deliveriesRes,
    returnsRes,
    cartRes,
    wishlistRes,
    inquiriesRes,
    repliesRes,
    newsletterRes,
    reviewsRes,
    ticketsRes,
    ticketMsgsRes,
    syncLogsRes,
    logsRes,
    settingsRes,
  ] = await Promise.all([
    admin
      .from("customers")
      .select(
        "id, customer_number, full_name, email, phone_number, company_name, role, address_line_1, address_line_2, city, state, pincode, gst_number, locked_until, last_login_at, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("deliveries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("returns")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    admin
      .from("cart")
      .select("id,customer_id,product_id,quantity,saved_for_later,updated_at,created_at")
      .order("updated_at", { ascending: false })
      .limit(1000),
    admin
      .from("wishlist")
      .select("id,customer_id,product_id,updated_at,created_at")
      .order("updated_at", { ascending: false })
      .limit(1000),
    admin
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    admin
      .from("contact_replies")
      .select("contact_message_id,reply,created_at")
      .order("created_at", { ascending: false })
      .limit(500),
    admin
      .from("newsletter")
      .select("id,newsletter_ref,email,active,created_at,updated_at")
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    admin
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    admin
      .from("support_messages")
      .select("ticket_id,sender_type,message,created_at")
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("catalog_sync_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300),
    admin
      .from("security_audit_logs")
      .select("id,actor_email,event_type,details,created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    admin.from("settings").select("key,value"),
  ]);

  const rawCustomers = (customersRes.data || []) as Record<string, unknown>[];
  const rawOrders = (ordersRes.data || []) as Record<string, unknown>[];

  const customerMap = new Map<string, Record<string, unknown>>();
  for (const c of rawCustomers) {
    customerMap.set(String(c.id), c);
  }

  const orderStatsByCustomer = new Map<
    string,
    { count: number; total: number }
  >();
  for (const o of rawOrders) {
    const cid = String(o.customer_id || "");
    if (!cid) continue;
    const prev = orderStatsByCustomer.get(cid) || { count: 0, total: 0 };
    orderStatsByCustomer.set(cid, {
      count: prev.count + 1,
      total: prev.total + Number(o.total_amount || 0),
    });
  }

  const customers: AdminCustomer[] = rawCustomers
    .filter((c) => String(c.role || "").toLowerCase() !== "admin")
    .map((c) => {
      const id = String(c.id);
      const stats = orderStatsByCustomer.get(id) || { count: 0, total: 0 };
      const addrLine = [c.address_line_1, c.address_line_2]
        .filter(Boolean)
        .join(", ");
      const cityPin = [c.city, c.state, c.pincode].filter(Boolean).join(", ");
      const isSuspended = Boolean(
        c.locked_until && new Date(String(c.locked_until)) > new Date()
      );
      return {
        id,
        name: String(c.full_name || c.email || "Customer"),
        email: String(c.email || ""),
        phone: String(c.phone_number || ""),
        organization: String(c.company_name || "Individual Buyer"),
        gstin: c.gst_number ? String(c.gst_number) : undefined,
        registeredAt: String(c.created_at || new Date().toISOString()),
        status: isSuspended
          ? "Suspended"
          : stats.total >= 50000
            ? "VIP B2B"
            : "Active",
        totalOrders: stats.count,
        totalSpent: stats.total,
        addresses: addrLine
          ? [
              {
                id: `addr-${id}`,
                label: "Primary Address",
                line: addrLine,
                cityStatePin: cityPin,
                isDefault: true,
              },
            ]
          : [],
      };
    });

  const adminUsers: AdminUserRecord[] = rawCustomers
    .filter((c) => String(c.role || "").toLowerCase() === "admin")
    .map((c) => {
      const isSuspended = Boolean(
        c.locked_until && new Date(String(c.locked_until)) > new Date()
      );
      return {
        id: String(c.id),
        name: String(c.full_name || "Administrator"),
        email: String(c.email || ""),
        role: "Super Admin",
        status: isSuspended ? "Suspended" : "Active",
        lastActive: c.last_login_at
          ? new Date(String(c.last_login_at)).toLocaleString("en-IN")
          : "Never logged in",
      };
    });

  const orders: AdminOrder[] = rawOrders.map((o) => {
    const cid = String(o.customer_id || "");
    const cust = customerMap.get(cid);
    const addrObj = (o.shipping_address || {}) as Record<string, unknown>;
    const rawItems = Array.isArray(o.items) ? o.items : [];
    const items: AdminOrderItem[] = rawItems.map(
      (it: Record<string, unknown>) => {
        const pid = String(it.productId || it.product_id || "");
        const matchedProd = productById.get(pid);
        return {
          productId: pid || String(it.slug || Math.random()),
          name: String(it.name || matchedProd?.name || "Instrument"),
          modelNumber: String(
            matchedProd?.modelNumber || it.slug || it.name || "-"
          ),
          sku: String(matchedProd?.sku || it.slug || pid.slice(0, 8)),
          quantity: Number(it.quantity || 1),
          unitPrice: Number(it.price || matchedProd?.price || 0),
          imageUrl: String(it.image || matchedProd?.images[0] || ""),
        };
      }
    );

    const shippingStr =
      [
        addrObj.addressLine1,
        addrObj.addressLine2,
        addrObj.city,
        addrObj.state,
        addrObj.pincode,
      ]
        .filter(Boolean)
        .join(", ") || "On file";

    return {
      id: String(o.id),
      orderNumber: String(o.order_number || o.order_id || o.id),
      createdAt: String(o.created_at || new Date().toISOString()),
      customerId: cid,
      customerName: String(
        addrObj.fullName || cust?.full_name || "Customer"
      ),
      customerEmail: String(cust?.email || ""),
      customerPhone: String(addrObj.phone || cust?.phone_number || ""),
      organization: o.company_name
        ? String(o.company_name)
        : addrObj.companyName
          ? String(addrObj.companyName)
          : cust?.company_name
            ? String(cust.company_name)
            : undefined,
      gstin: o.gst_number
        ? String(o.gst_number)
        : addrObj.gstNumber
          ? String(addrObj.gstNumber)
          : undefined,
      shippingAddress: shippingStr,
      billingAddress: shippingStr,
      paymentMethod: String(o.payment_method || "razorpay").toUpperCase(),
      paymentStatus: normalizePaymentStatus(
        o.payment_status ? String(o.payment_status) : null
      ),
      orderStatus: normalizeOrderStatus(o.status ? String(o.status) : null),
      subtotal: Number(o.subtotal_amount || o.total_amount || 0),
      gstAmount: Number(o.tax_amount || 0),
      shippingFee: Number(o.shipping_amount || 0),
      totalAmount: Number(o.total_amount || 0),
      trackingNumber: o.tracking_number ? String(o.tracking_number) : undefined,
      carrier: o.partner ? String(o.partner) : undefined,
      items,
      timeline: [
        {
          title: `Order ${String(o.status || "logged").toUpperCase()}`,
          timestamp: String(o.created_at || new Date().toISOString()),
          note: `Payment: ${String(o.payment_status || "pending")}`,
        },
      ],
    };
  });

  const deliveries: AdminDeliveryRecord[] = (
    (deliveriesRes.data || []) as Record<string, unknown>[]
  ).map((d) => {
    const cid = String(d.customer_id || "");
    const cust = customerMap.get(cid);
    const addrObj = (d.shipping_address || {}) as Record<string, unknown>;
    const rawAwb = d.awb && String(d.awb) !== "null" ? String(d.awb) : "-";
    return {
      id: String(d.id),
      orderNumber: String(d.delivery_number || d.order_id || d.id),
      customerName: String(addrObj.fullName || cust?.full_name || "Customer"),
      destination:
        [addrObj.city, addrObj.state, addrObj.pincode]
          .filter(Boolean)
          .join(", ") || "India",
      carrier: String(d.partner || "Unassigned"),
      trackingNumber: rawAwb,
      shippingStatus: normalizeDeliveryStatus(
        d.status ? String(d.status) : null
      ),
      estimatedDelivery: d.updated_at
        ? new Date(String(d.updated_at)).toLocaleDateString("en-IN")
        : "TBD",
      timeline: [
        {
          stage: String(d.status || "preparing"),
          location: String(addrObj.city || "Dispatch Center"),
          time: String(d.updated_at || d.created_at || ""),
        },
      ],
    };
  });

  const returns: AdminReturnRequest[] = (
    (returnsRes.data || []) as Record<string, unknown>[]
  ).map((r) => {
    const cid = String(r.customer_id || "");
    const cust = customerMap.get(cid);
    const st = String(r.status || "Requested");
    const rf = String(r.refund_status || "Pending");
    return {
      id: String(r.id),
      returnNumber: String(r.return_number || r.id),
      orderNumber: String(r.order_id || "-"),
      customerName: String(cust?.full_name || "Customer"),
      productName: String(r.product_name || "Instrument"),
      modelNumber: String(r.product_id || "-"),
      reason: String(r.request_reason || "-"),
      returnStatus:
        st === "Approved" || st === "Received" || st === "Rejected"
          ? st
          : "Requested",
      refundStatus:
        rf === "Initiated" || rf === "Refunded" || rf === "Not Applicable"
          ? rf
          : "Pending",
      amount: Number(r.refund_amount || 0),
      createdAt: String(r.created_at || new Date().toISOString()),
    };
  });

  const cartGrouped = new Map<string, AdminCartRecord>();
  for (const row of (cartRes.data || []) as Record<string, unknown>[]) {
    if (row.saved_for_later) continue;
    const cid = String(row.customer_id || "");
    const pid = String(row.product_id || "");
    const qty = Number(row.quantity || 1);
    const cust = customerMap.get(cid);
    const prod = productById.get(pid);
    if (!cid || !prod) continue;
    const existing = cartGrouped.get(cid) || {
      id: `cart-${cid}`,
      customerName: String(cust?.full_name || "Customer"),
      customerEmail: String(cust?.email || ""),
      organization: String(cust?.company_name || "-"),
      items: [],
      cartValue: 0,
      lastUpdated: String(row.updated_at || row.created_at || ""),
    };
    const unitPrice = prod.price ?? 0;
    existing.items.push({
      productName: prod.name,
      modelNumber: prod.modelNumber || prod.name,
      quantity: qty,
      unitPrice,
    });
    existing.cartValue += unitPrice * qty;
    cartGrouped.set(cid, existing);
  }
  const carts = Array.from(cartGrouped.values());

  const wishlistGrouped = new Map<string, AdminWishlistRecord>();
  for (const row of (wishlistRes.data || []) as Record<string, unknown>[]) {
    const cid = String(row.customer_id || "");
    const pid = String(row.product_id || "");
    const cust = customerMap.get(cid);
    const prod = productById.get(pid);
    if (!cid || !prod) continue;
    const existing = wishlistGrouped.get(cid) || {
      id: `wl-${cid}`,
      customerName: String(cust?.full_name || "Customer"),
      organization: String(cust?.company_name || "-"),
      products: [],
      updatedAt: String(row.updated_at || row.created_at || ""),
    };
    existing.products.push({
      name: prod.name,
      modelNumber: prod.modelNumber || prod.name,
      price: prod.price ?? 0,
    });
    wishlistGrouped.set(cid, existing);
  }
  const wishlists = Array.from(wishlistGrouped.values());

  const replyByMsgId = new Map<string, string>();
  for (const rep of (repliesRes.data || []) as Record<string, unknown>[]) {
    const mid = String(rep.contact_message_id || "");
    if (mid && !replyByMsgId.has(mid)) {
      replyByMsgId.set(mid, String(rep.reply || ""));
    }
  }

  const enquiries: AdminEnquiry[] = (
    (inquiriesRes.data || []) as Record<string, unknown>[]
  ).map((m) => {
    const s = String(m.status || "").toLowerCase();
    const status: AdminEnquiry["status"] =
      s === "replied" || s === "quoted"
        ? "Quoted"
        : s === "read" || s === "in review"
          ? "In Review"
          : s === "closed"
            ? "Closed"
            : "New";
    return {
      id: String(m.id),
      reference: String(m.contact_number || m.id),
      type: "Product Enquiry",
      name: String(m.full_name || ""),
      email: String(m.email || ""),
      phone: String(m.phone_number || ""),
      organization: "",
      subject: String(m.subject || "Enquiry"),
      message: String(m.message || ""),
      status,
      adminNotes: replyByMsgId.get(String(m.id)) || "",
      createdAt: String(m.created_at || new Date().toISOString()),
    };
  });

  const subscribers: NewsletterSubscriber[] = (
    (newsletterRes.data || []) as Record<string, unknown>[]
  ).map((n) => ({
    id: String(n.id),
    email: String(n.email || ""),
    source: String(n.newsletter_ref || "Storefront"),
    subscribedAt: String(n.created_at || new Date().toISOString()),
    status: n.active === false ? "Unsubscribed" : "Active",
  }));

  const reviews: AdminReviewRecord[] = (
    (reviewsRes.data || []) as Record<string, unknown>[]
  ).map((r) => {
    const prod = productById.get(String(r.product_id || ""));
    const st = String(r.status || "pending").toLowerCase();
    return {
      id: String(r.id),
      productName: prod?.name || "Instrument",
      modelNumber: prod?.modelNumber || "-",
      customerName: String(r.full_name || "Customer"),
      organization: "",
      rating: Number(r.rating || 5),
      title: `Rating ${Number(r.rating || 5)}/5`,
      comment: String(r.message || ""),
      verifiedPurchase: Boolean(r.customer_id),
      status:
        st === "published" || st === "approved"
          ? "Published"
          : st === "hidden" || st === "rejected"
            ? "Hidden"
            : "Pending",
      createdAt: String(r.created_at || new Date().toISOString()),
    };
  });

  const lastReplyByTicket = new Map<string, string>();
  for (const msg of (ticketMsgsRes.data || []) as Record<string, unknown>[]) {
    const tid = String(msg.ticket_id || "");
    if (tid && !lastReplyByTicket.has(tid)) {
      lastReplyByTicket.set(tid, String(msg.message || ""));
    }
  }

  const tickets: AdminSupportTicket[] = (
    (ticketsRes.data || []) as Record<string, unknown>[]
  ).map((t) => {
    const cust = customerMap.get(String(t.customer_id || ""));
    const st = String(t.status || "open").toLowerCase();
    const rawCat = String(t.category || "");
    const category: AdminSupportTicket["category"] =
      rawCat === "Warranty / RMA" ||
      rawCat === "Billing & GST" ||
      rawCat === "Delivery"
        ? rawCat
        : "Technical Support";
    return {
      id: String(t.id),
      ticketNumber: String(t.ticket_number || t.id),
      customerName: String(cust?.full_name || "Customer"),
      email: String(cust?.email || ""),
      subject: String(t.subject || "Support Ticket"),
      category,
      priority:
        String(t.priority || "Medium") === "High"
          ? "High"
          : String(t.priority || "Medium") === "Low"
            ? "Low"
            : "Medium",
      status:
        st === "resolved"
          ? "Resolved"
          : st === "closed"
            ? "Closed"
            : st === "in progress" || st === "in_progress"
              ? "In Progress"
              : "Open",
      assignee: "LOVOKIT Support",
      lastReply: lastReplyByTicket.get(String(t.id)) || "Awaiting response.",
      updatedAt: String(t.updated_at || t.created_at || ""),
    };
  });

  const importHistory: ImportHistoryEntry[] = (
    (syncLogsRes.data || []) as Record<string, unknown>[]
  ).map((log) => {
    const det =
      log.details && typeof log.details === "object"
        ? (log.details as Record<string, unknown>)
        : {};
    const bName =
      typeof det.brandName === "string"
        ? det.brandName
        : log.brand_id
          ? brandById.get(String(log.brand_id))?.name
          : undefined;
    const rawType = String(det.type || "Product URL");
    const type: ImportHistoryEntry["type"] =
      rawType === "Price Excel" ||
      rawType === "Category Importer" ||
      rawType === "Subcategory Importer"
        ? rawType
        : "Product URL";
    const rawStatus = String(log.status || "Completed").toLowerCase();
    const status: ImportHistoryEntry["status"] =
      rawStatus === "failed"
        ? "Failed"
        : rawStatus === "partial"
          ? "Partial"
          : "Completed";

    return {
      id: String(log.id),
      type,
      sourceLabel: String(det.sourceLabel || "Catalogue Sync"),
      brandName: bName,
      categoryName:
        typeof det.categoryName === "string" ? det.categoryName : undefined,
      subcategoryName:
        typeof det.subcategoryName === "string" ? det.subcategoryName : undefined,
      totalProcessed: Number(log.files_found ?? 0),
      importedCount:
        Number(log.files_uploaded ?? 0) + Number(log.files_updated ?? 0),
      skippedCount: Number(log.files_unchanged ?? 0),
      failedCount: Number(log.files_failed ?? 0),
      status,
      actor: String(det.actor || "Administrator"),
      timestamp: String(log.created_at || log.started_at || new Date().toISOString()),
      notes: typeof det.notes === "string" ? det.notes : "",
    };
  });

  const rawLogs = (logsRes.data || []) as Record<string, unknown>[];

  const activityLogs: ActivityLogEntry[] = rawLogs.map((l) => ({
    id: String(l.id),
    actor: String(l.actor_email || "system@lovokit.com"),
    role: "Admin",
    action: String(l.event_type || "EVENT"),
    module: "Security & Audit",
    target:
      l.details && typeof l.details === "object"
        ? JSON.stringify(l.details).slice(0, 100)
        : "-",
    timestamp: String(l.created_at || new Date().toISOString()),
  }));

  const inventoryLogs: InventoryLogEntry[] = rawLogs
    .filter((l) => String(l.event_type || "") === "INVENTORY_ADJUSTED")
    .map((l) => {
      const det =
        l.details && typeof l.details === "object"
          ? (l.details as Record<string, unknown>)
          : {};
      return {
        id: String(l.id),
        productId: String(det.productId || ""),
        productName: String(det.productName || "Instrument"),
        sku: String(det.sku || "N/A"),
        delta: Number(det.delta ?? 0),
        previousQty: Number(det.previousQty ?? 0),
        newQty: Number(det.newQty ?? 0),
        reason: String(det.reason || "Inventory adjustment"),
        actor: String(l.actor_email || "Admin"),
        timestamp: String(l.created_at || new Date().toISOString()),
      };
    });

  const settingsMap = new Map(
    ((settingsRes.data || []) as { key: string; value: string }[]).map((s) => [
      s.key,
      s.value,
    ])
  );

  const settings: AdminSettingsState = {
    storeName: settingsMap.get("storeName") || DEFAULT_ADMIN_SETTINGS.storeName,
    supportEmail:
      settingsMap.get("supportEmail") || DEFAULT_ADMIN_SETTINGS.supportEmail,
    supportPhone:
      settingsMap.get("supportPhone") || DEFAULT_ADMIN_SETTINGS.supportPhone,
    address: settingsMap.get("address") || DEFAULT_ADMIN_SETTINGS.address,
    defaultGstRate: Number(
      settingsMap.get("defaultGstRate") ?? DEFAULT_ADMIN_SETTINGS.defaultGstRate
    ),
    companyGstin:
      settingsMap.get("companyGstin") || DEFAULT_ADMIN_SETTINGS.companyGstin,
    freeShippingThreshold: Number(
      settingsMap.get("freeShippingThreshold") ??
        DEFAULT_ADMIN_SETTINGS.freeShippingThreshold
    ),
    standardShippingFee: Number(
      settingsMap.get("standardShippingFee") ??
        DEFAULT_ADMIN_SETTINGS.standardShippingFee
    ),
    razorpayMode:
      settingsMap.get("razorpayMode") === "Test" ? "Test" : "Live",
    enablePoCheckout:
      settingsMap.get("enablePoCheckout") !== undefined
        ? settingsMap.get("enablePoCheckout") === "true"
        : DEFAULT_ADMIN_SETTINGS.enablePoCheckout,
    notifyNewOrders:
      settingsMap.get("notifyNewOrders") !== undefined
        ? settingsMap.get("notifyNewOrders") === "true"
        : DEFAULT_ADMIN_SETTINGS.notifyNewOrders,
    notifyLowStock:
      settingsMap.get("notifyLowStock") !== undefined
        ? settingsMap.get("notifyLowStock") === "true"
        : DEFAULT_ADMIN_SETTINGS.notifyLowStock,
    notifyEnquiries:
      settingsMap.get("notifyEnquiries") !== undefined
        ? settingsMap.get("notifyEnquiries") === "true"
        : DEFAULT_ADMIN_SETTINGS.notifyEnquiries,
    require2FaForAdmins:
      settingsMap.get("require2FaForAdmins") === "true",
    announcementText:
      settingsMap.get("announcementText") ||
      DEFAULT_ADMIN_SETTINGS.announcementText,
  };

  const coupons = safeParseJson<AdminCoupon[]>(
    settingsMap.get("coupons_json"),
    []
  );
  const banners = safeParseJson<HomepageBanner[]>(
    settingsMap.get("banners_json"),
    []
  );
  const sections = safeParseJson<WebsiteSectionConfig[]>(
    settingsMap.get("sections_json"),
    DEFAULT_WEBSITE_SECTIONS
  );

  return {
    brands: catalog.adminBrands,
    categories: catalog.adminCategories,
    subcategories: catalog.adminSubcategories,
    products: catalog.adminProducts,
    orders,
    deliveries,
    returns,
    carts,
    wishlists,
    customers,
    adminUsers,
    enquiries,
    subscribers,
    reviews,
    tickets,
    importHistory,
    inventoryLogs,
    activityLogs,
    coupons,
    banners,
    sections,
    settings,
    source: "supabase",
  };
}
