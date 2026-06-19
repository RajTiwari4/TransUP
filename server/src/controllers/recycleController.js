import RecycleRequest, { CARBON_FACTORS } from "../models/RecycleRequest.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadImage } from "../config/cloudinary.js";
import { notify } from "../utils/notify.js";

// Indicative marketplace payout (₹/kg)
const PRICE_PER_KG = { paper: 12, plastic: 18, metal: 35, cardboard: 8, ewaste: 60 };

const populate = (q) =>
  q
    .populate("user", "name email phone")
    .populate("truck", "truckId name")
    .populate("driver", "name phone");

// POST /api/recycle  (citizen) — multipart with optional `image`
export const createRecycle = asyncHandler(async (req, res) => {
  const { material, weightKg, address, location } = req.body;
  if (!material || !weightKg || !address) {
    return res.status(400).json({ message: "Material, weight and address are required" });
  }
  if (!CARBON_FACTORS[material]) return res.status(400).json({ message: "Unknown material" });

  let image = req.body.image || "";
  let imagePublicId = null;
  if (req.file) {
    const result = await uploadImage(req.file.buffer, "transup/recycle");
    image = result.url;
    imagePublicId = result.publicId;
  } else if (!image) {
    image = (await uploadImage(null)).url;
  }

  const doc = new RecycleRequest({
    user: req.user._id,
    material,
    weightKg: Number(weightKg),
    address,
    location: location ? JSON.parse(typeof location === "string" ? location : JSON.stringify(location)) : undefined,
    image,
    imagePublicId,
    estimatedValue: Math.round((PRICE_PER_KG[material] || 10) * Number(weightKg)),
  });
  await doc.save();

  await notify({
    audience: "admin",
    title: "New recyclable submission",
    message: `${req.user.name} listed ${weightKg}kg of ${material}.`,
    type: "recycle",
    link: "/admin/recycle",
  });

  res.status(201).json(doc);
});

// GET /api/recycle
export const getRecycle = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === "citizen") filter.user = req.user._id;
  if (req.user.role === "driver") filter.driver = req.user._id;
  if (req.query.status) filter.status = req.query.status;
  const list = await populate(RecycleRequest.find(filter)).sort({ createdAt: -1 });
  res.json(list);
});

// PUT /api/recycle/:id/assign  { truck, driver } (admin)
export const assignRecycle = asyncHandler(async (req, res) => {
  const { truck, driver } = req.body;
  const doc = await RecycleRequest.findById(req.params.id);
  if (!doc) return res.status(404).json({ message: "Request not found" });
  doc.truck = truck || doc.truck;
  doc.driver = driver || doc.driver;
  doc.status = "assigned";
  await doc.save();
  if (truck) await Truck.findByIdAndUpdate(truck, { status: "on-route" });
  if (driver) {
    await notify({
      user: driver,
      audience: "driver",
      title: "Recyclable pickup assigned",
      message: `${doc.requestCode}: ${doc.weightKg}kg ${doc.material}.`,
      type: "recycle",
      link: "/driver",
    });
  }
  res.json(await populate(RecycleRequest.findById(doc._id)));
});

// PUT /api/recycle/:id/status  { status }
export const updateRecycleStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const doc = await RecycleRequest.findById(req.params.id);
  if (!doc) return res.status(404).json({ message: "Request not found" });
  doc.status = status;
  if (status === "collected") {
    doc.collectedAt = new Date();
    if (doc.truck) await Truck.findByIdAndUpdate(doc.truck, { status: "available" });
    // Reward the citizen with impact score + reward points
    await User.findByIdAndUpdate(doc.user, {
      $inc: { recyclingImpactScore: doc.impactScore, rewardPoints: Math.round(doc.impactScore / 2) },
    });
    await notify({
      user: doc.user,
      audience: "user",
      title: "Recyclables collected",
      message: `+${doc.impactScore} impact score · ${doc.carbonSavedKg}kg CO₂ saved.`,
      type: "recycle",
    });
  }
  await doc.save();
  res.json(await populate(RecycleRequest.findById(doc._id)));
});

// DELETE /api/recycle/:id
export const deleteRecycle = asyncHandler(async (req, res) => {
  const doc = await RecycleRequest.findById(req.params.id);
  if (!doc) return res.status(404).json({ message: "Request not found" });
  if (req.user.role === "citizen" && String(doc.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not allowed" });
  }
  await doc.deleteOne();
  res.json({ message: "Request removed" });
});
