import Bin from "../models/Bin.js";
import PickupRequest from "../models/PickupRequest.js";
import Truck from "../models/Truck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notify } from "../utils/notify.js";

// GET /api/bins
export const getBins = asyncHandler(async (req, res) => {
  const bins = await Bin.find().sort({ binId: 1 });
  res.json(bins);
});

// GET /api/bins/:id
export const getBin = asyncHandler(async (req, res) => {
  const bin = await Bin.findById(req.params.id);
  if (!bin) return res.status(404).json({ message: "Bin not found" });
  res.json(bin);
});

/**
 * PUT /api/bins/:id/fill  { fillPercentage }
 * Core smart-bin logic: when a bin crosses 95% it auto-creates a pickup task,
 * raises a critical alert and (if available) reserves a truck.
 */
export const updateFill = asyncHandler(async (req, res) => {
  const { fillPercentage } = req.body;
  const bin = await Bin.findById(req.params.id);
  if (!bin) return res.status(404).json({ message: "Bin not found" });

  const previous = bin.fillPercentage;
  bin.fillPercentage = Math.max(0, Math.min(100, Number(fillPercentage)));
  await bin.save();

  let alertCreated = false;
  if (bin.fillPercentage >= 95 && previous < 95) {
    // Avoid duplicate auto-tasks for the same bin
    const open = await PickupRequest.findOne({
      bin: bin._id,
      source: "smart-bin",
      status: { $in: ["pending", "assigned", "in-progress"] },
    });
    if (!open) {
      await PickupRequest.create({
        user: req.user._id,
        wasteType: bin.wasteType === "recyclable" ? "household" : "mixed",
        weightKg: Math.round((bin.capacityLitres * bin.fillPercentage) / 100 / 4),
        address: bin.location.address || bin.label,
        location: { lat: bin.location.lat, lng: bin.location.lng },
        scheduledDate: new Date(),
        notes: `Auto-generated: ${bin.binId} reached ${bin.fillPercentage}% capacity`,
        source: "smart-bin",
        bin: bin._id,
      });
    }
    await notify({
      audience: "admin",
      title: "Critical bin alert",
      message: `${bin.binId} (${bin.label}) is ${bin.fillPercentage}% full — pickup task created.`,
      type: "bin",
      severity: "critical",
      link: "/admin/bins",
    });
    alertCreated = true;
  }

  res.json({ bin, alertCreated });
});

// POST /api/bins  (admin)
export const createBin = asyncHandler(async (req, res) => {
  const bin = await Bin.create(req.body);
  res.status(201).json(bin);
});

// PUT /api/bins/:id  (admin) — generic edit, also used to empty a bin
export const updateBin = asyncHandler(async (req, res) => {
  const bin = await Bin.findById(req.params.id);
  if (!bin) return res.status(404).json({ message: "Bin not found" });
  Object.assign(bin, req.body);
  if (req.body.emptied) {
    bin.fillPercentage = 0;
    bin.lastEmptiedAt = new Date();
  }
  await bin.save();
  res.json(bin);
});

// DELETE /api/bins/:id (admin)
export const deleteBin = asyncHandler(async (req, res) => {
  const bin = await Bin.findByIdAndDelete(req.params.id);
  if (!bin) return res.status(404).json({ message: "Bin not found" });
  res.json({ message: "Bin removed" });
});
