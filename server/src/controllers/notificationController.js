import Notification from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// GET /api/notifications — scoped to the current user's role/identity
export const getNotifications = asyncHandler(async (req, res) => {
  let filter;
  if (req.user.role === "admin") {
    filter = { audience: "admin" };
  } else {
    filter = { user: req.user._id };
  }
  const items = await Notification.find(filter).sort({ createdAt: -1 }).limit(50);
  res.json(items);
});

// PUT /api/notifications/:id/read
export const markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findById(req.params.id);
  if (!n) return res.status(404).json({ message: "Notification not found" });
  n.read = true;
  await n.save();
  res.json(n);
});

// PUT /api/notifications/read-all
export const markAllRead = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? { audience: "admin" } : { user: req.user._id };
  await Notification.updateMany(filter, { read: true });
  res.json({ message: "All marked read" });
});
