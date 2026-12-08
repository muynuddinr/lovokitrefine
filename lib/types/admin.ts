import type {
  CatalogBrand,
  CatalogCategory,
  CatalogProduct,
  CatalogSubcategory,
} from "./catalog";

export type ProductStatus = "Active" | "Inactive" | "Draft";

export interface AdminProduct extends CatalogProduct {
  status: ProductStatus;
  lowStockThreshold: number;
  seoTitle?: string;
  seoDescription?: string;
  sourceUrl?: string;
  updatedAt: string;
}

export interface AdminCategory extends CatalogCategory {
  bannerUrl?: string | null;
  brandIds: string[];
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface AdminSubcategory extends CatalogSubcategory {
  brandIds: string[];
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface AdminBrand extends CatalogBrand {
  website?: string;
  categoryIds: string[];
  featured: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export type OrderStatus =
  | "New"
  | "Processing"
  | "Confirmed"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Refunded";

export type PaymentStatus = "Paid" | "Pending" | "Failed" | "Refunded";

export interface AdminOrderItem {
  productId: string;
  name: string;
  modelNumber: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  organization?: string;
  gstin?: string;
  shippingAddress: string;
  billingAddress: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  subtotal: number;
  gstAmount: number;
  shippingFee: number;
  totalAmount: number;
  trackingNumber?: string;
  carrier?: string;
  items: AdminOrderItem[];
  timeline: { title: string; timestamp: string; note?: string }[];
}

export interface AdminReturnRequest {
  id: string;
  returnNumber: string;
  orderNumber: string;
  customerName: string;
  productName: string;
  modelNumber: string;
  reason: string;
  returnStatus: "Requested" | "Approved" | "Received" | "Rejected";
  refundStatus: "Pending" | "Initiated" | "Refunded" | "Not Applicable";
  amount: number;
  createdAt: string;
}

export interface AdminDeliveryRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  destination: string;
  carrier: string;
  trackingNumber: string;
  shippingStatus:
    | "Packed"
    | "Picked Up"
    | "In Transit"
    | "Out for Delivery"
    | "Delivered";
  estimatedDelivery: string;
  timeline: { stage: string; location: string; time: string }[];
}

export interface AdminCartRecord {
  id: string;
  customerName: string;
  customerEmail: string;
  organization: string;
  items: { productName: string; modelNumber: string; quantity: number; unitPrice: number }[];
  cartValue: number;
  lastUpdated: string;
}

export interface AdminWishlistRecord {
  id: string;
  customerName: string;
  organization: string;
  products: { name: string; modelNumber: string; price: number }[];
  updatedAt: string;
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  gstin?: string;
  registeredAt: string;
  status: "Active" | "VIP B2B" | "Suspended";
  totalOrders: number;
  totalSpent: number;
  addresses: {
    id: string;
    label: string;
    line: string;
    cityStatePin: string;
    isDefault: boolean;
  }[];
}

export interface InventoryLogEntry {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  delta: number;
  previousQty: number;
  newQty: number;
  reason: string;
  actor: string;
  timestamp: string;
}

export interface AdminCoupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export type EnquiryStatus = "New" | "In Review" | "Quoted" | "Closed";

export interface AdminEnquiry {
  id: string;
  reference: string;
  type: "Bulk Quote" | "Product Enquiry" | "Contact Form" | "Lab Tender";
  name: string;
  email: string;
  phone: string;
  organization: string;
  subject: string;
  message: string;
  productModel?: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
}

export interface AdminReviewRecord {
  id: string;
  productName: string;
  modelNumber: string;
  customerName: string;
  organization: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  status: "Published" | "Pending" | "Hidden";
  createdAt: string;
}

export interface AdminSupportTicket {
  id: string;
  ticketNumber: string;
  customerName: string;
  email: string;
  subject: string;
  category: "Technical Support" | "Warranty / RMA" | "Billing & GST" | "Delivery";
  priority: "High" | "Medium" | "Low";
  status: "Open" | "In Progress" | "Resolved" | "Closed";
  assignee: string;
  lastReply: string;
  updatedAt: string;
}

export interface ImportHistoryEntry {
  id: string;
  type: "Product URL" | "Category Importer" | "Subcategory Importer" | "Price Excel";
  sourceLabel: string;
  brandName?: string;
  categoryName?: string;
  subcategoryName?: string;
  totalProcessed: number;
  importedCount: number;
  skippedCount: number;
  failedCount: number;
  actor: string;
  status: "Completed" | "Partial" | "Failed";
  notes: string;
  timestamp: string;
}

export interface ActivityLogEntry {
  id: string;
  actor: string;
  role: AdminRole;
  action: string;
  module: string;
  target: string;
  timestamp: string;
}

export interface HomepageBanner {
  id: string;
  slot: "Hero" | "Promotional";
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  active: boolean;
}

export interface WebsiteSectionConfig {
  id: string;
  key: string;
  label: string;
  description: string;
  enabled: boolean;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
  status: "Active" | "Unsubscribed";
}

export type AdminRole =
  | "Super Admin"
  | "Admin"
  | "Product Manager"
  | "Order Manager"
  | "Support Staff";

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: "Active" | "Invited" | "Suspended";
  lastActive: string;
}

export interface AdminSettingsState {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  defaultGstRate: number;
  companyGstin: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  razorpayMode: "Live" | "Test";
  enablePoCheckout: boolean;
  notifyNewOrders: boolean;
  notifyLowStock: boolean;
  notifyEnquiries: boolean;
  require2FaForAdmins: boolean;
  announcementText: string;
}
