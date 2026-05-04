import { useState, useRef, useCallback, useEffect } from "react";
import { Image, Upload, Trash2, Copy, Check, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem("adminToken") ?? ""}`, "Content-Type": "application/json" };
}

interface MediaItem { filename: string; originalName: string; size: number; type: string; url: string; uploadedAt: string; }

interface Props { selectionMode?: boolean; onSelect?: (url: string) => void; }

export default function MediaTab({ selectionMode = false, onSelect }: Props) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<MediaItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loaded, setLoaded] = useState(false);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/media`, { headers: authHeader() });
      if (res.ok) setItems(await res.json() as MediaItem[]);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!loaded) { fetchMedia(); setLoaded(true); }
  }, [loaded, fetchMedia]);

  async function uploadFile(file: File) {
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      await fetch(`${BASE}/api/admin/upload-image`, {
        method: "POST", headers: authHeader(),
        body: JSON.stringify({ base64, filename: file.name }),
      });
      await fetchMedia();
      setUploading(false);
    };
    reader.readAsDataURL(file);
  }

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) { if (file.type.startsWith("image/")) await uploadFile(file); }
  }

  async function deleteItem(filename: string) {
    if (!confirm("حذف هذه الصورة نهائياً من المكتبة؟")) return;
    await fetch(`${BASE}/api/admin/delete-image/${filename}`, { method: "DELETE", headers: authHeader() });
    await fetchMedia();
  }

  function copyUrl(url: string) {
    const full = `${window.location.origin}${url}`;
    navigator.clipboard.writeText(full).catch(() => {});
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  const filtered = items.filter((i) => search === "" || i.originalName.includes(search) || i.filename.includes(search));

  return (
    <div className="space-y-4">
      {preview && (
        <div className="fixed inset-0 bg-black/90 z-[200] flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setPreview(null)} className="absolute -top-10 left-0 text-white/60 hover:text-white"><X className="w-6 h-6" /></button>
            <img src={`${window.location.origin}${preview.url}`} alt={preview.originalName} className="rounded-2xl max-h-[70vh] object-contain mx-auto w-full" />
            <div className="mt-3 text-center text-white/70 text-sm">{preview.originalName} • {formatSize(preview.size)}</div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-primary flex items-center gap-2"><Image className="w-6 h-6 text-accent" /> مكتبة الوسائط ({items.length})</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchMedia} disabled={loading} className="gap-1.5 font-bold"><RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /></Button>
          <Button size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="gap-2 font-bold bg-accent hover:bg-accent/90">
            <Upload className="w-3.5 h-3.5" /> {uploading ? "جاري الرفع..." : "رفع صور"}
          </Button>
          <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
        </div>
      </div>

      <div
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${dragging ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm font-bold text-muted-foreground">{dragging ? "أفلت الصور هنا" : "اسحب وأفلت الصور هنا، أو اضغط للاختيار"}</p>
        <p className="text-xs text-muted-foreground/60 mt-1">PNG, JPG, WEBP, GIF</p>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث في المكتبة..." className="pr-9 border-2" />
      </div>

      {filtered.length === 0 ? (
        <Card className="border-2"><CardContent className="py-12 text-center"><Image className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground font-medium text-sm">{items.length === 0 ? "لا توجد صور في المكتبة" : "لا توجد نتائج"}</p></CardContent></Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map((item) => (
            <div key={item.filename} className="group relative rounded-xl border-2 border-border hover:border-accent/40 overflow-hidden bg-card transition-colors">
              <div className="aspect-square cursor-zoom-in" onClick={() => selectionMode ? onSelect?.(`${window.location.origin}${item.url}`) : setPreview(item)}>
                <img src={`${window.location.origin}${item.url}`} alt={item.originalName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              {selectionMode && (
                <button onClick={() => onSelect?.(`${window.location.origin}${item.url}`)} className="absolute inset-0 bg-accent/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="bg-accent text-white text-xs font-black px-3 py-1.5 rounded-xl">اختيار</span>
                </button>
              )}
              <div className="p-2 space-y-1.5 bg-white">
                <p className="text-[10px] font-bold text-muted-foreground truncate" title={item.originalName}>{item.originalName}</p>
                <p className="text-[9px] text-muted-foreground/60">{formatSize(item.size)}</p>
                <div className="flex gap-1">
                  <button onClick={() => copyUrl(item.url)} className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold py-1 rounded-lg transition-colors ${copiedUrl === item.url ? "bg-green-50 text-green-600" : "bg-muted text-muted-foreground hover:bg-accent/10 hover:text-accent"}`}>
                    {copiedUrl === item.url ? <><Check className="w-2.5 h-2.5" /> تم</> : <><Copy className="w-2.5 h-2.5" /> نسخ URL</>}
                  </button>
                  <button onClick={() => deleteItem(item.filename)} className="p-1 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"><Trash2 className="w-3 h-3" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
