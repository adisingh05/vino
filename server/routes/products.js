import { Router } from "express";
import { body, query, validationResult } from "express-validator";
import { productsStore } from "../data/store.js";
import { authenticate, isAdmin } from "../middleware/auth.js";
import { randomUUID } from "crypto";

const router = Router();

// GET /api/products — public, with search/filter/sort
router.get("/", (req, res) => {
  let products = productsStore.getAll();

  // Filter by category
  const { category, search, sort, minPrice, maxPrice } = req.query;
  if (category && category !== "all") {
    products = products.filter((p) => p.category === category);
  }

  // Search by name or brand
  if (search) {
    const q = search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q),
    );
  }

  // Price range filter
  if (minPrice) products = products.filter((p) => p.price >= Number(minPrice));
  if (maxPrice) products = products.filter((p) => p.price <= Number(maxPrice));

  // Sort
  if (sort === "price-asc") products.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") products.sort((a, b) => b.price - a.price);
  else if (sort === "name")
    products.sort((a, b) => a.brand.localeCompare(b.brand));
  else if (sort === "newest")
    products.sort((a, b) => (b.year || 0) - (a.year || 0));

  res.json(products);
});

// GET /api/products/stats — admin dashboard stats
router.get("/stats", authenticate, isAdmin, (_req, res) => {
  const products = productsStore.getAll();
  const totalProducts = products.length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const categories = {};
  products.forEach((p) => {
    categories[p.category] = (categories[p.category] || 0) + 1;
  });

  res.json({ totalProducts, lowStock, outOfStock, totalValue, categories });
});

// GET /api/products/:id — single product
router.get("/:id", (req, res) => {
  const product = productsStore.getById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// POST /api/products — admin only
router.post(
  "/",
  authenticate,
  isAdmin,
  [
    body("brand").trim().notEmpty().escape(),
    body("name").trim().notEmpty().escape(),
    body("category").isIn(["wine", "beer", "spirits"]),
    body("type").trim().notEmpty().escape(),
    body("price").isFloat({ min: 0 }),
    body("stock").isInt({ min: 0 }),
    body("description").trim().notEmpty().escape(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const product = {
      id: "p" + randomUUID().slice(0, 8),
      ...req.body,
      taste: req.body.taste || [],
      texture: req.body.texture || "",
      image: req.body.image || "/assets/red.png",
      featured: req.body.featured || false,
      year: req.body.year || null,
      origin: req.body.origin || "",
      alcohol: req.body.alcohol || "",
      volume: req.body.volume || "",
      serving: req.body.serving || "",
      pairing: req.body.pairing || "",
      createdAt: new Date().toISOString(),
    };

    productsStore.create(product);
    res.status(201).json(product);
  },
);

// PUT /api/products/:id — admin only
router.put("/:id", authenticate, isAdmin, (req, res) => {
  const product = productsStore.getById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const updated = productsStore.update(req.params.id, req.body);
  res.json(updated);
});

// DELETE /api/products/:id — admin only
router.delete("/:id", authenticate, isAdmin, (req, res) => {
  const deleted = productsStore.delete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Product not found" });
  res.json({ message: "Product deleted" });
});

// PATCH /api/products/:id/stock — update stock level
router.patch(
  "/:id/stock",
  authenticate,
  isAdmin,
  [body("stock").isInt({ min: 0 })],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ error: "Invalid stock value" });

    const product = productsStore.update(req.params.id, {
      stock: req.body.stock,
    });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  },
);

export default router;
