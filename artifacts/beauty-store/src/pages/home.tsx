import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star, ShieldCheck, CheckCircle2, Truck, Phone,
  ChevronLeft, ChevronRight, Zap, Package, Lock,
  Clock, Award, Users, TrendingUp, AlertTriangle,
  MessageCircle, X, ChevronDown, BadgeCheck, Flame
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const _IMGBASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const productImg1 = `${_IMGBASE}/product1.jpg`;
const productImg2 = `${_IMGBASE}/product2.jpg`;
const productBoxImg = `${_IMGBASE}/product-box.jpg`;
const beforeAfterCarImg = `${_IMGBASE}/before-car.jpg`;
const beforeAfterDoorImg = `${_IMGBASE}/before-door.jpg`;

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const DEFAULT_BUNDLES = [
  { id: "single", name: "قطعة واحدة", desc: "مع حقيبة حمل", price: 79, originalPrice: 99, badge: "", popular: false, pieces: 1 },
  { id: "double", name: "قطعتان + حقيبة", desc: "وفر 40 ريال + هدية", price: 139, originalPrice: 179, badge: "الأكثر طلباً", popular: true, pieces: 2 },
  { id: "triple", name: "ثلاث قطع + حقيبة", desc: "أفضل قيمة للعائلة", price: 189, originalPrice: 249, badge: "أفضل قيمة", popular: false, pieces: 3 },
];

const FEATURES = [
  { icon: <Lock className="w-5 h-5" />, title: "فولاذ صلب 304", desc: "مقاوم للصدأ والكسر مدى الحياة" },
  { icon: <Zap className="w-5 h-5" />, title: "30 ثانية للفتح", desc: "بدون خبرة أو أدوات إضافية" },
  { icon: <Package className="w-5 h-5" />, title: "95% من السيارات", desc: "تويوتا، هوندا، نيسان، كيا، هيونداي..." },
  { icon: <Award className="w-5 h-5" />, title: "ضمان 60 يوم", desc: "استرجاع كامل بدون أسئلة" },
];

const REVIEWS = [
  { name: "خالد المنصوري", city: "الدوحة", rating: 5, text: "انقفلت السيارة ليلاً وما كان عندي أحد. جربت الأداة وانفتحت في أقل من دقيقة. الله يجزاكم خير.", time: "منذ يومين", verified: true },
  { name: "سعد العتيبي", city: "الريان", rating: 5, text: "ما صدقت تشتغل صراحة! لما انقفل عليّ باب البيت جربتها وانفتح. جودة فولاذ ثقيلة وبناء ممتاز.", time: "منذ 3 أيام", verified: true },
  { name: "فهد الشمري", city: "الوكرة", rating: 5, text: "اشتريت قطعتين — وحدة معي في السيارة والثانية في البيت. أفضل شراء في حياتي.", time: "منذ أسبوع", verified: true },
  { name: "نورة الكواري", city: "الدوحة", rating: 5, text: "هديتها لزوجي وهو مبسوط فيها جداً. وصلت سريع والتغليف احترافي جداً.", time: "منذ أسبوع", verified: true },
  { name: "عبدالله السليطي", city: "أم صلال", rating: 5, text: "اتصلوا بي لتأكيد الطلب ووصل اليوم الثاني. الأداة شغالة زي ما قالوا تماماً.", time: "منذ أسبوعين", verified: true },
  { name: "محمد الغانم", city: "الخور", rating: 5, text: "منتج رائع وسعر ممتاز. استعملتها لما انقفل علي الباب وجدت خدمة ممتازة من الفريق.", time: "منذ 3 أيام", verified: true },
];

const LIVE_BUYERS = [
  { name: "خالد من الدوحة", bundle: "قطعتان + حقيبة", time: "منذ دقيقتين" },
  { name: "محمد من الريان", bundle: "ثلاث قطع + حقيبة", time: "منذ 5 دقائق" },
  { name: "سعد من الوكرة", bundle: "قطعة واحدة", time: "منذ 8 دقائق" },
  { name: "فيصل من أم صلال", bundle: "قطعتان + حقيبة", time: "منذ 12 دقيقة" },
  { name: "عبدالله من الخور", bundle: "قطعتان + حقيبة", time: "منذ 15 دقيقة" },
  { name: "نورة من الدوحة", bundle: "ثلاث قطع + حقيبة", time: "منذ 20 دقيقة" },
];

