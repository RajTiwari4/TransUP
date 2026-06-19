import mongoose from "mongoose";

const binSchema = new mongoose.Schema(
  {
    binId: { type: String, required: true, unique: true }, // e.g. BIN-01
    label: { type: String, required: true }, // human friendly location name
    location: {
      address: { type: String, default: "" },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    fillPercentage: { type: Number, default: 0, min: 0, max: 100 },
    capacityLitres: { type: Number, default: 240 },
    wasteType: {
      type: String,
      enum: ["general", "recyclable", "organic", "mixed"],
      default: "mixed",
    },
    // Derived but stored for fast querying: green | yellow | red
    status: {
      type: String,
      enum: ["green", "yellow", "red"],
      default: "green",
      index: true,
    },
    lastEmptiedAt: { type: Date, default: Date.now },
    sensorBattery: { type: Number, default: 100 },
  },
  { timestamps: true }
);

// Keep status in sync with fill level (95%+ is critical → triggers a pickup task)
binSchema.methods.recomputeStatus = function () {
  if (this.fillPercentage >= 80) this.status = "red";
  else if (this.fillPercentage >= 55) this.status = "yellow";
  else this.status = "green";
  return this.status;
};

binSchema.pre("save", function (next) {
  this.recomputeStatus();
  next();
});

export default mongoose.model("Bin", binSchema);
