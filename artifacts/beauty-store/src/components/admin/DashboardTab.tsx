import { BarChart3, Package, Calendar, Clock, TrendingUp, ShoppingBag, CheckCircle2, Layout } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Order {
  id: string; orderNumber: string; customerName: string; customerPhone: string;
  bundle: { id: string; name: string; price: number; details: string };
  status: string; createdAt: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "معلق", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  confirmed: { label: "مؤكد", color: "bg-blue-100 text-blue-700 border-blue-200" },
  shipped: { label: "تم الشحن", color: "bg-purple-100 text-purple-700 border-purple-200" },
  delivered: { label: "تم التوصيل", color: "bg-green-100 text-green-700 border-green-200" },
  cancelled: { label: "ملغي", color: "bg-red-100 text-red-700 border-red-200" },
};

interface Props { orders: Order[]; pagesCount: number; productsCount: number; }

export default function DashboardTab({ orders, pagesCount, productsCount }: Props) {
  const totalRevenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.bundle.price, 0);
  const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString());
  const pendingOrders = orders.filter((o) => o.status === "pending");

  const stats = [
    { label: "إجمالي الطلبات", value: orders.length, icon: <ShoppingBag className="w-5 h-5 text-accent" />, bg: "bg-accent/10" },
    { label: "طلبات اليوم", value: todayOrders.length, icon: <Calendar className="w-5 h-5 text-blue-500" />, bg: "bg-blue-50" },
    { label: "معلقة", value: pendingOrders.length, icon: <Clock className="w-5 h-5 text-yellow-500" />, bg: "bg-yellow-50" },
    { label: "الإيراد الكلي", value: `${totalRevenue.toLocaleString()} ر`, icon: <TrendingUp className="w-5 h-5 text-green-500" />, bg: "bg-green-50" },
    { label: "صفحات الهبوط", value: pagesCount, icon: <Layout className="w-5 h-5 text-purple-500" />, bg: "bg-purple-50" },
    { label: "المنتجات", value: productsCount, icon: <Package className="w-5 h-5 text-orange-500" />, bg: "bg-orange-50" },
  ];

  const statusCounts = orders.reduce<Record<string, number>>((acc, o) => { acc[o.status] = (acc[o.status] ?? 0) + 1; return acc; }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3"><BarChart3 className="w-6 h-6 text-accent" /><h2 className="text-2xl font-black text-primary">نظرة عامة</h2></div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-2 hover:border-accent/30 transition-colors">
            <CardContent className="p-5">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>{stat.icon}</div>
              <div className="text-2xl font-black text-primary">{stat.value}</div>
              <div className="text-xs text-muted-foreground font-medium mt-1">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-2">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-black flex items-center gap-2"><Package className="w-4 h-4 text-accent" /> توزيع حالات الطلبات</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {Object.entries(STATUS_LABELS).map(([key, { label, color }]) => {
              const count = statusCounts[key] ?? 0;
              const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
              return (
                <div key={key} className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${color} w-20 text-center shrink-0`}>{label}</span>
                  <div className="flex-1 bg-muted rounded-full h-2"><div className="bg-accent h-2 rounded-full transition-all" style={{ width: `${pct}%` }} /></div>
                  <span className="text-xs font-bold text-muted-foreground w-6 text-left">{count}</span>
                </div>
              );
            })}
            {orders.length === 0 && <p className="text-muted-foreground text-sm text-center py-4">لا توجد طلبات بعد</p>}
          </CardContent>
        </Card>
        <Card className="border-2">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-black flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-accent" /> آخر 5 طلبات</CardTitle></CardHeader>
          <CardContent>
            {orders.slice(0, 5).length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-6">لا توجد طلبات بعد</p>
            ) : orders.slice(0, 5).map((o) => {
              const st = STATUS_LABELS[o.status];
              return (
                <div key={o.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <div><span className="font-bold text-primary text-sm">{o.orderNumber}</span><span className="text-xs text-muted-foreground mr-2">{o.customerName}</span></div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{o.bundle.price} ر</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${st?.color ?? ""}`}>{st?.label ?? o.status}</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
