import { Router } from "express";
import { getSettings, updateSettings } from "../lib/store";
import { requireAuth } from "../lib/auth";

const router = Router();

router.get("/", (_req, res) => { res.json(getSettings()); });
router.patch("/", requireAuth, (req, res) => { res.json(updateSettings(req.body as Parameters<typeof updateSettings>[0])); });

export default router;
