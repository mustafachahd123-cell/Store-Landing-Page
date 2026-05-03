import { Router } from "express";
import { getMedia } from "../lib/store";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/", requireAuth, (_req, res) => {
  const media = getMedia().map((m) => ({
    filename: m.filename,
    originalName: m.filename,
    size: m.size,
    type: "image/jpeg",
    url: m.url,
    uploadedAt: m.createdAt,
  }));
  res.json(media);
});

export default router;
