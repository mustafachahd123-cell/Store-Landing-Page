import { Router } from "express";
import path from "path";
import fs from "fs";
import { getProducts, createProduct, updateProduct, deleteProduct, addMedia, UPLOADS_DIR } from "../lib/store";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/", (_req, res) => { res.json(getProducts()); });

router.post("/", requireAuth, (req, res) => {
  const { name, sku, weight, description, active, images } = req.body as {
    name?: string; sku?: string; weight?: string; description?: string; active?: boolean; images?: string[];
  };
  if (!name) { res.status(400).json({ error: "name is required" }); return; }
  res.status(201).json(createProduct({ name, sku: sku ?? "", weight, description, active: active ?? true, images: images ?? [] }));
});

router.patch("/:id", requireAuth, (req, res) => {
  const updated = updateProduct(req.params.id, req.body as Record<string, unknown>);
  if (!updated) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(updated);
});

router.delete("/:id", requireAuth, (req, res) => {
  if (!deleteProduct(req.params.id)) { res.status(404).json({ error: "Product not found" }); return; }
  res.json({ ok: true });
});

router.post("/:id/image", requireAuth, (req, res) => {
  const { base64, filename } = req.body as { base64?: string; filename?: string };
  if (!base64 || !filename) { res.status(400).json({ error: "base64 and filename required" }); return; }
  const product = getProducts().find((p) => p.id === req.params.id);
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  try {
    const matches = base64.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
    if (!matches) { res.status(400).json({ error: "Invalid base64" }); return; }
    const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const filePath = path.join(UPLOADS_DIR, safeName);
    fs.writeFileSync(filePath, Buffer.from(matches[2], "base64"));
    const stat = fs.statSync(filePath);
    addMedia({ filename: safeName, url: `/api/uploads/${safeName}`, size: stat.size, originalName: filename, type: matches[1], uploadedAt: new Date().toISOString() } as Parameters<typeof addMedia>[0]);
    const updated = updateProduct(req.params.id, { images: [...product.images, safeName] });
    res.json(updated);
  } catch { res.status(500).json({ error: "Upload failed" }); }
});

export default router;
