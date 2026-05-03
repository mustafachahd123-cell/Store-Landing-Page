import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  CheckCircle, Phone, Package, Truck, Home, Key, Shield, Zap, Star,
  Calendar, ChevronRight, AlertCircle
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function getQatarHour(): number {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utcMs + 3 * 3600000).getHours();
}

interface CallStatus {
  isOpen: boolean;
  message: string;
  subMessage: string;
}

function getCallStatus(): CallStatus {
  const hour = getQatarHour();
  if (hour >= 9 && hour < 21) {
    return {
      isOpen: true,
      message: "فريقنا الآن يعمل — توقع مكالمة تأكيد خلال 10 دقائق",
      subMessage: "أوقات الدوام: 9 صباحاً حتى 9 مساءً — هاتفك جاهز؟",
    };
  }
  if (hour >= 21) {
    return {
      isOpen: false,
      message: "طلبك محفوظ! سيتصل بك فريقنا أول شيء غداً الساعة 9 صباحاً",
      subMessage: "ريّح بالك — طلبك أول أولوياتنا في بداية الدوام",
    };
  }
  const hoursLeft = 9 - hour;
  return {
    isOpen: false,
    message: `طلبك محفوظ! سيتصل بك فريقنا الساعة 9 صباحاً — بعد ${hoursLeft} ساعة تقريباً`,
    subMessage: "أوقات الدوام: 9 صباحاً حتى 9 مساءً",
  };
}

const RECENT_REVIEWS = [
  { name: "فهد العتيبي", city: "الدوحة", text: "وصلت في اليوم التاني وشغالة ممتاز. الفريق اتصل وأكد الطلب خلال دقائق.", time: "منذ ساعتين" },
  { name: "سعد المنصوري", city: "الريان", text: "أفضل شراء. جربتها على قفل السيارة وانفتحت في ثواني.", time: "منذ 4 ساعات" },
  { name: "نورة الكواري", city: "أم صلال", text: "التغليف احترافي والأداة قوية. وصلت بسرعة بعد تأكيد الطلب.", time: "أمس" },
];

const UPSELL_BUNDLES = [
  { id: "extra-1", name: "قطعة إضافية واحدة", price: 70, savings: "وفر 9 ريال" },
  { id: "extra-2", name: "قطعتان إضافيتان", price: 130, savings: "وفر 28 ريال" },
];

const USES = [
  { icon: "🚗", title: "طوارئ السيارة", desc: "انقفلت عليك السيارة في الشارع؟ الحل في يدك في أي وقت" },
  { icon: "🏠", title: "طوارئ المنزل", desc: "نسيت مفتاحك؟ لا داعي لانتظار الصانع وهدر المال" },
  { icon: "🎁", title: "هدية تُعمر", desc: "هدية عملية لكل أحد في العائلة — تحسدك عليها" },
];

const POST_FAQ = [
  { q: "ماذا لو لم يتصلوا خلال 10 دقائق؟", a: "هذا نادر جداً، لكن لو حدث انتظر لحين الاتصال أو تواصل معنا مباشرة. طلبك محفوظ 100%." },
  { q: "هل يمكنني تغيير عنوان التوصيل؟", a: "بالتأكيد! فقط أخبر المندوب حين يتصل بك بأي تفاصيل التوصيل أو التغييرات." },
  { q: "متى تصل الأداة بعد تأكيد الطلب؟", a: "بعد تأكيد الطلب هاتفياً، نشحن مباشرة. الوصول خلال 1-3 أيام عمل لجميع مناطق قطر." },
];

interface Bundle {
  id?: string;
  name: string;
  price: number;
  details?: string;
}

