import { Router } from "express";
import { getPages, getPage, createPage, updatePage, deletePage } from "../lib/store";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/active", (_req, res) => {
  const pages = getPages();
  const active = pages.find((p) => p.active);
  if (!active) { res.json(null); return; }
  res.json({
    primaryImageIndex: 0,
    bundles: active.bundles,
    announcement: "🚀 الدفع عند الاستلام فقط | توصيل لجميع مناطق قطر",
    brandName: active.branding?.logoText ?? "طوارئ برو",
    heroTitle: active.heroTitle,
    heroDescription: active.heroSubtitle,
    uploadedImages: [],
    hiddenStaticImages: [],
    sections: active.sections ?? [],
    countdownEnabled: true,
    ctaButtonText: "اطلب الآن — الدفع عند الاستلام",
  });
});

router.get("/", requireAuth, (_req, res) => { res.json(getPages()); });

router.get("/:id", requireAuth, (req, res) => {
  const page = getPage(req.params.id);
  if (!page) { res.status(404).json({ error: "Page not found" }); return; }
  res.json(page);
});

router.post("/", requireAuth, (req, res) => {
  const { title, slug, active, bundles, sections, heroTitle, heroSubtitle, branding } = req.body as {
    title?: string; slug?: string; active?: boolean; bundles?: unknown[]; sections?: unknown[];
    heroTitle?: string; heroSubtitle?: string; branding?: Record<string, string>;
  };
  if (!title) { res.status(400).json({ error: "title is required" }); return; }
  res.status(201).json(createPage({
    title, slug: slug ?? title.toLowerCase().replace(/\s+/g, "-"),
    active: active ?? false,
    bundles: (bundles as Parameters<typeof createPage>[0]["bundles"]) ?? [],
    sections: (sections as Parameters<typeof createPage>[0]["sections"]) ?? [],
    heroTitle, heroSubtitle, branding,
  }));
});

router.patch("/:id", requireAuth, (req, res) => {
  const updated = updatePage(req.params.id, req.body as Parameters<typeof updatePage>[1]);
  if (!updated) { res.status(404).json({ error: "Page not found" }); return; }
  res.json(updated);
});

router.delete("/:id", requireAuth, (req, res) => {
  if (!deletePage(req.params.id)) { res.status(404).json({ error: "Page not found" }); return; }
  res.json({ ok: true });
});

export default router;
