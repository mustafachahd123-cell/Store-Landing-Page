import { Router } from "express";
import { getOrders, getOrder, createOrder, updateOrder, deleteOrder } from "../lib/store";
import { requireAuth } from "../lib/auth";

const router = Router();

router.post("/", (req, res) => {
  const { customerName, customerPhone, bundle } = req.body as {
    customerName?: string; customerPhone?: string;
    bundle?: { id?: string; name: string; price: number };
  };
  if (!bundle?.name || bundle.price === undefined) { res.status(400).json({ error: "bundle is required" }); return; }
  const order = createOrder({
    customerName: customerName ?? "عميل",
    customerPhone: customerPhone ?? "",
    bundle: { id: bundle.id, name: bundle.name, price: bundle.price },
  });
  res.status(201).json(order);
});

router.get("/", requireAuth, (_req, res) => {
  const orders = getOrders().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(orders);
});

router.get("/:id", requireAuth, (req, res) => {
  const order = getOrder(req.params.id);
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(order);
});

router.patch("/:orderNumber/status", requireAuth, (req, res) => {
  const { status } = req.body as { status?: string };
  const orders = getOrders();
  const order = orders.find((o) => o.orderNumber === req.params.orderNumber);
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  const updated = updateOrder(order.id, { status: status as "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" });
  res.json(updated);
});

router.patch("/:id", requireAuth, (req, res) => {
  const updated = updateOrder(req.params.id, req.body as Record<string, unknown>);
  if (!updated) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(updated);
});

router.delete("/:orderNumber", requireAuth, (req, res) => {
  const orders = getOrders();
  const order = orders.find((o) => o.orderNumber === req.params.orderNumber);
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  deleteOrder(order.id);
  res.json({ ok: true });
});

export default router;
