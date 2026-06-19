import Truck from "../models/Truck.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// GET /api/trucks
export const getTrucks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const trucks = await Truck.find(filter).populate("driver", "name phone").sort({ truckId: 1 });
  res.json(trucks);
});

// POST /api/trucks (admin)
export const createTruck = asyncHandler(async (req, res) => {
  const truck = await Truck.create(req.body);
  res.status(201).json(truck);
});

// PUT /api/trucks/:id (admin)
export const updateTruck = asyncHandler(async (req, res) => {
  const truck = await Truck.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!truck) return res.status(404).json({ message: "Truck not found" });
  res.json(truck);
});

// DELETE /api/trucks/:id (admin)
export const deleteTruck = asyncHandler(async (req, res) => {
  const truck = await Truck.findByIdAndDelete(req.params.id);
  if (!truck) return res.status(404).json({ message: "Truck not found" });
  res.json({ message: "Truck removed" });
});
