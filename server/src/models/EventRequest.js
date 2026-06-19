import mongoose from "mongoose";

const eventRequestSchema = new mongoose.Schema(
  {
    requestCode: { type: String, unique: true }, // EV-2051
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    eventName: { type: String, required: true },
    eventType: {
      type: String,
      enum: ["wedding", "festival", "concert", "exhibition", "college", "other"],
      default: "other",
    },
    location: {
      address: { type: String, required: true },
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.209 },
    },
    eventDate: { type: Date, required: true },
    expectedCrowd: { type: Number, default: 0 },
    estimatedWasteKg: { type: Number, default: 0 },
    notes: { type: String, default: "" },

    status: {
      type: String,
      enum: ["pending", "assigned", "in-progress", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    assignedTrucks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Truck" }],
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

eventRequestSchema.pre("save", function (next) {
  if (!this.requestCode) {
    this.requestCode = "EV-" + Math.floor(1000 + Math.random() * 9000);
  }
  next();
});

export default mongoose.model("EventRequest", eventRequestSchema);
