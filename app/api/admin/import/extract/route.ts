import { NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { requireAuthenticatedAdminSession } from "@/lib/auth/admin-session";
import type { ProductDocument, ProductSpecification } from "@/lib/types/catalog";

export type ExtractMode = "product" | "series" | "category" | "subcategory";

export interface ExtractedCandidateItem {
  tempId: string;
  sourceUrl: string;
  name: string;
  modelNumber: string;
  sku: string;
  price: number | null;
  shortDescription: string;
  description: string;
  images: string[];
  selectedImage: string;
  specifications: ProductSpecification[];
  keyFeatures: string[];
  documents: ProductDocument[];
}

export interface UrlExtractResult {
  url: string;
  status: "ok" | "partial" | "failed";
  httpStatus?: number;
  error?: string;
  pageTitle?: string;
  discoveredCount: number;
  items: ExtractedCandidateItem[];
  categoryCandidates?: {
    name: string;
    slug: string;
    description: string;
    image: string;
    sourceUrl: string;
  }[];
}

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }
  return false;
}

function resolveUrl(raw: string | undefined, base: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("data:") || trimmed.startsWith("javascript:")) {
    return "";
  }
  try {
    return new URL(trimmed, base).toString();
  } catch {
    return "";
  }
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function extractModelCode(text: string): string {
  const match = /\b([A-Z]{2,8}[- ]?\d{2,5}[A-Z0-9+-]*)\b/.exec(text);
  return match ? match[1].trim() : "";
}

function parsePriceNumber(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) return raw;
  if (typeof raw !== "string") return null;
  const cleaned = raw.replace(/[, ]+/g, "").match(/(\d+(?:\.\d{1,2})?)/);
  if (!cleaned) return null;
  const num = Number(cleaned[1]);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function parseJsonLd($: cheerio.CheerioAPI): Record<string, unknown>[] {
  const records: Record<string, unknown>[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).text().trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item === "object") {
            records.push(item as Record<string, unknown>);
          }
        }
      } else if (parsed && typeof parsed === "object") {
        const obj = parsed as Record<string, unknown>;
        if (Array.isArray(obj["@graph"])) {
          for (const node of obj["@graph"]) {
            if (node && typeof node === "object") {
              records.push(node as Record<string, unknown>);
            }
          }
        } else {
          records.push(obj);
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  });
  return records;
}

