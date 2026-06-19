import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ["citizen", "driver", "admin"],
      default: "citizen",
      index: true,
    },
    avatar: { type: String, default: "" },
    address: { type: String, default: "" },
    location: {
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.209 },
    },

    // Citizen gamification
    rewardPoints: { type: Number, default: 0 },
    recyclingImpactScore: { type: Number, default: 0 },

    // Driver-specific
    licenseNumber: { type: String, default: "" },
    assignedTruck: { type: mongoose.Schema.Types.ObjectId, ref: "Truck", default: null },
    isAvailable: { type: Boolean, default: true },

    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (entered) {
  return bcrypt.compare(entered, this.password);
};

export default mongoose.model("User", userSchema);
