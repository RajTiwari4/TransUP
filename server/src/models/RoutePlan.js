import mongoose from "mongoose";

const stopSchema = new mongoose.Schema(
  {
    order: { type: Number, required: true },
    label: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    kind: { type: String, enum: ["bin", "pickup", "dump", "recycle"], default: "bin" },
    refId: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  { _id: false }
);

const routePlanSchema = new mongoose.Schema(
  {
    routeCode: { type: String, unique: true }, // RT-01
    name: { type: String, required: true }, // "Route A — North Zone"
    truck: { type: mongoose.Schema.Types.ObjectId, ref: "Truck", required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    stops: [stopSchema],
    distanceKm: { type: Number, default: 0 },
    estimatedMinutes: { type: Number, default: 0 },
    fuelSavingPercent: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["planned", "active", "completed"],
      default: "planned",
      index: true,
    },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("RoutePlan", routePlanSchema);
