import { Router } from "express";
import { body, validationResult } from "express-validator";
import { ordersStore, productsStore } from "../data/store.js";
import { authenticate, isAdmin } from "../middleware/auth.js";
import { randomUUID } from "crypto";

const router = Router();

// POST /api/orders — create order (authenticated)
router.post(
  "/",
  authenticate,
  [
    body("items").isArray({ min: 1 }).withMessage("Cart cannot be empty"),
    body("items.*.productId").notEmpty(),
    body("items.*.quantity").isInt({ min: 1 }),
    body("shipping.name").trim().notEmpty().escape(),
    body("shipping.phone").trim().notEmpty().escape(),
    body("shipping.address").trim().notEmpty().escape(),
    body("shipping.city").trim().notEmpty().escape(),
    body("shipping.zip").trim().notEmpty().escape(),
    body("ageVerified").equals("true").withMessage("Age verification required"),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { items, shipping } = req.body;

    // Validate stock and calculate total
    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = productsStore.getById(item.productId);
      if (!product) {
        return res
          .status(400)
          .json({ error: `Product ${item.productId} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${product.brand} ${product.name}. Available: ${product.stock}`,
        });
      }

      total += product.price * item.quantity;
      orderItems.push({
        productId: product.id,
        brand: product.brand,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      });
    }

    // Decrement stock
    for (const item of items) {
      const product = productsStore.getById(item.productId);
      productsStore.update(item.productId, {
        stock: product.stock - item.quantity,
      });
    }

    const order = {
      id: "ORD-" + randomUUID().slice(0, 8).toUpperCase(),
      userId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      items: orderItems,
      shipping,
      total: Math.round(total * 100) / 100,
      status: "pending",
      ageVerified: true,
      createdAt: new Date().toISOString(),
    };

    ordersStore.create(order);
    res.status(201).json(order);
  },
);

// GET /api/orders — user's own orders (admin sees all)
router.get("/", authenticate, (req, res) => {
  let orders;
  if (req.user.role === "admin") {
    orders = ordersStore.getAll();
  } else {
    orders = ordersStore.find((o) => o.userId === req.user.id);
  }
  // Sort newest first
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(orders);
});

// GET /api/orders/stats — admin dashboard stats
router.get("/stats", authenticate, isAdmin, (_req, res) => {
  const orders = ordersStore.getAll();
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const statusBreakdown = {};
  orders.forEach((o) => {
    statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;
  });

  // Recent orders (last 10)
  const recent = orders
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  res.json({
    totalOrders,
    totalRevenue,
    pendingOrders,
    statusBreakdown,
    recent,
  });
});

// PATCH /api/orders/:id/status — update order status (admin)
router.patch(
  "/:id/status",
  authenticate,
  isAdmin,
  [
    body("status").isIn([
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ]),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ error: "Invalid status" });

    const order = ordersStore.update(req.params.id, {
      status: req.body.status,
    });
    if (!order) return res.status(404).json({ error: "Order not found" });

    // If cancelled, restore stock
    if (req.body.status === "cancelled") {
      for (const item of order.items) {
        const product = productsStore.getById(item.productId);
        if (product) {
          productsStore.update(item.productId, {
            stock: product.stock + item.quantity,
          });
        }
      }
    }

    res.json(order);
  },
);

export default router;
