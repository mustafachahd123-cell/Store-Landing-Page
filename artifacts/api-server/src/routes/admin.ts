import { Router } from "express";
import path from "path";
import fs from "fs";
import { validateCredentials, createToken, requireAuth } from "../lib/auth";
import { addMedia, getMedia, deleteMedia, UPLOADS_DIR } from "../lib/store";

const router = Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) { res.status(400).json({ error: "username and password are required" }); return; }
  if (!validateCredentials(username, password)) { res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" }); return; }
  res.json({ token: createToken(username) });
});

router.get("/verify", requireAuth, (_req, res) => {
  res.json({ ok: true });
});

router.post("/upload-image", requireAuth, (req, res) => {
  const { base64, filename } = req.body as { base64?: string; filename?: string };
  if (!base64 || !filename) { res.status(400).json({ error: "base64 and filename required" }); return; }
  try {
    const matches = base64.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
    if (!matches) { res.status(400).json({ error: "Invalid base64 format" }); return; }
    const ext = matches[1].split("/")[1]?.replace("jpeg", "jpg") ?? "jpg";
    const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const filePath = path.join(UPLOADS_DIR, safeName);
    fs.writeFileSync(filePath, Buffer.from(matches[2], "base64"));
    const stat = fs.statSync(filePath);
    addMedia({ filename: safeName, url: `/api/uploads/${safeName}`, size: stat.size, originalName: filename, type: `image/${ext}`, uploadedAt: new Date().toISOString() } as Parameters<typeof addMedia>[0]);
    res.json({ filename: safeName, url: `/api/uploads/${safeName}` });
  } catch (err) {
    res.status(500).json({ error: "Upload failed" });
  }
});

router.delete("/delete-image/:filename", requireAuth, (req, res) => {
  const media = getMedia();
  const item = media.find((m) => m.filename === req.params.filename);
  if (!item) { res.status(404).json({ error: "File not found" }); return; }
  const deleted = deleteMedia(item.id);
  if (!deleted) { res.status(500).json({ error: "Failed to delete" }); return; }
  res.json({ ok: true });
});

export default router;
