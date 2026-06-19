import User from "../models/User.js";
import { signToken } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const sanitize = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  phone: u.phone,
  avatar: u.avatar,
  address: u.address,
  location: u.location,
  rewardPoints: u.rewardPoints,
  recyclingImpactScore: u.recyclingImpactScore,
  assignedTruck: u.assignedTruck,
  isAvailable: u.isAvailable,
  createdAt: u.createdAt,
});

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: "Email already registered" });

  // Public registration is limited to citizens; drivers/admins are created by an admin.
  const safeRole = role === "driver" || role === "admin" ? "citizen" : "citizen";

  const user = await User.create({ name, email, password, phone, address, role: safeRole });
  res.status(201).json({ token: signToken(user), user: sanitize(user) });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  if (!user.active) return res.status(403).json({ message: "Account deactivated" });

  res.json({ token: signToken(user), user: sanitize(user) });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: sanitize(req.user) });
});

// PUT /api/auth/me
export const updateMe = asyncHandler(async (req, res) => {
  const { name, phone, address, avatar, location } = req.body;
  const user = req.user;
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (address !== undefined) user.address = address;
  if (avatar !== undefined) user.avatar = avatar;
  if (location !== undefined) user.location = location;
  await user.save();
  res.json({ user: sanitize(user) });
});

export { sanitize };