const FAQS = [
  { q: "هل الأداة قانونية في قطر؟", a: "نعم، هي أداة طوارئ مرخصة للاستخدام الشخصي. مصممة فقط لمساعدتك عند انقفالك على نفسك في السيارة أو المنزل." },
  { q: "كيف يعمل الدفع عند الاستلام؟", a: "بعد تأكيد طلبك هاتفياً، نشحن المنتج مباشرة. تدفع للمندوب نقداً عند الاستلام — لا شيء مسبق أبداً." },
  { q: "هل ستتصلون بي قبل الشحن؟", a: "نعم، فريقنا يتصل بك خلال ساعات لتأكيد طلبك وعنوان التوصيل قبل الشحن. لا يتم الشحن بدون تأكيد." },
  { q: "كم يستغرق التوصيل داخل قطر؟", a: "1-3 أيام عمل لجميع مناطق قطر بدون رسوم توصيل إضافية. الشحن مجاني 100%." },
  { q: "هل تناسب سيارتي؟", a: "تناسب 95% من سيارات السوق الخليجي. الأكثر شيوعاً: تويوتا، هوندا، نيسان، هيونداي، كيا، شيفرولية، جيب." },
  { q: "ما سياسة الاسترجاع؟", a: "ضمان 60 يوم كامل. إذا لم تكن راضياً بأي سبب — ارجعها واسترد فلوسك كاملة. بدون أسئلة وبدون تعقيد." },
  { q: "هل يمكن استخدامها بدون خبرة؟", a: "نعم تماماً! الأداة مصممة للاستخدام الفوري. تأتي مع دليل مصور وفيديو تعليمي. معظم العملاء يفتحون أول قفل خلال 30 ثانية." },
];

const COMPARISON = [
  { feature: "سرعة الفتح", us: "30 ثانية", them: "30-60 دقيقة انتظار" },
  { feature: "التكلفة", us: "79-189 ريال (مرة واحدة)", them: "150-400 ريال في كل مرة" },
  { feature: "التوفر", us: "معك دائماً 24/7", them: "مواعيد عمل محدودة" },
  { feature: "الموثوقية", us: "فولاذ صلب — لا يخذلك", them: "قد لا يصل في الوقت المناسب" },
  { feature: "الأمان", us: "في يدك، تتحكم بكل شيء", them: "غريب يفتح سيارتك" },
];

