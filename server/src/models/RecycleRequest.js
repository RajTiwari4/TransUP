import mongoose from "mongoose";

// Approx. CO₂ saved (kg) per kg of recycled material — used for the impact score.
export const CARBON_FACTORS = {
  paper: 0.9,
  plastic: 1.5,
  metal: 2.0,
  cardboard: 0.8,
  ewaste: 3.0,
};

const recycleRequestSchema = new mongoose.Schema(
  {
    requestCode: { type: String, unique: true }, // RC-5021
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    material: {
      type: String,
      enum: ["paper", "plastic", "metal", "cardboard", "ewaste"],
      required: true,
    },
    weightKg: { type: Number, required: true, min: 0 },
    image: { type: String, default: "" },
    imagePublicId: { type: String, default: null },
    address: { type: String, required: true },
    location: {
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.209 },
    },
    carbonSavedKg: { type: Number, default: 0 },
    impactScore: { type: Number, default: 0 },
    estimatedValue: { type: Number, default: 0 }, // marketplace payout (₹)

    status: {
      type: String,
      enum: ["pending", "assigned", "in-progress", "collected", "cancelled"],
      default: "pending",
      index: true,
    },
    truck: { type: mongoose.Schema.Types.ObjectId, ref: "Truck", default: null },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    collectedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

recycleRequestSchema.pre("save", function (next) {
  if (!this.requestCode) {
    this.requestCode = "RC-" + Math.floor(1000 + Math.random() * 9000);
  }
  const factor = CARBON_FACTORS[this.material] ?? 1;
  this.carbonSavedKg = +(this.weightKg * factor).toFixed(2);
  this.impactScore = Math.round(this.carbonSavedKg * 10);
  next();
});

export default mongoose.model("RecycleRequest", recycleRequestSchema);
