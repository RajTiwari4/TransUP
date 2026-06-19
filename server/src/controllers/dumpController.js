import DumpReport from "../models/DumpReport.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadImage } from "../config/cloudinary.js";
import { notify } from "../utils/notify.js";

const populate = (q) =>
  q
    .populate("user", "name email phone")
    .populate("assignedTruck", "truckId name")
    .populate("driver", "name phone");

// POST /api/dumps  (citizen) — multipart with optional `image`
export const createDump = asyncHandler(async (req, res) => {
  const { description, severity, lat, lng, address } = req.body;
  if (!description || lat === undefined || lng === undefined) {
    return res.status(400).json({ message: "Description and GPS location are required" });
  }

  let image = req.body.image || "";
  let imagePublicId = null;
  if (req.file) {
    const result = await uploadImage(req.file.buffer, "transup/dumps");
    image = result.url;
    imagePublicId = result.publicId;
  } else if (!image) {
    const fallback = await uploadImage(null);
    image = fallback.url;
  }

  const report = await DumpReport.create({
    user: req.user._id,
    description,
    severity: severity || "medium",
    image,
    imagePublicId,
    location: { address: address || "", lat: Number(lat), lng: Number(lng) },
  });

  await notify({
    audience: "admin",
    title: "New illegal dump reported",
    message: `${req.user.name} reported a ${severity || "medium"}-severity dump.`,
    type: "dump",
    severity: severity === "high" ? "critical" : "warning",
    link: "/admin/dumps",
  });
  await User.findByIdAndUpdate(req.user._id, { $inc: { rewardPoints: 15 } });

  res.status(201).json(report);
});

// GET /api/dumps
export const getDumps = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === "citizen") filter.user = req.user._id;
  if (req.user.role === "driver") filter.driver = req.user._id;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.severity) filter.severity = req.query.severity;
  const reports = await populate(DumpReport.find(filter)).sort({ createdAt: -1 });
  res.json(reports);
});

// PUT /api/dumps/:id/assign  { truck, driver }  (admin)
export const assignDump = asyncHandler(async (req, res) => {
  const { truck, driver } = req.body;
  const report = await DumpReport.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  report.assignedTruck = truck || report.assignedTruck;
  report.driver = driver || report.driver;
  report.status = "assigned";
  await report.save();
  if (truck) await Truck.findByIdAndUpdate(truck, { status: "on-route" });
  if (driver) {
    await notify({
      user: driver,
      audience: "driver",
      title: "Cleanup assigned",
      message: `Dump report ${report.reportCode} assigned to you.`,
      type: "dump",
      link: "/driver",
    });
  }
  res.json(await populate(DumpReport.findById(report._id)));
});

// PUT /api/dumps/:id/status  { status }
export const updateDumpStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const report = await DumpReport.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  report.status = status;
  if (status === "resolved") {
    report.resolvedAt = new Date();
    if (report.assignedTruck) {
      await Truck.findByIdAndUpdate(report.assignedTruck, { status: "available" });
    }
  }
  await report.save();
  res.json(await populate(DumpReport.findById(report._id)));
});

// DELETE /api/dumps/:id
export const deleteDump = asyncHandler(async (req, res) => {
  const report = await DumpReport.findById(req.params.id);
  if (!report) return res.status(404).json({ message: "Report not found" });
  if (req.user.role === "citizen" && String(report.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not allowed" });
  }
  await report.deleteOne();
  res.json({ message: "Report removed" });
});
