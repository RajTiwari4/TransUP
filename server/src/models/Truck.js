import mongoose from "mongoose";

const truckSchema = new mongoose.Schema(
  {
    truckId: { type: String, required: true, unique: true }, // TRK-01
    name: { type: String, required: true }, // "Collection Truck A"
    plateNumber: { type: String, required: true },
    capacityKg: { type: Number, default: 5000 },
    type: {
      type: String,
      enum: ["compactor", "tipper", "recycling", "hazardous"],
      default: "compactor",
    },
    status: {
      type: String,
      enum: ["available", "on-route", "maintenance"],
      default: "available",
      index: true,
    },
    fuelLevel: { type: Number, default: 100 },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    currentLocation: {
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.209 },
    },
    odometerKm: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Truck", truckSchema);