function extractSpecifications($: cheerio.CheerioAPI): ProductSpecification[] {
  const specs: ProductSpecification[] = [];
  const seen = new Set<string>();

  $("table").each((_, tableEl) => {
    const rows = $(tableEl).find("tr");
    if (rows.length < 2) return;

    const firstRowCells = rows.first().find("th, td");
    const hasMultiColHeader =
      firstRowCells.length >= 3 &&
      firstRowCells
        .toArray()
        .slice(1)
        .every((cell) => /\b[A-Z]{2,6}[-]?\d{2,4}/.test($(cell).text()));
    if (hasMultiColHeader) {
      // Comparison matrix is parsed by series detector
      return;
    }

    rows.each((__, rowEl) => {
      const cells = $(rowEl).find("th, td");
      if (cells.length >= 2) {
        const label = $(cells[0]).text().replace(/\s+/g, " ").trim();
        const value = $(cells[1]).text().replace(/\s+/g, " ").trim();
        if (
          label &&
          value &&
          label.length <= 80 &&
          value.length <= 220 &&
          label.toLowerCase() !== "parameter" &&
          label.toLowerCase() !== "specification"
        ) {
          const key = `${label.toLowerCase()}::${value.toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            specs.push({ group: "Extracted Specs", label, value });
          }
        }
      }
    });
  });

  $("dl").each((_, dlEl) => {
    $(dlEl)
      .find("dt")
      .each((__, dtEl) => {
        const label = $(dtEl).text().replace(/\s+/g, " ").trim();
        const value = $(dtEl).next("dd").text().replace(/\s+/g, " ").trim();
        if (label && value && label.length <= 80 && value.length <= 220) {
          const key = `${label.toLowerCase()}::${value.toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            specs.push({ group: "Extracted Specs", label, value });
          }
        }
      });
  });

  $("li").each((_, liEl) => {
    if (specs.length >= 30) return;
    const text = $(liEl).text().replace(/\s+/g, " ").trim();
    const colonIdx = text.indexOf(":");
    if (colonIdx > 2 && colonIdx < 48 && text.length < 180) {
      const label = text.slice(0, colonIdx).trim();
      const value = text.slice(colonIdx + 1).trim();
      if (label && value && !label.includes("http")) {
        const key = `${label.toLowerCase()}::${value.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          specs.push({ group: "Extracted Specs", label, value });
        }
      }
    }
  });

  return specs.slice(0, 35);
}

function discoverSeriesModels(
  $: cheerio.CheerioAPI,
  baseUrl: string,
  commonImages: string[],
  commonDocs: ProductDocument[],
  commonFeatures: string[],
  pageDesc: string
): ExtractedCandidateItem[] {
  const models: ExtractedCandidateItem[] = [];
  const seenModel = new Set<string>();

  // 1. Check multi-column comparison tables where columns are model headers (e.g. SDS1102 | SDS1202)
  $("table").each((_, tableEl) => {
    const rows = $(tableEl).find("tr");
    if (rows.length < 2) return;
    const headers = rows
      .first()
      .find("th, td")
      .toArray()
      .map((cell) => $(cell).text().replace(/\s+/g, " ").trim());

    const modelCols: { colIndex: number; model: string }[] = [];
    headers.forEach((h, idx) => {
      if (idx === 0) return;
      const code = extractModelCode(h);
      if (code) {
        modelCols.push({ colIndex: idx, model: code });
      }
    });

    if (modelCols.length >= 2) {
      for (const mc of modelCols) {
        if (seenModel.has(mc.model.toUpperCase())) continue;
        seenModel.add(mc.model.toUpperCase());
        const itemSpecs: ProductSpecification[] = [];
        rows.slice(1).each((__, rowEl) => {
          const cells = $(rowEl).find("th, td");
          const label = $(cells[0]).text().replace(/\s+/g, " ").trim();
          const val = $(cells[mc.colIndex]).text().replace(/\s+/g, " ").trim();
          if (label && val && label.length <= 80 && val.length <= 200) {
            itemSpecs.push({ group: "Series Matrix", label, value: val });
          }
        });
        models.push({
          tempId: `cand-${mc.model}-${models.length + 1}`,
          sourceUrl: baseUrl,
          name: mc.model,
          modelNumber: mc.model,
          sku: mc.model,
          price: null,
          shortDescription: pageDesc,
          description: pageDesc,
          images: commonImages,
          selectedImage: commonImages[0] ?? "",
          specifications: itemSpecs,
          keyFeatures: commonFeatures,
          documents: commonDocs,
        });
      }
    }
  });

  if (models.length >= 2) {
    return models;
  }

  // 2. Fallback: look for distinct model codes inside product headings / anchors / cards
  const headingMatches = new Set<string>();
  $("h1, h2, h3, h4, td, a").each((_, el) => {
    if (headingMatches.size >= 16) return;
    const txt = $(el).text().replace(/\s+/g, " ").trim();
    if (txt.length > 90) return;
    const match = /\b([A-Z]{2,6}[-]?\d{2,4}[A-Z0-9+-]*)\b/.exec(txt);
    if (match && !/^ISO\d+$/i.test(match[1]) && !/^IEC\d+$/i.test(match[1])) {
      headingMatches.add(match[1]);
    }
  });

  if (headingMatches.size >= 2) {
    const sharedSpecs = extractSpecifications($);
    Array.from(headingMatches).forEach((modelCode, idx) => {
      models.push({
        tempId: `cand-${modelCode}-${idx + 1}`,
        sourceUrl: baseUrl,
        name: modelCode,
        modelNumber: modelCode,
        sku: modelCode,
        price: null,
        shortDescription: pageDesc,
        description: pageDesc,
        images: commonImages,
        selectedImage: commonImages[0] ?? "",
        specifications: sharedSpecs,
        keyFeatures: commonFeatures,
        documents: commonDocs,
      });
    });
  }

  return models;
}

async function extractSingleUrl(
  rawUrl: string,
  mode: ExtractMode
): Promise<UrlExtractResult> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl.trim());
  } catch {
    return {
      url: rawUrl,
      status: "failed",
      error: "Invalid URL syntax. Must begin with https:// or http://",
      discoveredCount: 0,
      items: [],
    };
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return {
      url: rawUrl,
      status: "failed",
      error: "Unsupported protocol. Only http and https are allowed.",
      discoveredCount: 0,
      items: [],
    };
  }

  if (isBlockedHost(parsedUrl.hostname)) {
    return {
      url: rawUrl,
      status: "failed",
      error: "Local or private network addresses cannot be fetched.",
      discoveredCount: 0,
      items: [],
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    clearTimeout(timer);

    if (!response.ok) {
      return {
        url: rawUrl,
        status: "failed",
        httpStatus: response.status,
        error: `Remote server responded with HTTP ${response.status} (${response.statusText || "Error"})`,
        discoveredCount: 0,
        items: [],
      };
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      return {
        url: rawUrl,
        status: "failed",
        httpStatus: response.status,
        error: `Expected HTML page but received ${contentType || "unknown content type"}`,
        discoveredCount: 0,
        items: [],
      };
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const finalUrl = response.url || parsedUrl.toString();

    const jsonLdBlocks = parseJsonLd($);
    const productLd = jsonLdBlocks.find((b) => {
      const t = b["@type"];
      return t === "Product" || (Array.isArray(t) && t.includes("Product"));
    });

    const pageTitle =
      $("h1").first().text().replace(/\s+/g, " ").trim() ||
      $('meta[property="og:title"]').attr("content")?.trim() ||
      $("title").text().replace(/\s+/g, " ").trim();

    const metaDesc =
      $('meta[name="description"]').attr("content")?.trim() ||
      $('meta[property="og:description"]').attr("content")?.trim() ||
      "";

    if (!pageTitle && html.trim().length < 200) {
      return {
        url: rawUrl,
        status: "failed",
        httpStatus: response.status,
        error: "Page returned empty or JavaScript-only shell without extractable metadata.",
        discoveredCount: 0,
        items: [],
      };
    }

    // Collect images
    const imageSet = new Set<string>();
    const ogImg = resolveUrl($('meta[property="og:image"]').attr("content"), finalUrl);
    if (ogImg) imageSet.add(ogImg);

    if (productLd?.image) {
      const ldImgs = Array.isArray(productLd.image)
        ? productLd.image
        : [productLd.image];
      for (const entry of ldImgs) {
        const resolved = resolveUrl(
          typeof entry === "string"
            ? entry
            : (entry as Record<string, unknown>)?.url as string | undefined,
          finalUrl
        );
        if (resolved) imageSet.add(resolved);
      }
    }

    $("img").each((_, imgEl) => {
      if (imageSet.size >= 14) return;
      const src =
        $(imgEl).attr("src") ||
        $(imgEl).attr("data-src") ||
        $(imgEl).attr("data-lazy-src");
      const resolved = resolveUrl(src, finalUrl);
      if (!resolved) return;
      const lower = resolved.toLowerCase();
      if (
        lower.includes("pixel") ||
        lower.includes("spacer") ||
        lower.includes("favicon") ||
        lower.endsWith(".svg")
      ) {
        return;
      }
      imageSet.add(resolved);
    });
    const images = Array.from(imageSet);

    // Collect PDFs / Manuals
    const docMap = new Map<string, ProductDocument>();
    $("a[href]").each((_, aEl) => {
      if (docMap.size >= 6) return;
      const href = $(aEl).attr("href") ?? "";
      const text = $(aEl).text().replace(/\s+/g, " ").trim();
      const isPdf =
        /\.pdf(?:$|[?#])/i.test(href) ||
        /datasheet|manual|catalog/i.test(text);
      if (!isPdf) return;
      const resolved = resolveUrl(href, finalUrl);
      if (!resolved || docMap.has(resolved)) return;
      docMap.set(resolved, {
        title: text || "Product Datasheet / Manual",
        url: resolved,
        type: /manual/i.test(text) ? "Manual" : "PDF",
        size: "External PDF",
      });
    });
    const documents = Array.from(docMap.values());

    // Collect bullet features
    const features: string[] = [];
    const seenFeature = new Set<string>();
    $("main ul li, article ul li, .features li, .product-features li, ul li").each(
      (_, liEl) => {
        if (features.length >= 10) return;
        const txt = $(liEl).text().replace(/\s+/g, " ").trim();
        if (
          txt.length >= 12 &&
          txt.length <= 160 &&
          !txt.includes("©") &&
          !seenFeature.has(txt.toLowerCase())
        ) {
          seenFeature.add(txt.toLowerCase());
          features.push(txt);
        }
      }
    );

    // Category / Subcategory link discovery mode
    if (mode === "category" || mode === "subcategory") {
      const catCandidates: UrlExtractResult["categoryCandidates"] = [];
      const seenNames = new Set<string>();

      $("main a, section a, .category a, .categories a, nav a").each((_, aEl) => {
        if (catCandidates.length >= 24) return;
        const linkText = $(aEl).text().replace(/\s+/g, " ").trim();
        const href = resolveUrl($(aEl).attr("href"), finalUrl);
        if (
          !linkText ||
          linkText.length < 3 ||
          linkText.length > 64 ||
          !href ||
          seenNames.has(linkText.toLowerCase())
        ) {
          return;
        }
        const imgInCard = resolveUrl(
          $(aEl).find("img").first().attr("src") ||
            $(aEl).closest("div, li, article").find("img").first().attr("src"),
          finalUrl
        );
        seenNames.add(linkText.toLowerCase());
        catCandidates.push({
          name: linkText,
          slug: toSlug(linkText),
          description: metaDesc || `${linkText} category imported from ${parsedUrl.hostname}`,
          image: imgInCard || images[0] || "/images/prod-oscilloscope-owon.jpg",
          sourceUrl: href,
        });
      });

      return {
        url: rawUrl,
        status: catCandidates.length > 0 ? "ok" : "partial",
        httpStatus: response.status,
        pageTitle,
        discoveredCount: catCandidates.length,
        items: [],
        categoryCandidates: catCandidates,
      };
    }

    // Product or Series mode
    if (mode === "series") {
      const seriesItems = discoverSeriesModels(
        $,
        finalUrl,
        images,
        documents,
        features,
        metaDesc
      );
      if (seriesItems.length >= 2) {
        return {
          url: rawUrl,
          status: "ok",
          httpStatus: response.status,
          pageTitle,
          discoveredCount: seriesItems.length,
          items: seriesItems,
        };
      }
    }

    // Single product extraction
    const ldName = typeof productLd?.name === "string" ? productLd.name.trim() : "";
    const ldDesc =
      typeof productLd?.description === "string" ? productLd.description.trim() : "";
    const ldSku =
      typeof productLd?.sku === "string"
        ? productLd.sku.trim()
        : typeof productLd?.mpn === "string"
          ? productLd.mpn.trim()
          : "";

    let ldPrice: number | null = null;
    if (productLd?.offers && typeof productLd.offers === "object") {
      const offer = Array.isArray(productLd.offers)
        ? (productLd.offers[0] as Record<string, unknown> | undefined)
        : (productLd.offers as Record<string, unknown>);
      if (offer) {
        ldPrice = parsePriceNumber(offer.price ?? offer.lowPrice);
      }
    }

    const name = ldName || pageTitle || "Extracted Instrument";
    const inferredModel =
      ldSku || extractModelCode(name) || extractModelCode(finalUrl);
    const specs = extractSpecifications($);
    const bodyDesc =
      ldDesc ||
      metaDesc ||
      $("main p, article p")
        .first()
        .text()
        .replace(/\s+/g, " ")
        .trim();

    const candidate: ExtractedCandidateItem = {
      tempId: `cand-${toSlug(inferredModel || name)}-${Date.now()}`,
      sourceUrl: finalUrl,
      name,
      modelNumber: inferredModel,
      sku: ldSku || inferredModel,
      price: ldPrice,
      shortDescription: metaDesc || bodyDesc.slice(0, 180),
      description: bodyDesc,
      images,
      selectedImage: images[0] ?? "",
      specifications: specs,
      keyFeatures: features,
      documents,
    };

    return {
      url: rawUrl,
      status: specs.length > 0 || images.length > 0 || bodyDesc ? "ok" : "partial",
      httpStatus: response.status,
      pageTitle,
      discoveredCount: 1,
      items: [candidate],
    };
  } catch (err) {
    clearTimeout(timer);
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      url: rawUrl,
      status: "failed",
      error: isAbort
        ? "Request timed out after 12s while connecting to manufacturer URL."
        : err instanceof Error
          ? err.message
          : "Network fetch failed.",
      discoveredCount: 0,
      items: [],
    };
  }
}

export async function POST(request: Request) {
  const session = await requireAuthenticatedAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      mode?: ExtractMode;
      urls?: string[];
    };

    const mode: ExtractMode =
      body.mode === "series" ||
      body.mode === "category" ||
      body.mode === "subcategory"
        ? body.mode
        : "product";

    const rawUrls = Array.isArray(body.urls)
      ? body.urls
          .map((u) => (typeof u === "string" ? u.trim() : ""))
          .filter(Boolean)
          .slice(0, 15)
      : [];

    if (rawUrls.length === 0) {
      return NextResponse.json(
        { error: "Provide at least one valid URL to extract." },
        { status: 400 }
      );
    }

    const results: UrlExtractResult[] = [];
    for (const url of rawUrls) {
      const extracted = await extractSingleUrl(url, mode);
      results.push(extracted);
    }

    return NextResponse.json({
      mode,
      totalUrls: rawUrls.length,
      results,
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error processing extraction payload." },
      { status: 500 }
    );
  }
}
