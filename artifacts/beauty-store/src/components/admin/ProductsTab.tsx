import { useState, useRef, useCallback, useEffect } from "react";
import { ShoppingBag, Plus, Trash2, RefreshCw, Upload, X, Edit2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem("adminToken") ?? ""}`, "Content-Type": "application/json" };
}

interface Product {
  id: string; name: string; sku: string; weight?: string; description?: string;
  images: string[]; active: boolean; createdAt: string;
}

export default function ProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", sku: "", weight: "", description: "" });
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/products`, { headers: authHeader() });
      if (res.ok) setProducts(await res.json() as Product[]);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `${BASE}/api/products/${editingId}` : `${BASE}/api/products`;
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, { method, headers: authHeader(), body: JSON.stringify({ ...form, active: true, images: [] }) });
      if (res.ok) { setShowForm(false); setEditingId(null); setForm({ name: "", sku: "", weight: "", description: "" }); await fetchProducts(); }
    } finally { setSaving(false); }
  }

  async function deleteProduct(id: string) {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    await fetch(`${BASE}/api/products/${id}`, { method: "DELETE", headers: authHeader() });
    await fetchProducts();
  }

  async function toggleActive(p: Product) {
    await fetch(`${BASE}/api/products/${p.id}`, { method: "PATCH", headers: authHeader(), body: JSON.stringify({ active: !p.active }) });
    await fetchProducts();
  }

  async function uploadImage(productId: string, file: File) {
    setUploadingFor(productId);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      await fetch(`${BASE}/api/products/${productId}/image`, { method: "POST", headers: authHeader(), body: JSON.stringify({ base64, filename: file.name }) });
      await fetchProducts();
      setUploadingFor(null);
    };
    reader.readAsDataURL(file);
  }

  function startEdit(p: Product) {
    setEditingId(p.id);
    setForm({ name: p.name, sku: p.sku, weight: p.weight ?? "", description: p.description ?? "" });
    setShowForm(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-primary flex items-center gap-2"><ShoppingBag className="w-6 h-6 text-accent" /> المنتجات ({products.length})</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchProducts} disabled={loading} className="gap-1.5 font-bold"><RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /></Button>
          <Button size="sm" onClick={() => { setEditingId(null); setForm({ name: "", sku: "", weight: "", description: "" }); setShowForm(true); }} className="gap-2 font-bold bg-accent hover:bg-accent/90">
            <Plus className="w-3.5 h-3.5" /> منتج جديد
          </Button>
        </div>
      </div>

      {showForm && (
        <Card className="border-2 border-accent/30 bg-accent/5">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-primary">{editingId ? "تعديل المنتج" : "منتج جديد"}</h3>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-primary"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={saveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="text-xs font-bold text-muted-foreground mb-1 block">اسم المنتج *</label><Input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="SS002 Pro 2-in-1" required className="border-2" /></div>
              <div><label className="text-xs font-bold text-muted-foreground mb-1 block">رمز SKU</label><Input value={form.sku} onChange={(e) => setForm(f => ({ ...f, sku: e.target.value }))} placeholder="SS002PRO" className="border-2" /></div>
              <div><label className="text-xs font-bold text-muted-foreground mb-1 block">الوزن</label><Input value={form.weight} onChange={(e) => setForm(f => ({ ...f, weight: e.target.value }))} placeholder="150g" className="border-2" /></div>
              <div className="md:col-span-2"><label className="text-xs font-bold text-muted-foreground mb-1 block">الوصف</label><Input value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} placeholder="وصف المنتج..." className="border-2" /></div>
              <div className="md:col-span-2 flex gap-2">
                <Button type="submit" disabled={saving} className="bg-accent hover:bg-accent/90 font-black gap-2"><Check className="w-4 h-4" /> {saving ? "جاري الحفظ..." : "حفظ"}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>إلغاء</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {products.length === 0 && !loading ? (
        <Card className="border-2"><CardContent className="py-16 text-center"><ShoppingBag className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" /><p className="text-muted-foreground font-medium">لا توجد منتجات بعد</p></CardContent></Card>
      ) : products.map((p) => (
        <Card key={p.id} className="border-2 hover:border-accent/30 transition-colors">
          <CardContent className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-black text-primary text-lg">{p.name}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${p.active ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-500 border-gray-200"}`}>{p.active ? "مفعّل" : "معطّل"}</span>
                </div>
                {p.sku && <p className="text-xs text-muted-foreground font-medium">SKU: {p.sku} {p.weight && `• ${p.weight}`}</p>}
                {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
                {p.images.length > 0 && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {p.images.map((img, i) => <img key={i} src={img.startsWith("http") ? img : `${BASE}/api/uploads/${img}`} alt="" className="w-12 h-12 rounded-lg object-cover border border-border" />)}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <input type="file" accept="image/*" ref={fileInputRef} hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(p.id, f); }} />
                <Button size="sm" variant="outline" className="gap-1.5 text-xs font-bold" onClick={() => { setUploadingFor(p.id); fileInputRef.current?.click(); }} disabled={uploadingFor === p.id}>
                  <Upload className="w-3.5 h-3.5" /> {uploadingFor === p.id ? "..." : "رفع صورة"}
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 text-xs font-bold" onClick={() => startEdit(p)}><Edit2 className="w-3.5 h-3.5" /> تعديل</Button>
                <Button size="sm" variant="outline" className={`gap-1.5 text-xs font-bold ${p.active ? "text-yellow-600 border-yellow-200 hover:bg-yellow-50" : "text-green-600 border-green-200 hover:bg-green-50"}`} onClick={() => toggleActive(p)}>
                  {p.active ? "تعطيل" : "تفعيل"}
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 text-xs font-bold text-red-500 border-red-200 hover:bg-red-50" onClick={() => deleteProduct(p.id)}><Trash2 className="w-3.5 h-3.5" /> حذف</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
