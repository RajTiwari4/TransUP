import PickupRequest from "../models/PickupRequest.js";
import User from "../models/User.js";
import Truck from "../models/Truck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notify } from "../utils/notify.js";

const populate = (q) =>
  q
    .populate("user", "name email phone")
    .populate("truck", "truckId name plateNumber")
    .populate("driver", "name phone");

// POST /api/pickups  (citizen)
export const createPickup = asyncHandler(async (req, res) => {
  const { wasteType, weightKg, address, location, scheduledDate, scheduledTime, notes } = req.body;
  if (!address || !scheduledDate) {
    return res.status(400).json({ message: "Address and scheduled date are required" });
  }
  const pickup = await PickupRequest.create({
    user: req.user._id,
    wasteType,
    weightKg,
    address,
    location,
    scheduledDate,
    scheduledTime,
    notes,
  });
  await notify({
    audience: "admin",
    title: "New pickup request",
    message: `${req.user.name} requested a ${wasteType || "household"} pickup.`,
    type: "pickup",
    severity: "info",
    link: "/admin/pickups",
  });
  res.status(201).json(pickup);
});

// GET /api/pickups  — admin: all; citizen: own; driver: assigned
export const getPickups = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (req.user.role === "citizen") filter.user = req.user._id;
  if (req.user.role === "driver") filter.driver = req.user._id;
  if (status) filter.status = status;
  const pickups = await populate(PickupRequest.find(filter)).sort({ createdAt: -1 });
  res.json(pickups);
});

// GET /api/pickups/:id
export const getPickup = asyncHandler(async (req, res) => {
  const pickup = await populate(PickupRequest.findById(req.params.id));
  if (!pickup) return res.status(404).json({ message: "Request not found" });
  res.json(pickup);
});

// PUT /api/pickups/:id/assign  (admin)  { truck, driver }
export const assignPickup = asyncHandler(async (req, res) => {
  const { truck, driver } = req.body;
  const pickup = await PickupRequest.findById(req.params.id);
  if (!pickup) return res.status(404).json({ message: "Request not found" });

  pickup.truck = truck || pickup.truck;
  pickup.driver = driver || pickup.driver;
  pickup.status = "assigned";
  await pickup.save();

  if (truck) await Truck.findByIdAndUpdate(truck, { status: "on-route" });
  if (driver) {
    await User.findByIdAndUpdate(driver, { isAvailable: false });
    await notify({
      user: driver,
      audience: "driver",
      title: "New pickup assigned",
      message: `Pickup ${pickup.requestCode} at ${pickup.address}.`,
      type: "pickup",
      link: "/driver",
    });
  }
  res.json(await populate(PickupRequest.findById(pickup._id)));
});

// PUT /api/pickups/:id/status  { status }  (driver/admin)
export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const valid = ["pending", "assigned", "in-progress", "completed", "cancelled"];
  if (!valid.includes(status)) return res.status(400).json({ message: "Invalid status" });

  const pickup = await PickupRequest.findById(req.params.id);
  if (!pickup) return res.status(404).json({ message: "Request not found" });

  // Drivers may only update their own assigned task
  if (req.user.role === "driver" && String(pickup.driver) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not your assigned task" });
  }

  pickup.status = status;
  if (status === "completed") {
    pickup.completedAt = new Date();
    // free up truck + driver, award the citizen reward points
    if (pickup.truck) await Truck.findByIdAndUpdate(pickup.truck, { status: "available" });
    if (pickup.driver) await User.findByIdAndUpdate(pickup.driver, { isAvailable: true });
    await User.findByIdAndUpdate(pickup.user, { $inc: { rewardPoints: 25 } });
    await notify({
      user: pickup.user,
      audience: "user",
      title: "Pickup completed",
      message: `Your request ${pickup.requestCode} is complete. +25 reward points!`,
      type: "pickup",
      severity: "info",
    });
  }
  await pickup.save();
  res.json(await populate(PickupRequest.findById(pickup._id)));
});

// DELETE /api/pickups/:id
export const deletePickup = asyncHandler(async (req, res) => {
  const pickup = await PickupRequest.findById(req.params.id);
  if (!pickup) return res.status(404).json({ message: "Request not found" });
  if (req.user.role === "citizen" && String(pickup.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not allowed" });
  }
  await pickup.deleteOne();
  res.json({ message: "Request removed" });
});
