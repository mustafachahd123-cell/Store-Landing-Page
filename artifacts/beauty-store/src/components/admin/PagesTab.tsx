import { useState, useCallback, useEffect } from "react";
import { Layout, Plus, Edit2, Trash2, RefreshCw, Eye, Save, X, Check, ToggleLeft, ToggleRight, Globe, Clock, MousePointerClick, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem("adminToken") ?? ""}`, "Content-Type": "application/json" };
}

interface Bundle {
  id: string; name: string; price: number; originalPrice?: number; pieces?: number;
  badge?: string; popular?: boolean; details?: string;
}

interface LandingPage {
  id: string; slug: string; title: string; active: boolean;
  heroTitle?: string; heroSubtitle?: string;
  bundles: Bundle[];
  branding?: { primaryColor?: string; accentColor?: string; logoText?: string };
  countdownEnabled?: boolean;
  ctaButtonText?: string;
  announcementText?: string;
  createdAt: string; updatedAt: string;
}

type EditorTab = "hero" | "bundles" | "branding";

function BundleEditor({ bundles, onChange }: { bundles: Bundle[]; onChange: (b: Bundle[]) => void }) {
  function update(i: number, patch: Partial<Bundle>) {
    const next = [...bundles];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  }
  function add() {
    onChange([...bundles, { id: crypto.randomUUID().slice(0, 8), name: "عرض جديد", price: 99 }]);
  }
  function remove(i: number) { onChange(bundles.filter((_, idx) => idx !== i)); }

  return (
    <div className="space-y-3">
      {bundles.map((b, i) => (
        <div key={b.id} className="border-2 border-border rounded-xl p-4 space-y-3 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-muted-foreground">العرض {i + 1}</span>
            <button onClick={() => remove(i)} className="text-red-400 hover:text-red-600"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-bold text-muted-foreground block mb-1">اسم العرض</label><Input value={b.name} onChange={(e) => update(i, { name: e.target.value })} className="h-9 text-sm border-2" /></div>
            <div><label className="text-xs font-bold text-muted-foreground block mb-1">السعر (ريال)</label><Input type="number" value={b.price} onChange={(e) => update(i, { price: Number(e.target.value) })} className="h-9 text-sm border-2" /></div>
            <div><label className="text-xs font-bold text-muted-foreground block mb-1">السعر الأصلي</label><Input type="number" value={b.originalPrice ?? ""} onChange={(e) => update(i, { originalPrice: e.target.value ? Number(e.target.value) : undefined })} className="h-9 text-sm border-2" placeholder="اختياري" /></div>
            <div><label className="text-xs font-bold text-muted-foreground block mb-1">شارة</label><Input value={b.badge ?? ""} onChange={(e) => update(i, { badge: e.target.value })} className="h-9 text-sm border-2" placeholder="مثال: الأكثر طلباً" /></div>
            <div><label className="text-xs font-bold text-muted-foreground block mb-1">وصف إضافي</label><Input value={b.details ?? ""} onChange={(e) => update(i, { details: e.target.value })} className="h-9 text-sm border-2" placeholder="وفر 19 ريال..." /></div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={b.popular ?? false} onChange={(e) => update(i, { popular: e.target.checked })} className="w-4 h-4 accent-orange-500" />
                <span className="text-xs font-bold text-muted-foreground">الأكثر شيوعاً</span>
              </label>
            </div>
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={add} className="gap-2 font-bold border-dashed w-full">
        <Plus className="w-4 h-4" /> إضافة عرض
      </Button>
    </div>
  );
}

function PageEditor({ page, onSave, onBack }: { page: LandingPage; onSave: (p: LandingPage) => Promise<void>; onBack: () => void }) {
  const [draft, setDraft] = useState<LandingPage>(JSON.parse(JSON.stringify(page)));
  const [activeTab, setActiveTab] = useState<EditorTab>("hero");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave(draft);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const tabs: { id: EditorTab; label: string }[] = [
    { id: "hero", label: "الهيرو والمحتوى" },
    { id: "bundles", label: "العروض والأسعار" },
    { id: "branding", label: "الهوية البصرية" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={onBack} className="text-muted-foreground hover:text-primary font-bold text-sm flex items-center gap-1"><X className="w-4 h-4" /> العودة</button>
        <span className="text-muted-foreground">/</span>
        <span className="font-black text-primary text-lg">{draft.title}</span>
        <div className="mr-auto flex gap-2">
          <button onClick={() => window.open(`${BASE}/`, "_blank")} className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-accent border border-border rounded-xl px-3 py-2 transition-colors">
            <Eye className="w-3.5 h-3.5" /> معاينة
          </button>
          <Button size="sm" onClick={handleSave} disabled={saving} className="gap-2 font-black bg-accent hover:bg-accent/90">
            {saved ? <><Check className="w-4 h-4" /> تم الحفظ</> : saving ? "جاري الحفظ..." : <><Save className="w-4 h-4" /> حفظ التغييرات</>}
          </Button>
        </div>
      </div>

      <div className="flex gap-1 border-b border-border">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors ${activeTab === t.id ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-primary"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "hero" && (
        <div className="space-y-4">
          <div><label className="text-xs font-bold text-muted-foreground block mb-1">عنوان الصفحة (للإدارة فقط)</label><Input value={draft.title} onChange={(e) => setDraft(d => ({ ...d, title: e.target.value }))} className="border-2" /></div>
          <div><label className="text-xs font-bold text-muted-foreground block mb-1">عنوان الهيرو الرئيسي</label><Input value={draft.heroTitle ?? ""} onChange={(e) => setDraft(d => ({ ...d, heroTitle: e.target.value }))} placeholder="انقفل عليك الباب؟ لا تدفع لأحد" className="border-2" /></div>
          <div><label className="text-xs font-bold text-muted-foreground block mb-1">وصف الهيرو</label><Input value={draft.heroSubtitle ?? ""} onChange={(e) => setDraft(d => ({ ...d, heroSubtitle: e.target.value }))} placeholder="أداة SS002 Pro الاحترافية..." className="border-2" /></div>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-black text-muted-foreground mb-3 flex items-center gap-1.5"><Megaphone className="w-3.5 h-3.5 text-accent" /> شريط الإعلانات (يظهر أعلى الصفحة)</p>
            <Input value={draft.announcementText ?? ""} onChange={(e) => setDraft(d => ({ ...d, announcementText: e.target.value }))} placeholder="🚀 شحن مجاني لجميع مناطق قطر | الدفع عند الاستلام" className="border-2" />
            <p className="text-[11px] text-muted-foreground mt-1">اتركه فارغاً لاستخدام النص الافتراضي من الإعدادات</p>
          </div>

          <div className="border-t border-border pt-4 space-y-3">
            <p className="text-xs font-black text-muted-foreground flex items-center gap-1.5"><MousePointerClick className="w-3.5 h-3.5 text-accent" /> زر الطلب (CTA)</p>
            <Input value={draft.ctaButtonText ?? ""} onChange={(e) => setDraft(d => ({ ...d, ctaButtonText: e.target.value }))} placeholder="اطلب الآن — الدفع عند الاستلام" className="border-2" />
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex items-center gap-3 bg-muted rounded-xl p-4">
              <button type="button" onClick={() => setDraft(d => ({ ...d, countdownEnabled: !(d.countdownEnabled ?? true) }))} className="shrink-0">
                {(draft.countdownEnabled ?? true) ? <ToggleRight className="w-8 h-8 text-green-500" /> : <ToggleLeft className="w-8 h-8 text-muted-foreground" />}
              </button>
              <div>
                <p className="font-bold text-primary text-sm flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-accent" /> العد التنازلي</p>
                <p className="text-xs text-muted-foreground">{(draft.countdownEnabled ?? true) ? "مفعّل — يظهر العد التنازلي في الصفحة" : "معطّل — العد التنازلي مخفي"}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-muted rounded-xl p-4">
            <button type="button" onClick={() => setDraft(d => ({ ...d, active: !d.active }))} className="shrink-0">
              {draft.active ? <ToggleRight className="w-8 h-8 text-green-500" /> : <ToggleLeft className="w-8 h-8 text-muted-foreground" />}
            </button>
            <div>
              <p className="font-bold text-primary text-sm">حالة الصفحة</p>
              <p className="text-xs text-muted-foreground">{draft.active ? "مفعّلة — تظهر في المتجر" : "معطّلة — لا تظهر للزوار"}</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "bundles" && (
        <BundleEditor bundles={draft.bundles} onChange={(b) => setDraft(d => ({ ...d, bundles: b }))} />
      )}

      {activeTab === "branding" && (
        <div className="space-y-4">
          <div><label className="text-xs font-bold text-muted-foreground block mb-1">اسم الماركة / الشعار</label><Input value={draft.branding?.logoText ?? ""} onChange={(e) => setDraft(d => ({ ...d, branding: { ...d.branding, logoText: e.target.value } }))} placeholder="طوارئ برو" className="border-2" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">اللون الأساسي</label>
              <div className="flex gap-2 items-center">
                <input type="color" value={draft.branding?.primaryColor ?? "#1a1a1a"} onChange={(e) => setDraft(d => ({ ...d, branding: { ...d.branding, primaryColor: e.target.value } }))} className="w-10 h-10 rounded-lg border-2 border-border cursor-pointer" />
                <Input value={draft.branding?.primaryColor ?? "#1a1a1a"} onChange={(e) => setDraft(d => ({ ...d, branding: { ...d.branding, primaryColor: e.target.value } }))} className="border-2 font-mono text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">لون الإبراز</label>
              <div className="flex gap-2 items-center">
                <input type="color" value={draft.branding?.accentColor ?? "#f97316"} onChange={(e) => setDraft(d => ({ ...d, branding: { ...d.branding, accentColor: e.target.value } }))} className="w-10 h-10 rounded-lg border-2 border-border cursor-pointer" />
                <Input value={draft.branding?.accentColor ?? "#f97316"} onChange={(e) => setDraft(d => ({ ...d, branding: { ...d.branding, accentColor: e.target.value } }))} className="border-2 font-mono text-sm" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PagesTab() {
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingPage, setEditingPage] = useState<LandingPage | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/pages`, { headers: authHeader() });
      if (res.ok) setPages(await res.json() as LandingPage[]);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPages(); }, [fetchPages]);

  async function savePage(p: LandingPage) {
    await fetch(`${BASE}/api/pages/${p.id}`, { method: "PATCH", headers: authHeader(), body: JSON.stringify(p) });
    await fetchPages();
  }

  async function createPage() {
    if (!newTitle.trim()) return;
    const res = await fetch(`${BASE}/api/pages`, {
      method: "POST", headers: authHeader(),
      body: JSON.stringify({ title: newTitle, slug: newSlug || newTitle.toLowerCase().replace(/\s+/g, "-"), active: false, bundles: [], sections: [] }),
    });
    if (res.ok) { setCreating(false); setNewTitle(""); setNewSlug(""); await fetchPages(); }
  }

  async function deletePage(id: string) {
    if (!confirm("حذف هذه الصفحة نهائياً؟")) return;
    await fetch(`${BASE}/api/pages/${id}`, { method: "DELETE", headers: authHeader() });
    await fetchPages();
  }

  async function toggleActive(p: LandingPage) {
    await fetch(`${BASE}/api/pages/${p.id}`, { method: "PATCH", headers: authHeader(), body: JSON.stringify({ active: !p.active }) });
    await fetchPages();
  }

  if (editingPage) {
    return <PageEditor page={editingPage} onSave={async (p) => { await savePage(p); setEditingPage(p); }} onBack={() => { setEditingPage(null); fetchPages(); }} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-primary flex items-center gap-2"><Layout className="w-6 h-6 text-accent" /> صفحات الهبوط ({pages.length})</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchPages} disabled={loading} className="gap-1.5 font-bold"><RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /></Button>
          <Button size="sm" onClick={() => setCreating(true)} className="gap-2 font-bold bg-accent hover:bg-accent/90"><Plus className="w-3.5 h-3.5" /> صفحة جديدة</Button>
        </div>
      </div>

      {creating && (
        <Card className="border-2 border-accent/30 bg-accent/5">
          <CardContent className="p-5 space-y-3">
            <h3 className="font-black text-primary">إنشاء صفحة جديدة</h3>
            <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="اسم الصفحة..." className="border-2" autoFocus />
            <Input value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="slug (اختياري)" className="border-2 font-mono text-sm" />
            <div className="flex gap-2">
              <Button onClick={createPage} className="bg-accent hover:bg-accent/90 font-black gap-2"><Check className="w-4 h-4" /> إنشاء</Button>
              <Button variant="outline" onClick={() => setCreating(false)}>إلغاء</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {pages.length === 0 && !loading ? (
        <Card className="border-2"><CardContent className="py-16 text-center"><Layout className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" /><p className="text-muted-foreground font-medium">لا توجد صفحات بعد</p></CardContent></Card>
      ) : pages.map((p) => (
        <Card key={p.id} className="border-2 hover:border-accent/30 transition-colors">
          <CardContent className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-black text-primary text-lg">{p.title}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${p.active ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-500 border-gray-200"}`}>{p.active ? "مفعّلة" : "معطّلة"}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Globe className="w-3 h-3" />{BASE}/{p.slug}</div>
                <p className="text-xs text-muted-foreground">{p.bundles.length} عروض • آخر تحديث: {new Date(p.updatedAt).toLocaleDateString("ar-QA")}</p>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <Button size="sm" className="gap-1.5 text-xs font-bold bg-accent hover:bg-accent/90" onClick={() => setEditingPage(p)}><Edit2 className="w-3.5 h-3.5" /> تعديل</Button>
                <Button size="sm" variant="outline" className={`gap-1.5 text-xs font-bold ${p.active ? "text-yellow-600 border-yellow-200 hover:bg-yellow-50" : "text-green-600 border-green-200 hover:bg-green-50"}`} onClick={() => toggleActive(p)}>
                  {p.active ? <><ToggleRight className="w-3.5 h-3.5" /> تعطيل</> : <><ToggleLeft className="w-3.5 h-3.5" /> تفعيل</>}
                </Button>
                <Button size="sm" variant="outline" className="gap-1.5 text-xs font-bold text-red-500 border-red-200 hover:bg-red-50" onClick={() => deletePage(p.id)}><Trash2 className="w-3.5 h-3.5" /> حذف</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