interface ApiSettings {
  bundles?: Array<{ id: string; name: string; price: number; originalPrice?: number; badge?: string; popular?: boolean; pieces?: number; details?: string; desc?: string }>;
  announcement?: string;
  announcementEnabled?: boolean;
  countdownEnabled?: boolean;
  ctaButtonText?: string;
  uploadedImages?: string[];
  hiddenStaticImages?: number[];
  heroTitle?: string;
  phone?: string;
  whatsapp?: string;
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedBundle, setSelectedBundle] = useState(DEFAULT_BUNDLES[1]);
  const [activeImg, setActiveImg] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [countdown, setCountdown] = useState({ h: 5, m: 47, s: 23 });
  const [activeBundles, setActiveBundles] = useState(DEFAULT_BUNDLES);
  const [countdownEnabled, setCountdownEnabled] = useState(true);
  const [ctaText, setCtaText] = useState("اطلب الآن — الدفع عند الاستلام");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [hiddenStaticImages, setHiddenStaticImages] = useState<number[]>([]);
  const [liveBuyerIdx, setLiveBuyerIdx] = useState(0);
  const [showLiveBuyer, setShowLiveBuyer] = useState(false);
  const [stockCount] = useState(() => Math.floor(Math.random() * 8) + 3);
  const [announcement, setAnnouncement] = useState("🇶🇦 شحن مجاني لجميع مناطق قطر | الدفع عند الاستلام | +1,200 عميل راضٍ");
  const [storePhone, setStorePhone] = useState("+97412345678");
  const [storeWhatsapp, setStoreWhatsapp] = useState("97412345678");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const ALL_STATIC_IMAGES = [productImg1, productImg2, productBoxImg, beforeAfterCarImg, beforeAfterDoorImg];
  const staticImages = ALL_STATIC_IMAGES.filter((_, i) => !hiddenStaticImages.includes(i));
  const allImages = [...staticImages, ...uploadedImages.map(f => `${BASE}/api/uploads/${f}`)];

  useEffect(() => {
    fetch(`${BASE}/api/pages/active`)
      .then(r => r.ok ? r.json() : null)
      .then((s: ApiSettings | null) => {
        if (!s) return;
        if (s.bundles && s.bundles.length > 0) {
          const mapped = s.bundles.map(b => ({
            ...b,
            desc: b.desc ?? b.details ?? "",
            badge: b.badge ?? "",
            popular: b.popular ?? false,
          }));
          setActiveBundles(mapped);
          setSelectedBundle(mapped.find(b => b.popular) ?? mapped[0]);
        }
        if (s.announcement) setAnnouncement(s.announcement);
        if (typeof s.countdownEnabled === "boolean") setCountdownEnabled(s.countdownEnabled);
        if (s.ctaButtonText) setCtaText(s.ctaButtonText);
        if (s.uploadedImages) setUploadedImages(s.uploadedImages);
        if (s.hiddenStaticImages) setHiddenStaticImages(s.hiddenStaticImages);
        if (s.phone) setStorePhone(s.phone);
        if (s.whatsapp) setStoreWhatsapp(s.whatsapp);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!countdownEnabled) return;
    const t = setInterval(() => {
      setCountdown(prev => {
        let { h, m, s } = prev;
        if (s > 0) s--;
        else { s = 59; if (m > 0) m--; else { m = 59; h = h > 0 ? h - 1 : 23; } }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [countdownEnabled]);

  useEffect(() => {
    const first = setTimeout(() => setShowLiveBuyer(true), 4000);
    return () => clearTimeout(first);
  }, []);

  useEffect(() => {
    if (!showLiveBuyer) return;
    const interval = setInterval(() => {
      setShowLiveBuyer(false);
      setTimeout(() => {
        setLiveBuyerIdx(i => (i + 1) % LIVE_BUYERS.length);
        setShowLiveBuyer(true);
      }, 600);
    }, 6000);
    return () => clearInterval(interval);
  }, [showLiveBuyer]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (formName.trim().length < 2) { setFormError("الرجاء إدخال الاسم بشكل صحيح"); return; }
    if (formPhone.replace(/\D/g, "").length < 8) { setFormError("الرجاء إدخال رقم جوال صحيح"); return; }
    setFormError("");
    setSubmitting(true);
    fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: formName,
        customerPhone: formPhone,
        bundle: { id: selectedBundle.id, name: selectedBundle.name, price: selectedBundle.price },
      }),
    })
      .catch(() => {})
      .finally(() => {
        setSubmitting(false);
        setLocation("/thank-you", { state: { bundle: selectedBundle, name: formName, phone: formPhone } });
      });
  }

  function scrollToForm() {
    if (showForm) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      setShowForm(true);
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
    }
  }

  const Pad = (n: number) => String(n).padStart(2, "0");
  const avgRating = 4.9;
  const totalReviews = 1243;

  return (
    <div className="min-h-screen bg-white font-sans" dir="rtl" lang="ar">

      {/* Live Buyer Popup */}
      <AnimatePresence>
        {showLiveBuyer && (
          <motion.div
            initial={{ x: -120, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -120, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="fixed bottom-24 left-3 z-50 bg-white rounded-2xl shadow-2xl border border-zinc-100 p-3 max-w-[240px] flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center shrink-0 mt-0.5">
              <Package className="w-4 h-4 text-orange-500" />
            </div>
            <div className="text-right flex-1">
              <p className="text-[11px] font-black text-zinc-900">{LIVE_BUYERS[liveBuyerIdx].name}</p>
              <p className="text-[10px] text-zinc-500">اشترى {LIVE_BUYERS[liveBuyerIdx].bundle}</p>
              <p className="text-[10px] text-zinc-400 flex items-center gap-1 justify-end mt-0.5">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                {LIVE_BUYERS[liveBuyerIdx].time}
              </p>
            </div>
            <button onClick={() => setShowLiveBuyer(false)} className="text-zinc-300 hover:text-zinc-500 shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* WhatsApp Float */}
      <a
        href={`https://wa.me/${storeWhatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 left-3 z-50 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-xl hover:bg-green-600 transition-colors"
        aria-label="تواصل عبر واتساب"
      >
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

      {/* Announcement Bar */}
      <div className="bg-zinc-900 text-white text-xs font-bold py-2.5 px-4 text-center overflow-hidden">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
            <span className="relative rounded-full h-2 w-2 bg-orange-400 inline-flex" />
          </span>
          <span>{announcement}</span>
        </div>
      </div>

      {/* Header */}
      <header className="bg-white border-b border-zinc-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-black text-xl text-zinc-900 tracking-tight">طوارئ برو</span>
          <a href={`tel:${storePhone}`} className="text-xs font-bold text-zinc-500 flex items-center gap-1 hover:text-orange-500 transition-colors">
            <Phone className="w-3.5 h-3.5" /> {storePhone}
          </a>
        </div>
      </header>

      <main className="max-w-xl mx-auto pb-32">

        {/* Image Gallery */}
        <div className="relative bg-zinc-100 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img
              key={activeImg}
              src={allImages[activeImg] ?? allImages[0]}
              alt="SS002 Pro"
              className="w-full aspect-square object-cover"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            />
          </AnimatePresence>

          <div className="absolute top-3 right-3 bg-orange-500 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow">
            SS002 Pro
          </div>

          {/* Stock warning overlay */}
          <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow flex items-center gap-1">
            <Flame className="w-3 h-3" />
            {stockCount} قطع متبقية فقط
          </div>

          {allImages.length > 1 && (
            <>
              <button onClick={() => setActiveImg(i => (i + 1) % allImages.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur rounded-full w-9 h-9 flex items-center justify-center shadow-md">
                <ChevronLeft className="w-5 h-5 text-zinc-700" />
              </button>
              <button onClick={() => setActiveImg(i => (i - 1 + allImages.length) % allImages.length)}
                className="absolute top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur rounded-full w-9 h-9 flex items-center justify-center shadow-md" style={{ right: "2.75rem" }}>
                <ChevronRight className="w-5 h-5 text-zinc-700" />
              </button>
            </>
          )}

          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
            {allImages.map((_, i) => (
              <button key={i} onClick={() => setActiveImg(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === activeImg ? "bg-orange-500 scale-125" : "bg-white/60"}`} />
            ))}
          </div>
        </div>

        {/* Thumbnails */}
        {allImages.length > 1 && (
          <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-hide">
            {allImages.map((img, i) => (
              <button key={i} onClick={() => setActiveImg(i)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${i === activeImg ? "border-orange-500" : "border-zinc-200"}`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Product Identity */}
        <div className="px-4 pt-3 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-orange-400 fill-orange-400" />)}</div>
            <span className="text-sm font-bold text-zinc-700">{avgRating} ({totalReviews.toLocaleString()} تقييم)</span>
            <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" /> مشتريات مؤكدة
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 leading-tight">
              أداة SS002 Pro — تفتح أي قفل في 30 ثانية
            </h1>
            <p className="text-zinc-500 font-medium mt-1.5 text-sm leading-relaxed">
              فولاذ رمادي احترافي 2 في 1 — للسيارات والأبواب والأقفال. بدون خبرة، بدون أدوات إضافية. في حقيبتك دائماً.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-zinc-500">اللون:</span>
            <span className="flex items-center gap-1.5 bg-zinc-100 border border-zinc-300 rounded-full px-3 py-1 text-xs font-bold text-zinc-700">
              <span className="w-3 h-3 rounded-full bg-zinc-500 border border-zinc-400 inline-block" />
              رمادي معدني (Steel Grey)
            </span>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mx-4 mt-4 grid grid-cols-4 gap-2">
          {[
            { icon: <Truck className="w-5 h-5" />, label: "شحن مجاني" },
            { icon: <Phone className="w-5 h-5" />, label: "تأكيد هاتفي" },
            { icon: <ShieldCheck className="w-5 h-5" />, label: "ضمان 60 يوم" },
            { icon: <BadgeCheck className="w-5 h-5" />, label: "دفع عند الاستلام" },
          ].map((b, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 bg-zinc-50 rounded-xl p-2.5 border border-zinc-100">
              <span className="text-orange-500">{b.icon}</span>
              <span className="text-[10px] font-bold text-zinc-600 text-center leading-tight">{b.label}</span>
            </div>
          ))}
        </div>

        {/* Countdown */}
        {countdownEnabled && (
          <div className="mx-4 mt-4 bg-zinc-900 text-white rounded-2xl p-4 flex items-center justify-between shadow-lg">
            <div>
              <p className="text-xs font-bold text-orange-400">⚡ عرض محدود المخزون</p>
              <p className="font-black text-sm mt-0.5">ينتهي العرض بعد:</p>
            </div>
            <div className="flex items-center gap-1.5">
              {[{ label: "ساعة", val: countdown.h }, { label: "دقيقة", val: countdown.m }, { label: "ثانية", val: countdown.s }].map((u, i, arr) => (
                <span key={i} className="flex items-center gap-1.5">
                  <span className="flex flex-col items-center">
                    <span className="bg-zinc-700 text-white font-black text-xl w-10 h-10 flex items-center justify-center rounded-lg">{Pad(u.val)}</span>
                    <span className="text-[9px] text-zinc-400 mt-0.5">{u.label}</span>
                  </span>
                  {i < arr.length - 1 && <span className="text-zinc-500 font-black text-xl self-start mt-1">:</span>}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Bundle Selector */}
        <div className="px-4 mt-5">
          <p className="text-sm font-black text-zinc-800 mb-3">اختر عرضك:</p>
          <div className="space-y-2.5">
            {activeBundles.map((bundle) => {
              const isActive = selectedBundle.id === bundle.id;
              const savings = (bundle.originalPrice ?? 0) - bundle.price;
              return (
                <button
                  key={bundle.id}
                  onClick={() => setSelectedBundle(bundle)}
                  className={`w-full text-right relative rounded-2xl border-2 p-4 transition-all duration-200 ${isActive ? "border-orange-500 bg-orange-50 shadow-md" : "border-zinc-200 bg-white hover:border-zinc-300"}`}
                >
                  {bundle.badge && (
                    <div className="absolute -top-3 right-4 bg-orange-500 text-white text-[11px] font-black px-3 py-0.5 rounded-full shadow-sm">
                      {bundle.badge}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 flex-1">
                      <div className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${isActive ? "border-orange-500 bg-orange-500" : "border-zinc-300"}`}>
                        {isActive && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <div>
                        <p className="font-black text-zinc-900 text-sm">{bundle.name}</p>
                        <p className="text-xs text-zinc-500 mt-0.5">{bundle.desc}</p>
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xl font-black text-zinc-900">{bundle.price}</span>
                        <span className="text-xs font-bold text-zinc-500">ريال</span>
                      </div>
                      {bundle.originalPrice && (
                        <div className="flex items-center gap-1 justify-end">
                          <span className="text-xs text-zinc-400 line-through">{bundle.originalPrice}</span>
                          {savings > 0 && (
                            <span className="text-[10px] font-black text-green-600 bg-green-50 px-1.5 rounded-full">وفر {savings}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main CTA */}
        <div className="px-4 mt-5">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={scrollToForm}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-lg py-4 rounded-2xl shadow-lg shadow-orange-200 transition-colors flex items-center justify-center gap-2"
          >
            <Zap className="w-5 h-5" />
            {ctaText}
          </motion.button>
          <p className="text-center text-xs text-zinc-400 mt-2 font-medium">لا توجد رسوم مسبقة — تدفع عند الاستلام فقط</p>
        </div>

        {/* Features Grid */}
        <div className="px-4 mt-8">
          <h2 className="text-lg font-black text-zinc-900 mb-4">لماذا SS002 Pro؟</h2>
          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-zinc-50 rounded-2xl p-4 border border-zinc-100"
              >
                <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center text-orange-500 mb-3">{f.icon}</div>
                <p className="font-black text-zinc-900 text-sm">{f.title}</p>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Stats Row */}
        <div className="mx-4 mt-6 bg-zinc-900 rounded-2xl p-5 grid grid-cols-3 gap-4 text-white">
          {[
            { icon: <Users className="w-5 h-5" />, value: "+1,200", label: "عميل راضٍ" },
            { icon: <TrendingUp className="w-5 h-5" />, value: "4.9★", label: "تقييم متوسط" },
            { icon: <Clock className="w-5 h-5" />, value: "1-3", label: "أيام توصيل" },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div className="text-orange-400 flex justify-center mb-1.5">{s.icon}</div>
              <p className="font-black text-lg">{s.value}</p>
              <p className="text-[10px] text-zinc-400 font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Before/After Comparison */}
        <div className="px-4 mt-8">
          <h2 className="text-lg font-black text-zinc-900 mb-1">شاهد الفرق</h2>
          <p className="text-sm text-zinc-500 mb-4">في السيارة أو الباب — تفتح في ثوانٍ</p>
          <div className="grid grid-cols-2 gap-3">
            {[{ img: beforeAfterCarImg, label: "باب السيارة" }, { img: beforeAfterDoorImg, label: "باب المنزل" }].map((item, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-zinc-100 shadow-sm">
                <img src={item.img} alt={item.label} className="w-full aspect-[4/3] object-cover" />
                <div className="bg-zinc-50 px-3 py-2">
                  <p className="text-xs font-black text-zinc-700">{item.label}</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">يفتح في أقل من 30 ثانية</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* VS Locksmith Comparison */}
        <div className="px-4 mt-8">
          <h2 className="text-lg font-black text-zinc-900 mb-1">مقارنة شاملة</h2>
          <p className="text-sm text-zinc-500 mb-4">SS002 Pro مقابل انتظار الفني</p>
          <div className="rounded-2xl border border-zinc-200 overflow-hidden">
            <div className="grid grid-cols-3 bg-zinc-900 text-white text-xs font-black py-3">
              <div className="px-3">المميزة</div>
              <div className="px-3 text-center text-orange-400">SS002 Pro</div>
              <div className="px-3 text-center text-zinc-400">فني مفاتيح</div>
            </div>
            {COMPARISON.map((row, i) => (
              <div key={i} className={`grid grid-cols-3 text-xs py-3 items-center ${i % 2 === 0 ? "bg-white" : "bg-zinc-50"}`}>
                <div className="px-3 font-bold text-zinc-700">{row.feature}</div>
                <div className="px-3 text-center">
                  <span className="font-black text-green-600 leading-tight">{row.us}</span>
                </div>
                <div className="px-3 text-center text-zinc-400">{row.them}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div className="px-4 mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black text-zinc-900">آراء العملاء</h2>
            <div className="flex items-center gap-1.5 text-sm font-bold text-zinc-600">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />)}</div>
              {avgRating}
            </div>
          </div>
          <div className="space-y-3">
            {REVIEWS.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-zinc-50 rounded-2xl p-4 border border-zinc-100"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 bg-orange-500 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0">
                      {r.name[0]}
                    </div>
                    <div>
                      <p className="font-black text-zinc-900 text-sm">{r.name}</p>
                      <p className="text-[10px] text-zinc-400">{r.city} · {r.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <div className="flex">{[...Array(r.rating)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />)}</div>
                    {r.verified && <BadgeCheck className="w-3.5 h-3.5 text-green-500 ml-1" />}
                  </div>
                </div>
                <p className="text-sm text-zinc-600 mt-3 leading-relaxed">{r.text}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Guarantee Section */}
        <div className="mx-4 mt-8 bg-green-50 rounded-2xl p-5 border border-green-100 flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-green-500 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="font-black text-green-800 text-base">ضمان استرجاع 60 يوماً</p>
            <p className="text-sm text-green-700 mt-1 leading-relaxed">
              إذا لم تكن راضياً عن المنتج لأي سبب خلال 60 يوماً من الشراء — نرد لك المبلغ كاملاً. بدون أسئلة وبدون أي شرط.
            </p>
            <div className="flex items-center gap-1.5 mt-2.5">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-xs font-bold text-green-700">لا تحتاج إلى إثبات أو سبب</span>
            </div>
          </div>
        </div>

        {/* Alert: Stock Warning */}
        <div className="mx-4 mt-5 bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
          <div>
            <p className="text-sm font-black text-red-700">تنبيه: مخزون محدود</p>
            <p className="text-xs text-red-600 mt-0.5">{stockCount} قطع فقط متبقية بهذا السعر. قد ترتفع الأسعار بعد نفاد المخزون.</p>
          </div>
        </div>

        {/* Order Form */}
        <div className="px-4 mt-6" ref={formRef}>
          {!showForm ? (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowForm(true)}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-lg py-4 rounded-2xl shadow-lg shadow-orange-200 transition-colors flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5" />
              {ctaText}
            </motion.button>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border-2 border-orange-500 p-5 shadow-xl shadow-orange-50"
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                    <Package className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-black text-zinc-900 text-sm">تأكيد طلبك</p>
                    <p className="text-xs text-zinc-500">{selectedBundle.name} — {selectedBundle.price} ريال</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <Label className="text-xs font-bold text-zinc-700 mb-1.5 block">الاسم الكريم</Label>
                    <Input
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      placeholder="مثال: خالد المنصوري"
                      className="h-12 text-sm font-medium rounded-xl border-zinc-200 focus:border-orange-500 focus:ring-orange-500"
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-bold text-zinc-700 mb-1.5 block">رقم الجوال</Label>
                    <Input
                      value={formPhone}
                      onChange={e => setFormPhone(e.target.value)}
                      placeholder="+974 XXXX XXXX"
                      type="tel"
                      className="h-12 text-sm font-medium rounded-xl border-zinc-200 focus:border-orange-500 focus:ring-orange-500"
                      dir="ltr"
                    />
                  </div>
                  {formError && (
                    <p className="text-xs font-bold text-red-600 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> {formError}
                    </p>
                  )}

                  <div className="bg-orange-50 rounded-xl p-3 border border-orange-100">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-zinc-700">{selectedBundle.name}</span>
                      <span className="font-black text-zinc-900">{selectedBundle.price} ريال</span>
                    </div>
                    <div className="flex items-center justify-between text-xs mt-1">
                      <span className="text-zinc-500">التوصيل</span>
                      <span className="font-black text-green-600">مجاني</span>
                    </div>
                    <div className="border-t border-orange-200 mt-2 pt-2 flex items-center justify-between">
                      <span className="font-black text-zinc-900 text-sm">المجموع</span>
                      <span className="font-black text-orange-600 text-lg">{selectedBundle.price} ريال</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-base h-13 rounded-xl shadow-lg shadow-orange-200 flex items-center justify-center gap-2"
                    style={{ height: "52px" }}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    تأكيد الطلب — الدفع عند الاستلام
                  </Button>
                  <p className="text-center text-xs text-zinc-400 font-medium">
                    سيتصل بك فريقنا خلال ساعات لتأكيد الطلب
                  </p>
                </form>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Payment Methods */}
        <div className="px-4 mt-5">
          <div className="flex items-center justify-center gap-3 flex-wrap">
            {["الدفع نقداً", "بطاقة Visa", "بطاقة Mastercard"].map((m, i) => (
              <span key={i} className="text-xs font-bold text-zinc-500 bg-zinc-50 border border-zinc-200 px-3 py-1.5 rounded-lg">
                {m}
              </span>
            ))}
          </div>
          <p className="text-center text-[11px] text-zinc-400 mt-2">جميع المدفوعات آمنة ومحمية</p>
        </div>

        {/* FAQ */}
        <div className="px-4 mt-8">
          <h2 className="text-lg font-black text-zinc-900 mb-4">الأسئلة الشائعة</h2>
          <Accordion type="single" collapsible className="space-y-2">
            {FAQS.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border border-zinc-100 rounded-2xl px-4 overflow-hidden bg-white">
                <AccordionTrigger className="text-sm font-black text-zinc-900 py-4 hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-zinc-600 leading-relaxed pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Final CTA */}
        <div className="px-4 mt-8">
          <div className="bg-zinc-900 rounded-2xl p-6 text-white text-center">
            <p className="font-black text-xl mb-2">جاهز تأمن نفسك؟</p>
            <p className="text-sm text-zinc-400 mb-4 leading-relaxed">انضم لأكثر من 1,200 عميل راضٍ في قطر. أداة واحدة تحل ألف موقف.</p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={scrollToForm}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-base py-4 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5" />
              اطلب الآن بسعر العرض
            </motion.button>
            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-zinc-400">
              <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> شحن مجاني</span>
              <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> ضمان 60 يوم</span>
              <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> تأكيد هاتفي</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 mt-8 pb-4">
          <div className="border-t border-zinc-100 pt-6 text-center">
            <p className="font-black text-zinc-900 text-lg mb-1">طوارئ برو</p>
            <p className="text-xs text-zinc-400">الحل الذكي لطوارئ السيارة والمنزل في قطر</p>
            <p className="text-xs text-zinc-300 mt-4">© 2025 طوارئ برو — جميع الحقوق محفوظة</p>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-zinc-100 shadow-2xl px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <div className="flex-1">
            <p className="text-xs font-black text-zinc-900">{selectedBundle.name}</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-zinc-900">{selectedBundle.price}</span>
              <span className="text-xs text-zinc-500">ريال</span>
              {selectedBundle.originalPrice && (
                <span className="text-xs text-zinc-400 line-through">{selectedBundle.originalPrice}</span>
              )}
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={scrollToForm}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-black text-sm py-3.5 rounded-xl shadow-lg shadow-orange-200 transition-colors flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" />
            اطلب الآن
          </motion.button>
        </div>
      </div>
    </div>
  );
}
