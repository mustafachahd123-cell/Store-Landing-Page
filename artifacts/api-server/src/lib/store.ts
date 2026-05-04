import fs from "fs";
import path from "path";
import { logger } from "./logger";

const DATA_DIR = path.resolve(process.cwd(), "../../data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

for (const dir of [DATA_DIR, UPLOADS_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function filePath(name: string) {
  return path.join(DATA_DIR, `${name}.json`);
}

function readJson<T>(name: string, fallback: T): T {
  try {
    const raw = fs.readFileSync(filePath(name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(name: string, data: T): void {
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2), "utf8");
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  bundle: { id?: string; name: string; price: number };
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
  notes?: string;
}

export function getOrders(): Order[] {
  return readJson<Order[]>("orders", []);
}

export function getOrder(id: string): Order | null {
  return getOrders().find((o) => o.id === id) ?? null;
}

export function createOrder(data: Omit<Order, "id" | "orderNumber" | "createdAt" | "status">): Order {
  const orders = getOrders();
  const num = String(orders.length + 1).padStart(5, "0");
  const order: Order = {
    id: crypto.randomUUID(),
    orderNumber: `QT-${num}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    ...data,
  };
  orders.push(order);
  writeJson("orders", orders);
  return order;
}

export function updateOrder(id: string, patch: Partial<Order>): Order | null {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], ...patch };
  writeJson("orders", orders);
  return orders[idx];
}

export function deleteOrder(id: string): boolean {
  const orders = getOrders();
  const filtered = orders.filter((o) => o.id !== id);
  if (filtered.length === orders.length) return false;
  writeJson("orders", filtered);
  return true;
}

// ─── Products ─────────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  sku: string;
  weight?: string;
  description?: string;
  images: string[];
  active: boolean;
  createdAt: string;
}

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "ss002pro",
    name: "SS002 Pro 2-in-1",
    sku: "SS002PRO",
    weight: "150g",
    description: "أداة فتح الأقفال الاحترافية 2 في 1",
    images: [],
    active: true,
    createdAt: new Date().toISOString(),
  },
];

export function getProducts(): Product[] {
  return readJson<Product[]>("products", DEFAULT_PRODUCTS);
}

export function createProduct(data: Omit<Product, "id" | "createdAt">): Product {
  const products = getProducts();
  const product: Product = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...data };
  products.push(product);
  writeJson("products", products);
  return product;
}

export function updateProduct(id: string, patch: Partial<Product>): Product | null {
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  products[idx] = { ...products[idx], ...patch };
  writeJson("products", products);
  return products[idx];
}

export function deleteProduct(id: string): boolean {
  const products = getProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  writeJson("products", filtered);
  return true;
}

// ─── Pages ────────────────────────────────────────────────────────────────────

export interface Bundle {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  pieces?: number;
  badge?: string;
  popular?: boolean;
  details?: string;
  desc?: string;
}

export interface PageSection {
  id: string;
  type: string;
  visible: boolean;
  content?: Record<string, unknown>;
}

export interface LandingPage {
  id: string;
  slug: string;
  title: string;
  active: boolean;
  heroTitle?: string;
  heroSubtitle?: string;
  bundles: Bundle[];
  sections: PageSection[];
  branding?: { primaryColor?: string; accentColor?: string; logoText?: string };
  countdownEnabled?: boolean;
  ctaButtonText?: string;
  announcementText?: string;
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_PAGES: LandingPage[] = [
  {
    id: "main",
    slug: "main",
    title: "الصفحة الرئيسية",
    active: true,
    heroTitle: "أداة SS002 Pro — الحل الذكي للطوارئ",
    heroSubtitle: "افتح أي قفل في ثوانٍ",
    bundles: [
      { id: "single", name: "قطعة واحدة", price: 79, originalPrice: 99, pieces: 1 },
      { id: "double", name: "قطعتان + حقيبة", price: 139, originalPrice: 179, pieces: 2, badge: "الأكثر مبيعاً", popular: true },
      { id: "triple", name: "ثلاث قطع + حقيبة", price: 189, originalPrice: 249, pieces: 3, badge: "أفضل قيمة" },
    ],
    sections: [],
    branding: { primaryColor: "#1a1a1a", accentColor: "#f97316", logoText: "طوارئ برو" },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function getPages(): LandingPage[] {
  return readJson<LandingPage[]>("pages", DEFAULT_PAGES);
}

export function getPage(id: string): LandingPage | null {
  return getPages().find((p) => p.id === id) ?? null;
}

export function getPageBySlug(slug: string): LandingPage | null {
  return getPages().find((p) => p.slug === slug) ?? null;
}

export function createPage(data: Omit<LandingPage, "id" | "createdAt" | "updatedAt">): LandingPage {
  const pages = getPages();
  const page: LandingPage = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...data,
  };
  pages.push(page);
  writeJson("pages", pages);
  return page;
}

export function updatePage(id: string, patch: Partial<LandingPage>): LandingPage | null {
  const pages = getPages();
  const idx = pages.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  pages[idx] = { ...pages[idx], ...patch, updatedAt: new Date().toISOString() };
  writeJson("pages", pages);
  return pages[idx];
}

export function deletePage(id: string): boolean {
  const pages = getPages();
  const filtered = pages.filter((p) => p.id !== id);
  if (filtered.length === pages.length) return false;
  writeJson("pages", filtered);
  return true;
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export interface Settings {
  storeName: string;
  phone?: string;
  whatsapp?: string;
  announcement?: string;
  announcementEnabled: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  storeName: "طوارئ برو",
  announcement: "🚀 توصيل سريع داخل قطر | الدفع عند الاستلام",
  announcementEnabled: true,
};

export function getSettings(): Settings {
  return readJson<Settings>("settings", DEFAULT_SETTINGS);
}

export function updateSettings(patch: Partial<Settings>): Settings {
  const s = { ...getSettings(), ...patch };
  writeJson("settings", s);
  return s;
}

// ─── Media ────────────────────────────────────────────────────────────────────

export interface MediaFile {
  id: string;
  filename: string;
  url: string;
  size: number;
  createdAt: string;
}

export function getMedia(): MediaFile[] {
  return readJson<MediaFile[]>("media", []);
}

export function addMedia(file: Omit<MediaFile, "id" | "createdAt">): MediaFile {
  const media = getMedia();
  const m: MediaFile = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...file };
  media.push(m);
  writeJson("media", media);
  return m;
}

export function deleteMedia(id: string): MediaFile | null {
  const media = getMedia();
  const m = media.find((f) => f.id === id);
  if (!m) return null;
  writeJson("media", media.filter((f) => f.id !== id));
  const fileFull = path.join(UPLOADS_DIR, m.filename);
  try { if (fs.existsSync(fileFull)) fs.unlinkSync(fileFull); } catch { logger.warn(`Could not delete file: ${fileFull}`); }
  return m;
}
