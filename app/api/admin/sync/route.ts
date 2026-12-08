import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAuthenticatedAdminSession } from "@/lib/auth/admin-session";
import { getSupabaseAdminClient } from "@/lib/supabase/clients";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function mapOrderStatusToDb(status: string): string {
  const s = status.toLowerCase();
  if (s === "delivered") return "delivered";
  if (s === "shipped") return "dispatched";
  if (s === "confirmed") return "confirmed";
  if (s === "processing") return "processing";
  if (s === "cancelled") return "cancelled";
  if (s === "refunded") return "refunded";
  return "pending";
}

function mapProductStatusToDb(status: unknown): "active" | "inactive" | "draft" {
  const s = String(status || "").trim().toLowerCase();
  if (s === "active" || s === "published") return "active";
  if (s === "draft") return "draft";
  return "inactive";
}

export async function POST(request: Request) {
  const session = await requireAuthenticatedAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { action?: string; payload?: Record<string, unknown> };
  try {
    body = (await request.json()) as {
      action?: string;
      payload?: Record<string, unknown>;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid sync payload." },
      { status: 400 }
    );
  }

  const action = body.action || "";
  const p = body.payload || {};
  const admin = getSupabaseAdminClient();
  const now = new Date().toISOString();

  const recordAudit = async (
    eventType: string,
    details: Record<string, unknown>
  ) => {
    try {
      await admin.from("security_audit_logs").insert({
        customer_id: session.sub === "admin-env-1" ? null : session.sub,
        actor_email: session.email,
        event_type: eventType,
        details,
        created_at: now,
      });
    } catch {
      // Non-blocking audit
    }
  };

  try {
    switch (action) {
      case "saveBrand": {
        const id = String(p.id || "");
        const rowData = {
          name: String(p.name || "").trim(),
          slug: String(p.slug || "").trim(),
          description: p.description ? String(p.description) : null,
          image_url: p.logoUrl ? String(p.logoUrl) : null,
          updated_at: now,
        };
        if (UUID_RE.test(id)) {
          const { error } = await admin.from("brands").update(rowData).eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        } else {
          const { error } = await admin
            .from("brands")
            .insert({ ...rowData, created_at: now });
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        }
        await recordAudit("BRAND_SAVED", { name: rowData.name, slug: rowData.slug });
        revalidateTag("catalog", "max");
        break;
      }

      case "deleteBrand": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          const { error } = await admin.from("brands").delete().eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
          await recordAudit("BRAND_DELETED", { id });
          revalidateTag("catalog", "max");
        }
        break;
      }

      case "saveCategory": {
        const id = String(p.id || "");
        const brandIds = Array.isArray(p.brandIds) ? p.brandIds : [];
        let brandId = String(brandIds[0] || "");
        if (!UUID_RE.test(brandId)) {
          const { data: firstBrand } = await admin
            .from("brands")
            .select("id")
            .limit(1)
            .maybeSingle();
          brandId = firstBrand?.id ? String(firstBrand.id) : "";
        }
        const rowData: Record<string, unknown> = {
          name: String(p.name || "").trim(),
          slug: String(p.slug || "").trim(),
          description: p.description ? String(p.description) : null,
          image_url: p.imageUrl ? String(p.imageUrl) : null,
          updated_at: now,
          ...(UUID_RE.test(brandId) ? { brand_id: brandId } : {}),
        };
        if (UUID_RE.test(id)) {
          const { error } = await admin
            .from("categories")
            .update(rowData)
            .eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        } else {
          const { error } = await admin
            .from("categories")
            .insert({ ...rowData, created_at: now });
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        }
        await recordAudit("CATEGORY_SAVED", { name: rowData.name, slug: rowData.slug });
        revalidateTag("catalog", "max");
        break;
      }

      case "deleteCategory": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          const { error } = await admin.from("categories").delete().eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
          await recordAudit("CATEGORY_DELETED", { id });
          revalidateTag("catalog", "max");
        }
        break;
      }

      case "saveSubcategory": {
        const id = String(p.id || "");
        const brandIds = Array.isArray(p.brandIds) ? p.brandIds : [];
        const brandId = String(brandIds[0] || "");
        const rowData: Record<string, unknown> = {
          category_id: String(p.categoryId || ""),
          name: String(p.name || "").trim(),
          slug: String(p.slug || "").trim(),
          description: p.description ? String(p.description) : null,
          image_url: p.imageUrl ? String(p.imageUrl) : null,
          updated_at: now,
          ...(UUID_RE.test(brandId) ? { brand_id: brandId } : {}),
        };
        if (UUID_RE.test(id)) {
          const { error } = await admin
            .from("subcategories")
            .update(rowData)
            .eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        } else {
          const { error } = await admin
            .from("subcategories")
            .insert({ ...rowData, created_at: now });
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        }
        await recordAudit("SUBCATEGORY_SAVED", {
          name: rowData.name,
          categoryId: rowData.category_id,
        });
        revalidateTag("catalog", "max");
        break;
      }

      case "deleteSubcategory": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          const { error } = await admin
            .from("subcategories")
            .delete()
            .eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
          await recordAudit("SUBCATEGORY_DELETED", { id });
          revalidateTag("catalog", "max");
        }
        break;
      }

      case "saveProduct": {
        const id = String(p.id || "");
        const images = Array.isArray(p.images)
          ? p.images.map(String).filter(Boolean)
          : [];
        const specs = Array.isArray(p.specifications)
          ? p.specifications.map((s: Record<string, unknown>) => ({
              name: String(s.label || ""),
              value: String(s.value || ""),
            }))
          : [];
        const qty = Number(p.stockQuantity ?? 10);
        const stockStatus =
          !p.inStock || qty <= 0
            ? "out-of-stock"
            : qty <= 5
              ? "low-stock"
              : "in-stock";
        const brandObj = (p.brand || {}) as Record<string, unknown>;
        const catObj = (p.category || {}) as Record<string, unknown>;
        const subObj = (p.subcategory || {}) as Record<string, unknown>;
        const docs = Array.isArray(p.documents)
          ? (p.documents as Record<string, unknown>[])
          : [];

        const rowData: Record<string, unknown> = {
          brand_id: UUID_RE.test(String(brandObj.id || ""))
            ? String(brandObj.id)
            : undefined,
          category_id: UUID_RE.test(String(catObj.id || ""))
            ? String(catObj.id)
            : undefined,
          subcategory_id: UUID_RE.test(String(subObj.id || ""))
            ? String(subObj.id)
            : undefined,
          name: String(p.modelNumber || p.name || "").trim(),
          slug: String(p.slug || "").trim(),
          price: p.price !== null && p.price !== undefined ? Number(p.price) : 0,
          mrp: p.compareAtPrice ? Number(p.compareAtPrice) : Number(p.price || 0),
          currency_code: "INR",
          stock_quantity: Number.isFinite(qty) ? qty : 0,
          stock_status: stockStatus,
          description: p.description ? String(p.description) : "",
          main_image_url: images[0] || null,
          hero_images: images,
          catalog_url: docs[0]?.url ? String(docs[0].url) : null,
          technical_specifications: specs,
          features: Array.isArray(p.keyFeatures) ? p.keyFeatures : [],
          status: mapProductStatusToDb(p.status),
          updated_at: now,
        };

        if (UUID_RE.test(id)) {
          const { error } = await admin
            .from("products")
            .update(rowData)
            .eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        } else {
          const { error } = await admin
            .from("products")
            .insert({ ...rowData, is_hot_deal: false, created_at: now });
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        }
        await recordAudit("PRODUCT_SAVED", { name: rowData.name, slug: rowData.slug });
        revalidateTag("catalog", "max");
        break;
      }

      case "deleteProduct": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          const { error } = await admin.from("products").delete().eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
          await recordAudit("PRODUCT_DELETED", { id });
          revalidateTag("catalog", "max");
        }
        break;
      }

      case "updateProductStatus": {
        const id = String(p.id || "");
        if (!UUID_RE.test(id)) {
          return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
        }
        const dbStatus = mapProductStatusToDb(p.status);
        const { error } = await admin
          .from("products")
          .update({ status: dbStatus, updated_at: now })
          .eq("id", id);
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        await recordAudit("PRODUCT_STATUS_UPDATED", { id, status: dbStatus });
        revalidateTag("catalog", "max");
        return NextResponse.json({ ok: true, action, id, status: dbStatus });
      }

      case "bulkUpdateProducts": {
        const ids = Array.from(
          new Set(
            Array.isArray(p.ids)
              ? p.ids.map(String).filter((x) => UUID_RE.test(x))
              : []
          )
        );
        if (ids.length === 0) {
          return NextResponse.json(
            { error: "No valid product IDs provided for bulk update." },
            { status: 400 }
          );
        }
        const dbStatus = mapProductStatusToDb(p.status);
        const CHUNK_SIZE = 50;
        const succeededIds: string[] = [];
        const errors: string[] = [];
        let failureCount = 0;

        for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
          const chunk = ids.slice(i, i + CHUNK_SIZE);
          const { data: updatedRows, error } = await admin
            .from("products")
            .update({ status: dbStatus, updated_at: now })
            .in("id", chunk)
            .select("id");

          if (error) {
            failureCount += chunk.length;
            errors.push(error.message);
          } else {
            const countUpdated = updatedRows?.length ?? chunk.length;
            for (const row of updatedRows ?? []) {
              if (row?.id) succeededIds.push(String(row.id));
            }
            if (countUpdated < chunk.length) {
              failureCount += chunk.length - countUpdated;
            }
          }
        }

        await recordAudit("PRODUCTS_BULK_STATUS", {
          requested: ids.length,
          succeeded: succeededIds.length,
          failed: failureCount,
          status: dbStatus,
        });
        revalidateTag("catalog", "max");
        return NextResponse.json({
          ok: failureCount === 0,
          action,
          status: dbStatus,
          successCount: succeededIds.length,
          failureCount,
          succeededIds,
          errors: errors.slice(0, 5),
        });
      }

      case "bulkDeleteProducts": {
        const ids = Array.from(
          new Set(
            Array.isArray(p.ids)
              ? p.ids.map(String).filter((x) => UUID_RE.test(x))
              : []
          )
        );
        if (ids.length === 0) {
          return NextResponse.json(
            { error: "No valid product IDs provided for bulk deletion." },
            { status: 400 }
          );
        }
        const CHUNK_SIZE = 50;
        let deletedCount = 0;
        let failureCount = 0;
        for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
          const chunk = ids.slice(i, i + CHUNK_SIZE);
          const { error } = await admin.from("products").delete().in("id", chunk);
          if (error) {
            failureCount += chunk.length;
          } else {
            deletedCount += chunk.length;
          }
        }
        await recordAudit("PRODUCTS_BULK_DELETED", {
          requested: ids.length,
          deletedCount,
          failureCount,
        });
        revalidateTag("catalog", "max");
        return NextResponse.json({
          ok: failureCount === 0,
          action,
          successCount: deletedCount,
          failureCount,
        });
      }

      case "applyExcelPrices": {
        const updates = Array.isArray(p.updates) ? p.updates : [];
        let updatedCount = 0;
        for (const u of updates as { productId?: string; newPrice?: number }[]) {
          if (!u.productId || !UUID_RE.test(u.productId)) continue;
          if (!Number.isFinite(Number(u.newPrice)) || Number(u.newPrice) <= 0)
            continue;
          await admin
            .from("products")
            .update({ price: Number(u.newPrice), updated_at: now })
            .eq("id", u.productId);
          updatedCount += 1;
        }
        await recordAudit("EXCEL_PRICES_APPLIED", { count: updatedCount });
        revalidateTag("catalog", "max");
        break;
      }

      case "adjustStock": {
        const id = String(p.productId || "");
        const nextQty = Math.max(0, Number(p.newQty ?? 0));
        if (UUID_RE.test(id)) {
          const { error } = await admin
            .from("products")
            .update({
              stock_quantity: nextQty,
              stock_status:
                nextQty <= 0
                  ? "out-of-stock"
                  : nextQty <= 5
                    ? "low-stock"
                    : "in-stock",
              updated_at: now,
            })
            .eq("id", id);
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });

          await recordAudit("INVENTORY_ADJUSTED", {
            productId: id,
            sku: String(p.sku || "N/A"),
            productName: String(p.productName || "Instrument"),
            delta: Number(p.delta ?? 0),
            previousQty: Number(p.previousQty ?? 0),
            newQty: nextQty,
            reason: String(p.reason || "Manual adjustment"),
          });
          revalidateTag("catalog", "max");
        }
        break;
      }

      case "updateOrderStatus": {
        const id = String(p.orderId || "");
        if (UUID_RE.test(id)) {
          const dbStatus = mapOrderStatusToDb(String(p.status || "Pending"));
          await admin
            .from("orders")
            .update({
              status: dbStatus,
              updated_at: now,
            })
            .eq("id", id);
          await recordAudit("ORDER_STATUS_UPDATED", {
            orderId: id,
            status: dbStatus,
            note: p.note ? String(p.note) : undefined,
          });
        }
        break;
      }

      case "updateDeliveryStatus": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          await admin
            .from("deliveries")
            .update({
              status: String(p.shippingStatus || "preparing").toLowerCase(),
              awb: String(p.trackingNumber || ""),
              partner: String(p.carrier || ""),
              updated_at: now,
            })
            .eq("id", id);
          await recordAudit("DELIVERY_UPDATED", {
            id,
            status: p.shippingStatus,
            awb: p.trackingNumber,
          });
        }
        break;
      }

      case "updateReturnStatus": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          await admin
            .from("returns")
            .update({
              status: String(p.returnStatus || "Requested"),
              refund_status: String(p.refundStatus || "Pending"),
              processed_by: session.email,
              updated_at: now,
            })
            .eq("id", id);
          await recordAudit("RETURN_UPDATED", {
            id,
            returnStatus: p.returnStatus,
            refundStatus: p.refundStatus,
          });
        }
        break;
      }

      case "updateCustomerStatus": {
        const customerId = String(p.customerId || "");
        const nextStatus = String(p.status || "Active");
        if (UUID_RE.test(customerId)) {
          await admin
            .from("customers")
            .update({
              locked_until:
                nextStatus === "Suspended" ? "2099-12-31T23:59:59.000Z" : null,
              updated_at: now,
            })
            .eq("id", customerId);
          await recordAudit("CUSTOMER_STATUS_UPDATED", {
            customerId,
            status: nextStatus,
          });
        }
        break;
      }

      case "updateEnquiry": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          await admin
            .from("contact_messages")
            .update({
              status: String(p.status || "new").toLowerCase(),
              updated_at: now,
            })
            .eq("id", id);
          if (p.adminNotes && String(p.adminNotes).trim()) {
            await admin.from("contact_replies").insert({
              contact_message_id: id,
              reply: String(p.adminNotes).trim(),
              created_at: now,
            });
          }
          await recordAudit("ENQUIRY_UPDATED", { id, status: p.status });
        }
        break;
      }

      case "updateReviewStatus": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          await admin
            .from("reviews")
            .update({
              status: String(p.status || "pending").toLowerCase(),
              updated_at: now,
            })
            .eq("id", id);
          await recordAudit("REVIEW_STATUS_UPDATED", { id, status: p.status });
        }
        break;
      }

      case "updateTicket": {
        const id = String(p.id || "");
        if (UUID_RE.test(id)) {
          await admin
            .from("support_tickets")
            .update({
              status: String(p.status || "open").toLowerCase(),
              updated_at: now,
            })
            .eq("id", id);
          if (p.lastReply && String(p.lastReply).trim()) {
            await admin.from("support_messages").insert({
              ticket_id: id,
              sender_type: "admin",
              message: String(p.lastReply).trim(),
              created_at: now,
            });
          }
          await recordAudit("TICKET_UPDATED", { id, status: p.status });
        }
        break;
      }

      case "logImportHistory": {
        const rawBrandName = p.brandName ? String(p.brandName) : undefined;
        let resolvedBrandId: string | null = null;
        if (rawBrandName) {
          const { data: brandRow } = await admin
            .from("brands")
            .select("id")
            .ilike("name", rawBrandName)
            .limit(1)
            .maybeSingle();
          if (brandRow?.id) resolvedBrandId = String(brandRow.id);
        }
        await admin.from("catalog_sync_logs").insert({
          brand_id: resolvedBrandId,
          started_at: now,
          completed_at: now,
          status: String(p.status || "Completed"),
          files_found: Number(p.totalProcessed ?? 0),
          files_uploaded: Number(p.importedCount ?? 0),
          files_updated: 0,
          files_unchanged: Number(p.skippedCount ?? 0),
          files_failed: Number(p.failedCount ?? 0),
          details: {
            type: String(p.type || "Product URL"),
            sourceLabel: String(p.sourceLabel || ""),
            brandName: rawBrandName,
            categoryName: p.categoryName ? String(p.categoryName) : undefined,
            subcategoryName: p.subcategoryName
              ? String(p.subcategoryName)
              : undefined,
            actor: session.email,
            notes: p.notes ? String(p.notes) : undefined,
          },
          created_at: now,
        });
        await recordAudit("CATALOG_IMPORT_EXECUTED", {
          type: String(p.type || "Product URL"),
          sourceLabel: String(p.sourceLabel || ""),
          importedCount: Number(p.importedCount ?? 0),
        });
        break;
      }

      case "saveJsonSetting": {
        const key = String(p.key || "").trim();
        const allowedKeys = new Set(["coupons_json", "banners_json", "sections_json"]);
        if (!allowedKeys.has(key)) {
          return NextResponse.json({ error: "Unsupported setting key." }, { status: 400 });
        }
        await admin
          .from("settings")
          .upsert(
            {
              key,
              value: JSON.stringify(p.value ?? []),
              updated_at: now,
            },
            { onConflict: "key" }
          );
        await recordAudit("SETTING_UPDATED", { key });
        break;
      }

      case "saveAdminProfile": {
        const fullName = String(p.name || "").trim();
        if (fullName && session.sub !== "admin-env-1") {
          await admin
            .from("customers")
            .update({ full_name: fullName, updated_at: now })
            .eq("id", session.sub);
          await recordAudit("ADMIN_PROFILE_UPDATED", { fullName });
        }
        break;
      }

      case "updateSettings": {
        const entries = Object.entries(p).filter(
          ([, v]) =>
            typeof v === "string" || typeof v === "number" || typeof v === "boolean"
        );
        for (const [k, v] of entries) {
          await admin
            .from("settings")
            .upsert(
              { key: k, value: String(v), updated_at: now },
              { onConflict: "key" }
            );
        }
        await recordAudit("STORE_SETTINGS_UPDATED", { keys: entries.map(([k]) => k) });
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ ok: true, action });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sync action failed." },
      { status: 500 }
    );
  }
}
