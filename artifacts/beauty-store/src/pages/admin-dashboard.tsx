import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { BarChart3, Package, Layout, Image, LogOut, Key, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardTab from "@/components/admin/DashboardTab";
import OrdersTab from "@/components/admin/OrdersTab";
import SettingsTab from "@/components/admin/SettingsTab";
import PagesTab from "@/components/admin/PagesTab";
import MediaTab from "@/components/admin/MediaTab";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function authHeader() {
  return {
    Authorization: `Bearer ${localStorage.getItem("adminToken") ?? ""}`,
    "Content-Type": "application/json",
  };
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  bundle: { id: string; name: string; price: number; details: string };
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  active: boolean;
}

interface Page {
  id: string;
  title: string;
  active: boolean;
}

const TABS = [
  { id: "dashboard", label: "الرئيسية", icon: <BarChart3 className="w-4 h-4" /> },
  { id: "orders", label: "الطلبات", icon: <Package className="w-4 h-4" /> },
  { id: "pages", label: "محتوى المتجر", icon: <Layout className="w-4 h-4" /> },
  { id: "media", label: "الوسائط", icon: <Image className="w-4 h-4" /> },
  { id: "settings", label: "الإعدادات", icon: <Settings className="w-4 h-4" /> },
];

export default function Admin() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setLocation("/admin-login");
      return;
    }
    fetchData();
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordRes, prodRes, pageRes] = await Promise.all([
        fetch(`${BASE}/api/orders`, { headers: authHeader() }),
        fetch(`${BASE}/api/products`, { headers: authHeader() }),
        fetch(`${BASE}/api/pages`, { headers: authHeader() }),
      ]);
      if (ordRes.status === 401 || prodRes.status === 401) {
        localStorage.removeItem("adminToken");
        setLocation("/admin-login");
        return;
      }
      setOrders(ordRes.ok ? await ordRes.json() : []);
      setProducts(prodRes.ok ? await prodRes.json() : []);
      setPages(pageRes.ok ? await pageRes.json() : []);
    } catch {
      // network error
    } finally {
      setLoading(false);
    }
  }, []);

  const handleUpdateStatus = useCallback(async (orderNumber: string, status: string) => {
    try {
      await fetch(`${BASE}/api/orders/${orderNumber}/status`, {
        method: "PATCH",
        headers: authHeader(),
        body: JSON.stringify({ status }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status: status as Order["status"] } : o))
      );
    } catch {
      // network error
    }
  }, []);

  const handleDeleteOrder = useCallback(async (orderNumber: string) => {
    try {
      await fetch(`${BASE}/api/orders/${orderNumber}`, {
        method: "DELETE",
        headers: authHeader(),
      });
      setOrders((prev) => prev.filter((o) => o.orderNumber !== orderNumber));
    } catch {
      // network error
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setLocation("/admin-login");
  };

  return (
    <div className="min-h-screen bg-muted/30" dir="rtl">
      <div className="bg-background border-b border-border/50 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <Key className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-black text-primary text-sm">لوحة التحكم</h1>
              <p className="text-xs text-muted-foreground">طوارئ برو</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchData} className="text-xs">
              تحديث
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-xs text-red-500 hover:text-red-600">
              <LogOut className="w-3 h-3 ml-1" />
              خروج
            </Button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto pb-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? "bg-accent text-white shadow-sm"
                  : "text-muted-foreground hover:text-primary hover:bg-muted"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <DashboardTab orders={orders} pagesCount={pages.length} productsCount={products.length} />
            )}
            {activeTab === "orders" && (
              <OrdersTab
                orders={orders}
                loading={loading}
                onRefresh={fetchData}
                onUpdateStatus={handleUpdateStatus}
                onDelete={handleDeleteOrder}
              />
            )}
            {activeTab === "pages" && <PagesTab />}
            {activeTab === "media" && <MediaTab />}
            {activeTab === "settings" && <SettingsTab />}
          </>
        )}
      </div>
    </div>
  );
}
