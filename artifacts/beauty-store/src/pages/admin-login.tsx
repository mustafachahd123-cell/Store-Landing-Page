import { useState } from "react";
import { useLocation } from "wouter";
import { Key, Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        setError(d.error ?? "خطأ في الاتصال");
        setLoading(false);
        return;
      }
      const { token } = await res.json() as { token: string };
      localStorage.setItem("adminToken", token);
      localStorage.setItem("adminUsername", username);
      setLocation("/admin");
    } catch {
      setError("تعذر الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4" dir="rtl" lang="ar">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/20 mb-4 border border-accent/30">
            <Key className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-3xl font-black text-white mb-1">لوحة التحكم</h1>
          <p className="text-slate-400 font-medium text-sm">Admin Dashboard</p>
        </div>
        <form onSubmit={handleLogin} className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-8 space-y-4 shadow-2xl">
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> اسم المستخدم</span>
            </label>
            <Input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="admin" className="h-12 text-base border-2 bg-white/5 border-white/20 text-white placeholder:text-slate-500 focus:border-accent" autoFocus required />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> كلمة المرور</span>
            </label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="h-12 text-base border-2 bg-white/5 border-white/20 text-white placeholder:text-slate-500 focus:border-accent" required />
          </div>
          {error && <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm font-bold text-center">{error}</div>}
          <Button type="submit" disabled={loading} className="w-full h-12 text-base font-black bg-accent hover:bg-accent/90 text-white rounded-xl mt-2">
            {loading ? "جاري التحقق..." : "دخول ←"}
          </Button>
        </form>
        <p className="text-center text-slate-600 text-xs mt-6">الافتراضي: admin / admin1234</p>
      </div>
    </div>
  );
}
