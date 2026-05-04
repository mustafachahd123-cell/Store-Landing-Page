import { useState } from "react";
import { Package, RefreshCw, Trash2, User, Phone, Calendar, ShoppingBag, ChevronDown, Clock, CheckCircle2, Truck, XCircle, Search, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

interface Order {
  id: string; orderNumber: string; customerName: string; customerPhone: string;
  bundle: { id: string; name: string; price: number; details: string };
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: "معلق", color: "bg-yellow-100 text-yellow-700 border-yellow-200", icon: <Clock className="w-3 h-3" /> },
  confirmed: { label: "مؤكد", color: "bg-blue-100 text-blue-700 border-blue-200", icon: <CheckCircle2 className="w-3 h-3" /> },
  shipped: { label: "تم الشحن", color: "bg-purple-100 text-purple-700 border-purple-200", icon: <Truck className="w-3 h-3" /> },
  delivered: { label: "تم التوصيل", color: "bg-green-100 text-green-700 border-green-200", icon: <CheckCircle2 className="w-3 h-3" /> },
  cancelled: { label: "ملغي", color: "bg-red-100 text-red-700 border-red-200", icon: <XCircle className="w-3 h-3" /> },
};

interface Props {
  orders: Order[]; loading: boolean;
  onRefresh: () => void;
  onUpdateStatus: (orderNumber: string, status: string) => Promise<void>;
  onDelete: (orderNumber: string) => Promise<void>;
}

export default function OrdersTab({ orders, loading, onRefresh, onUpdateStatus, onDelete }: Props) {
  const [statusUpdating, setStatusUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");

  async function handleStatusChange(orderNumber: string, status: string) {
    setStatusUpdating(orderNumber);
    await onUpdateStatus(orderNumber, status);
    setStatusUpdating(null);
  }

  async function handleDelete(orderNumber: string) {
    if (!confirm(`هل أنت متأكد من حذف الطلب ${orderNumber}؟`)) return;
    setDeleting(orderNumber);
    await onDelete(orderNumber);
    setDeleting(null);
  }

  const filtered = orders.filter((o) => {
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    const matchSearch = search === "" || o.orderNumber.toLowerCase().includes(search.toLowerCase()) || o.customerName.includes(search) || o.customerPhone.includes(search);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black text-primary">الطلبات ({orders.length})</h2>
        <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading} className="gap-2 font-bold">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> تحديث
        </Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث برقم الطلب أو الاسم أو الجوال..." className="pr-9 h-10 border-2" />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border-2 border-border rounded-xl px-3 py-2 text-sm font-bold text-primary focus:outline-none focus:border-accent">
          <option value="all">كل الحالات</option>
          <option value="pending">معلق</option>
          <option value="confirmed">مؤكد</option>
          <option value="shipped">تم الشحن</option>
          <option value="delivered">تم التوصيل</option>
          <option value="cancelled">ملغي</option>
        </select>
      </div>
      {filtered.length === 0 ? (
        <Card className="border-2"><CardContent className="py-16 text-center"><Package className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" /><p className="text-muted-foreground font-medium">{orders.length === 0 ? "لا توجد طلبات بعد" : "لا توجد نتائج للبحث"}</p></CardContent></Card>
      ) : filtered.map((o) => {
        const st = STATUS_LABELS[o.status];
        const date = new Date(o.createdAt);
        return (
          <Card key={o.id} className="border-2 hover:border-accent/30 transition-colors">
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-black text-primary text-base">{o.orderNumber}</span>
                    <span className={`flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border ${st.color}`}>{st.icon} {st.label}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground"><User className="w-3.5 h-3.5" /> {o.customerName}</div>
                  <div className="flex items-center gap-2 text-sm flex-wrap">
                    <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                    <a href={`tel:${o.customerPhone}`} className="text-accent font-bold hover:underline">{o.customerPhone}</a>
                    {o.customerPhone && (
                      <a
                        href={`https://wa.me/${o.customerPhone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] font-bold text-white bg-green-500 hover:bg-green-600 px-2 py-0.5 rounded-full transition-colors"
                      >
                        <MessageCircle className="w-3 h-3" /> واتساب
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground"><ShoppingBag className="w-3.5 h-3.5" />{o.bundle.name} — <span className="font-bold text-primary">{o.bundle.price} ريال</span></div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground/70"><Calendar className="w-3 h-3" />{date.toLocaleDateString("ar-QA")} {date.toLocaleTimeString("ar-QA", { hour: "2-digit", minute: "2-digit" })}</div>
                </div>
                <div className="shrink-0 flex flex-col gap-2 min-w-[160px]">
                  <label className="text-xs font-bold text-muted-foreground">تغيير الحالة</label>
                  <div className="relative">
                    <select value={o.status} disabled={statusUpdating === o.orderNumber} onChange={(e) => handleStatusChange(o.orderNumber, e.target.value)} className="w-full appearance-none bg-white border-2 border-border rounded-xl px-3 py-2 pl-8 text-sm font-bold text-primary cursor-pointer hover:border-accent transition-colors focus:outline-none focus:border-accent">
                      <option value="pending">معلق</option>
                      <option value="confirmed">مؤكد</option>
                      <option value="shipped">تم الشحن</option>
                      <option value="delivered">تم التوصيل</option>
                      <option value="cancelled">ملغي</option>
                    </select>
                    <ChevronDown className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                  <button onClick={() => handleDelete(o.orderNumber)} disabled={deleting === o.orderNumber} className="flex items-center justify-center gap-1 text-xs font-bold text-red-500 hover:bg-red-50 border border-red-200 rounded-xl px-3 py-1.5 transition-colors disabled:opacity-50">
                    <Trash2 className="w-3.5 h-3.5" /> حذف الطلب
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
