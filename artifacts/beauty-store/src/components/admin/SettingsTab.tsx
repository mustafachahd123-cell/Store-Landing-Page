import { useState, useEffect, useCallback } from "react";
import { Settings, Save, Check, RefreshCw, Phone, MessageCircle, Bell, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem("adminToken") ?? ""}`, "Content-Type": "application/json" };
}

interface StoreSettings {
  storeName: string;
  phone?: string;
  whatsapp?: string;
  announcement?: string;
  announcementEnabled: boolean;
}

export default function SettingsTab() {
  const [form, setForm] = useState<StoreSettings>({ storeName: "طوارئ برو", announcementEnabled: true });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/settings`, { headers: authHeader() });
      if (res.ok) setForm(await res.json() as StoreSettings);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch(`${BASE}/api/settings`, { method: "PATCH", headers: authHeader(), body: JSON.stringify(form) });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally { setSaving(false); }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-primary flex items-center gap-2">
          <Settings className="w-6 h-6 text-accent" /> إعدادات المتجر
        </h2>
        <Button variant="outline" size="sm" onClick={fetchSettings} disabled={loading} className="gap-1.5 font-bold">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <Card className="border-2">
          <CardContent className="p-5 space-y-4">
            <h3 className="font-black text-primary flex items-center gap-2"><Store className="w-4 h-4 text-accent" /> معلومات المتجر</h3>
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">اسم المتجر</label>
              <Input value={form.storeName} onChange={(e) => setForm(f => ({ ...f, storeName: e.target.value }))} placeholder="طوارئ برو" className="border-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardContent className="p-5 space-y-4">
            <h3 className="font-black text-primary flex items-center gap-2"><Phone className="w-4 h-4 text-accent" /> بيانات التواصل</h3>
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">رقم الهاتف (يظهر في المتجر)</label>
              <Input
                value={form.phone ?? ""}
                onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="+974 1234 5678"
                className="border-2 font-mono"
                dir="ltr"
              />
              <p className="text-[11px] text-muted-foreground mt-1">يظهر في رأس الصفحة — يتصل به الزوار مباشرة</p>
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1 flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-green-500" /> رقم واتساب (بدون + أو مسافات)
              </label>
              <Input
                value={form.whatsapp ?? ""}
                onChange={(e) => setForm(f => ({ ...f, whatsapp: e.target.value }))}
                placeholder="97412345678"
                className="border-2 font-mono"
                dir="ltr"
              />
              <p className="text-[11px] text-muted-foreground mt-1">مثال: 97412345678 — يستخدم في زر الواتساب العائم</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-primary flex items-center gap-2"><Bell className="w-4 h-4 text-accent" /> شريط الإعلانات</h3>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.announcementEnabled}
                  onChange={(e) => setForm(f => ({ ...f, announcementEnabled: e.target.checked }))}
                  className="w-4 h-4 accent-orange-500"
                />
                <span className="text-xs font-bold text-muted-foreground">{form.announcementEnabled ? "مفعّل" : "معطّل"}</span>
              </label>
            </div>
            <div>
              <label className="text-xs font-bold text-muted-foreground block mb-1">نص الإعلان</label>
              <Input
                value={form.announcement ?? ""}
                onChange={(e) => setForm(f => ({ ...f, announcement: e.target.value }))}
                placeholder="🚀 شحن مجاني لجميع مناطق قطر | الدفع عند الاستلام"
                className="border-2"
                disabled={!form.announcementEnabled}
              />
              <p className="text-[11px] text-muted-foreground mt-1">يظهر في الشريط الأسود أعلى الصفحة الرئيسية</p>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving} className="w-full bg-accent hover:bg-accent/90 font-black text-base py-6 gap-2">
          {saved ? <><Check className="w-5 h-5" /> تم الحفظ بنجاح!</> : saving ? "جاري الحفظ..." : <><Save className="w-5 h-5" /> حفظ الإعدادات</>}
        </Button>
        {saved && (
          <p className="text-center text-sm font-bold text-green-600">✓ ستظهر التغييرات في المتجر فوراً عند تحديث الصفحة</p>
        )}
      </form>
    </div>
  );
}