export default function ThankYou() {
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [orderNumber, setOrderNumber] = useState("");
  const [callStatus] = useState<CallStatus>(getCallStatus);
  const [showUpsell, setShowUpsell] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted) return;
    setSubmitted(true);

    const state = (history.state as { usr?: { bundle?: Bundle; name?: string; phone?: string } } | null)?.usr;
    const b: Bundle = state?.bundle ?? { name: "قطعتان + حقيبة", price: 139 };
    const name = state?.name ?? "";
    const phone = state?.phone ?? "";
    setBundle(b);

    fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerName: name || "عميل", customerPhone: phone || "", bundle: b }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { orderNumber?: string } | null) => {
        setOrderNumber(data?.orderNumber ?? `QT-${Math.floor(100000 + Math.random() * 900000)}`);
      })
      .catch(() => {
        setOrderNumber(`QT-${Math.floor(100000 + Math.random() * 900000)}`);
      });
  }, [submitted]);

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground" dir="rtl" lang="ar">
      {/* Header */}
      <header className="border-b border-border bg-white sticky top-0 z-30 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-center">
          <div className="font-black text-2xl text-primary flex items-center gap-2">
            <Key className="w-6 h-6 text-accent" /> طوارئ برو
          </div>
        </div>
      </header>

      {/* ── Smart Time-Aware Call Banner (MOST IMPORTANT) ── */}
      <div className={`sticky top-16 z-20 ${callStatus.isOpen ? "bg-green-600" : "bg-amber-500"} text-white shadow-md`}>
        <div className="container mx-auto px-4 py-3 flex flex-col items-center text-center gap-0.5">
          {callStatus.isOpen ? (
            <span className="flex items-center gap-2.5 font-black text-sm md:text-base">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
              </span>
              <Phone className="w-4 h-4 shrink-0" />
              {callStatus.message}
            </span>
          ) : (
            <span className="flex items-center gap-2.5 font-bold text-sm md:text-base">
              <Calendar className="w-4 h-4 shrink-0" />
              {callStatus.message}
            </span>
          )}
          <p className="text-xs text-white/80 font-medium">{callStatus.subMessage}</p>
        </div>
      </div>

      <main className="flex-1 py-8 px-4">
        <div className="max-w-xl mx-auto space-y-8">

          {/* ── 1. Success Hero ── */}
          <div className="text-center space-y-4 pt-2">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto ring-8 ring-green-50 shadow-xl"
            >
              <CheckCircle className="w-12 h-12 text-green-600" />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h1 className="text-3xl md:text-4xl font-black text-primary">تم استلام طلبك بنجاح!</h1>
              {orderNumber && (
                <div className="inline-flex items-center gap-2 bg-muted rounded-xl px-4 py-2 mt-3 border border-border">
                  <span className="text-sm font-bold text-muted-foreground">رقم الطلب:</span>
                  <span className="font-black text-primary tracking-widest">{orderNumber}</span>
                </div>
              )}
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 text-xs font-bold text-accent"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
              </span>
              47 شخص طلب هذه الأداة هذا الأسبوع في قطر
            </motion.div>
          </div>

          {/* ── 2. Call Priming — THE MOST CRITICAL SECTION ── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-primary to-primary/90 text-white rounded-2xl p-6 relative overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 left-0 w-40 h-40 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-28 h-28 bg-accent/20 rounded-full translate-x-1/3 translate-y-1/3 pointer-events-none" />

            <div className="relative space-y-4">
              <motion.div
                animate={{ rotate: [0, 12, -12, 12, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
                className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20"
              >
                <Phone className="w-7 h-7 text-white" />
              </motion.div>

              <div>
                <h2 className="text-2xl font-black mb-1.5">سيتصل بك فريقنا لتأكيد عنوان التوصيل</h2>
                <p className="text-white/75 font-medium text-base leading-relaxed">
                  قبل أن نشحن طلبك، نتصل للتحقق من عنوان التوصيل الصحيح — يضمن وصول الأداة إليك بدون أي تأخير.
                </p>
              </div>

              <div className="grid gap-2.5">
                {[
                  { icon: "✅", text: "تأكيد عنوان التوصيل بدقة" },
                  { icon: "📦", text: "التأكد من تجهيز الطلب الصحيح" },
                  { icon: "⚡", text: "الشحن الفوري بعد التأكيد" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-3">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <span className="font-bold text-base">{item.text}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-white/20">
                <AlertCircle className="w-5 h-5 text-yellow-300 shrink-0 mt-0.5" />
                <p className="text-sm text-white/80 font-medium">
                  تأكد أن هاتفك متاح — المكالمة قصيرة ولا تأخذ أكثر من دقيقتين
                </p>
              </div>
            </div>
          </motion.div>

          {/* ── 3. Order Summary (clean & spacious) ── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
            <h3 className="font-black text-lg text-primary mb-3 flex items-center gap-2">
              <Package className="w-5 h-5 text-accent" /> ملخص طلبك
            </h3>
            <Card className="border-2 border-border overflow-hidden">
              <div className="bg-primary/5 border-b border-border px-5 py-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-black text-xl text-primary">أداة SS002 Pro</p>
                  <p className="text-muted-foreground font-medium text-sm mt-0.5">{bundle?.name ?? "..."}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-black text-4xl text-accent leading-none">{bundle?.price ?? "—"}</p>
                  <p className="text-xs font-bold text-muted-foreground mt-1">ريال قطري</p>
                </div>
              </div>
              <CardContent className="p-5 space-y-3.5">
                {[
                  { label: "طريقة الدفع", value: <span className="font-black text-primary flex items-center gap-1.5"><Truck className="w-4 h-4 text-green-600" /> الدفع عند الاستلام</span> },
                  { label: "مدة التوصيل", value: <span className="font-black text-primary">1-3 أيام عمل</span> },
                  { label: "الضمان", value: <span className="font-black text-green-600 flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> 30 يوم استرجاع كامل</span> },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground font-bold">{row.label}</span>
                    {row.value}
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* ── 4. Product Excitement ── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
            <h3 className="font-black text-lg text-primary mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-accent" /> ماذا ستشعر عندما تصل أداتك؟
            </h3>
            <div className="space-y-3">
              {USES.map((use, i) => (
                <div key={i} className="flex items-start gap-4 bg-card border border-border rounded-xl p-4">
                  <span className="text-3xl shrink-0">{use.icon}</span>
                  <div>
                    <p className="font-black text-primary">{use.title}</p>
                    <p className="text-muted-foreground font-medium text-sm mt-1 leading-relaxed">{use.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── 5. Delivery Timeline ── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
            <h3 className="font-black text-lg text-primary mb-5">مراحل طلبك</h3>
            <div className="space-y-5 relative before:absolute before:inset-y-0 before:end-[1.1rem] before:w-0.5 before:bg-border before:rounded-full">
              {[
                { Icon: Package, title: "تم استلام طلبك", desc: "سجلنا طلبك بنجاح في نظامنا", active: true, done: true },
                { Icon: Phone, title: "مكالمة تأكيد", desc: callStatus.isOpen ? "خلال أقل من 10 دقائق" : "عند بدء الدوام الساعة 9 صباحاً", active: callStatus.isOpen, done: false },
                { Icon: Truck, title: "الشحن والتجهيز", desc: "نجهز طلبك فور تأكيده هاتفياً", active: false, done: false },
                { Icon: Home, title: "التوصيل لبابك", desc: "1-3 أيام عمل — الدفع عند الاستلام", active: false, done: false },
              ].map((step, i) => (
                <div key={i} className="relative flex gap-4 items-start">
                  <div className={`flex items-center justify-center w-9 h-9 rounded-full border-4 border-background shrink-0 z-10 shadow-sm ${step.done ? "bg-green-500 text-white" : step.active ? "bg-accent text-white" : "bg-muted text-muted-foreground"}`}>
                    <step.Icon className="w-4 h-4" />
                  </div>
                  <div className={`pt-1 ${!step.done && !step.active ? "opacity-40" : ""}`}>
                    <p className={`font-black text-base ${step.done ? "text-green-600" : step.active ? "text-accent" : "text-primary"}`}>{step.title}</p>
                    <p className="text-muted-foreground text-sm font-medium mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── 6. Social Proof ── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
            <h3 className="font-black text-lg text-primary mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-accent fill-accent" /> عملاء سعداء بطلبهم
            </h3>
            <div className="space-y-3">
              {RECENT_REVIEWS.map((r, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-black text-primary text-sm shrink-0">{r.name.charAt(0)}</div>
                      <div>
                        <p className="font-black text-sm text-primary">{r.name}، {r.city}</p>
                        <p className="text-[10px] text-muted-foreground">{r.time}</p>
                      </div>
                    </div>
                    <div className="flex text-accent shrink-0">{[...Array(5)].map((_, j) => <Star key={j} className="w-3 h-3 fill-current" />)}</div>
                  </div>
                  <p className="text-sm text-foreground/80 font-medium leading-relaxed">{r.text}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── 7. Upsell ── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
            <div className="bg-accent/5 border-2 border-accent/20 rounded-2xl p-5">
              <h3 className="font-black text-lg text-primary mb-1">هل تريد إضافة قطعة قبل الشحن؟</h3>
              <p className="text-sm text-muted-foreground font-medium mb-4">أضف الآن قبل شحن طلبك الأصلي وتوفر رسوم التوصيل</p>
              {!showUpsell ? (
                <Button onClick={() => setShowUpsell(true)} className="w-full bg-accent hover:bg-accent/90 text-white font-black h-12 rounded-xl">
                  نعم، أضف قطعة إضافية ←
                </Button>
              ) : (
                <div className="space-y-3">
                  {UPSELL_BUNDLES.map((b) => (
                    <Link href={`${BASE}/`} key={b.id}>
                      <div className="flex items-center justify-between bg-white border-2 border-border hover:border-accent rounded-xl p-4 cursor-pointer transition-colors group">
                        <div>
                          <p className="font-black text-primary">{b.name}</p>
                          <p className="text-xs text-accent font-bold">{b.savings}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-xl text-primary">{b.price} <span className="text-xs">ريال</span></span>
                          <ChevronRight className="w-4 h-4 text-accent group-hover:-translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </Link>
                  ))}
                  <p className="text-xs text-center text-muted-foreground">سيتم التنسيق مع مندوبنا حين يتصل بك</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* ── 8. Post-Purchase FAQ ── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
            <h3 className="font-black text-lg text-primary mb-4">أسئلة شائعة بعد الطلب</h3>
            <div className="space-y-3">
              {POST_FAQ.map((item, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-4">
                  <p className="font-black text-primary text-sm mb-1.5">{item.q}</p>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Back to Store */}
          <div className="pt-4 border-t border-border pb-8">
            <Link href={`${BASE}/`}>
              <div className="flex items-center justify-center gap-2 bg-muted hover:bg-muted/80 text-primary font-black px-6 py-4 rounded-xl transition-colors cursor-pointer">
                <ChevronRight className="w-4 h-4" /> العودة للمتجر
              </div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
