import { Router } from "express";
import { body, validationResult } from "express-validator";
import { contactStore } from "../data/store.js";
import { authenticate, isAdmin } from "../middleware/auth.js";
import { randomUUID } from "crypto";

const router = Router();

// POST /api/contact — public
router.post(
  "/",
  [
    body("name").trim().notEmpty().withMessage("Name is required").escape(),
    body("email")
      .isEmail()
      .withMessage("Valid email required")
      .normalizeEmail(),
    body("message")
      .trim()
      .notEmpty()
      .withMessage("Message is required")
      .escape(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const contact = {
      id: randomUUID(),
      name: req.body.name,
      email: req.body.email,
      message: req.body.message,
      read: false,
      createdAt: new Date().toISOString(),
    };

    contactStore.create(contact);
    res.status(201).json({ message: "Message sent successfully" });
  },
);

// GET /api/contact — admin only
router.get("/", authenticate, isAdmin, (_req, res) => {
  const messages = contactStore.getAll();
  messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(messages);
});

// PATCH /api/contact/:id/read — mark as read
router.patch("/:id/read", authenticate, isAdmin, (req, res) => {
  const msg = contactStore.update(req.params.id, { read: true });
  if (!msg) return res.status(404).json({ error: "Message not found" });
  res.json(msg);
});

// DELETE /api/contact/:id — delete message
router.delete("/:id", authenticate, isAdmin, (req, res) => {
  const deleted = contactStore.delete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Message not found" });
  res.json({ message: "Deleted" });
});

export default router;
