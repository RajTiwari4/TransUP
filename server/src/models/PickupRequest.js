import mongoose from "mongoose";

const pickupRequestSchema = new mongoose.Schema(
  {
    requestCode: { type: String, unique: true }, // PU-1042
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    wasteType: {
      type: String,
      enum: ["household", "garden", "bulky", "construction", "hazardous", "mixed"],
      default: "household",
    },
    weightKg: { type: Number, default: 0 },
    address: { type: String, required: true },
    location: {
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.209 },
    },
    scheduledDate: { type: Date, required: true },
    scheduledTime: { type: String, default: "09:00" },
    notes: { type: String, default: "" },

    status: {
      type: String,
      enum: ["pending", "assigned", "in-progress", "completed", "cancelled"],
      default: "pending",
      index: true,
    },
    // null until completed; used to flag bin-triggered automatic tasks
    source: { type: String, enum: ["citizen", "smart-bin"], default: "citizen" },
    bin: { type: mongoose.Schema.Types.ObjectId, ref: "Bin", default: null },

    truck: { type: mongoose.Schema.Types.ObjectId, ref: "Truck", default: null },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

pickupRequestSchema.pre("save", function (next) {
  if (!this.requestCode) {
    this.requestCode = "PU-" + Math.floor(1000 + Math.random() * 9000);
  }
  next();
});

export default mongoose.model("PickupRequest", pickupRequestSchema);
