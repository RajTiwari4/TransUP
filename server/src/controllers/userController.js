import User from "../models/User.js";
import Truck from "../models/Truck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sanitize } from "./authController.js";

// GET /api/users?role=  (admin)
export const getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter)
    .populate("assignedTruck", "truckId name")
    .sort({ createdAt: -1 });
  res.json(users.map(sanitize));
});

// POST /api/users  (admin) — create drivers or admins
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, licenseNumber, assignedTruck } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: "Email already registered" });

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: ["driver", "admin", "citizen"].includes(role) ? role : "driver",
    licenseNumber,
    assignedTruck: assignedTruck || null,
  });
  if (assignedTruck) await Truck.findByIdAndUpdate(assignedTruck, { driver: user._id });
  res.status(201).json(sanitize(user));
});

// PUT /api/users/:id  (admin)
export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  const { name, phone, role, active, assignedTruck, licenseNumber, isAvailable } = req.body;
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (role !== undefined) user.role = role;
  if (active !== undefined) user.active = active;
  if (licenseNumber !== undefined) user.licenseNumber = licenseNumber;
  if (isAvailable !== undefined) user.isAvailable = isAvailable;
  if (assignedTruck !== undefined) {
    user.assignedTruck = assignedTruck || null;
    if (assignedTruck) await Truck.findByIdAndUpdate(assignedTruck, { driver: user._id });
  }
  await user.save();
  res.json(sanitize(user));
});

// DELETE /api/users/:id  (admin)
export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    return res.status(400).json({ message: "You cannot delete your own account" });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User removed" });
});
