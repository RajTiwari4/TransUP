import mongoose from "mongoose";

const dumpReportSchema = new mongoose.Schema(
  {
    reportCode: { type: String, unique: true }, // DR-3088
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    description: { type: String, required: true },
    image: { type: String, default: "" },
    imagePublicId: { type: String, default: null },
    location: {
      address: { type: String, default: "" },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
      index: true,
    },
    status: {
      type: String,
      enum: ["reported", "assigned", "in-progress", "resolved"],
      default: "reported",
      index: true,
    },
    assignedTruck: { type: mongoose.Schema.Types.ObjectId, ref: "Truck", default: null },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

dumpReportSchema.pre("save", function (next) {
  if (!this.reportCode) {
    this.reportCode = "DR-" + Math.floor(1000 + Math.random() * 9000);
  }
  next();
});

export default mongoose.model("DumpReport", dumpReportSchema);
