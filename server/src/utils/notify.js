import Notification from "../models/Notification.js";

/**
 * Create a notification. Pass user=null + audience="admin" for an admin broadcast.
 */
export const notify = async ({
  user = null,
  audience = "admin",
  title,
  message,
  type = "system",
  severity = "info",
  link = "",
}) => {
  try {
    return await Notification.create({ user, audience, title, message, type, severity, link });
  } catch (err) {
    console.error("notify() failed:", err.message);
    return null;
  }
};
