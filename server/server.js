import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import bcrypt from "bcryptjs";
import { usersStore } from "./data/store.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import contactRoutes from "./routes/contact.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Security
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173" ||
      "http://localhost:5174",
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));

// Rate limiting on auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: "Too many attempts, please try again later" },
});
app.use("/api/auth", authLimiter);

// Serve uploaded files (if any)
app.use("/uploads", express.static(join(__dirname, "uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/contact", contactRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Seed admin user on first run
async function seedAdmin() {
  const existing = usersStore.findOne((u) => u.role === "admin");
  if (!existing) {
    const passwordHash = await bcrypt.hash("Admin@123", 12);
    usersStore.create({
      id: "admin-001",
      name: "Shop Admin",
      email: "admin@vino.com",
      passwordHash,
      role: "admin",
      createdAt: new Date().toISOString(),
    });
    console.log("Admin user seeded: admin@vino.com / Admin@123");
  }
}

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

seedAdmin().then(() => {
  app.listen(PORT, () => {
    console.log(`Vino server running on http://localhost:${PORT}`);
  });
});
