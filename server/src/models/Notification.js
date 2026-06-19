import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    // null = broadcast to all admins
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    audience: {
      type: String,
      enum: ["user", "admin", "driver"],
      default: "admin",
      index: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["bin", "pickup", "event", "dump", "recycle", "route", "system"],
      default: "system",
    },
    severity: { type: String, enum: ["info", "warning", "critical"], default: "info" },
    read: { type: Boolean, default: false },
    link: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
