import EventRequest from "../models/EventRequest.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { notify } from "../utils/notify.js";

const populate = (q) =>
  q
    .populate("user", "name email phone")
    .populate("assignedTrucks", "truckId name plateNumber")
    .populate("driver", "name phone");

// POST /api/events  (citizen)
export const createEvent = asyncHandler(async (req, res) => {
  const { eventName, eventType, location, eventDate, expectedCrowd, estimatedWasteKg, notes } =
    req.body;
  if (!eventName || !location?.address || !eventDate) {
    return res.status(400).json({ message: "Event name, location and date are required" });
  }
  const event = await EventRequest.create({
    user: req.user._id,
    eventName,
    eventType,
    location,
    eventDate,
    expectedCrowd,
    estimatedWasteKg,
    notes,
  });
  await notify({
    audience: "admin",
    title: "New event collection request",
    message: `${eventName} (${eventType}) — est. ${estimatedWasteKg || 0}kg waste.`,
    type: "event",
    link: "/admin/events",
  });
  res.status(201).json(event);
});

// GET /api/events
export const getEvents = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === "citizen") filter.user = req.user._id;
  if (req.user.role === "driver") filter.driver = req.user._id;
  if (req.query.status) filter.status = req.query.status;
  const events = await populate(EventRequest.find(filter)).sort({ eventDate: 1 });
  res.json(events);
});

// PUT /api/events/:id/assign  { trucks: [], driver }  (admin)
export const assignEvent = asyncHandler(async (req, res) => {
  const { trucks, driver } = req.body;
  const event = await EventRequest.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Event request not found" });

  if (Array.isArray(trucks)) event.assignedTrucks = trucks;
  if (driver) event.driver = driver;
  event.status = "assigned";
  await event.save();

  if (Array.isArray(trucks)) {
    await Truck.updateMany({ _id: { $in: trucks } }, { status: "on-route" });
  }
  if (driver) {
    await notify({
      user: driver,
      audience: "driver",
      title: "Event collection assigned",
      message: `${event.eventName} on ${new Date(event.eventDate).toDateString()}.`,
      type: "event",
      link: "/driver",
    });
  }
  res.json(await populate(EventRequest.findById(event._id)));
});

// PUT /api/events/:id/status  { status }
export const updateEventStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const event = await EventRequest.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Event request not found" });
  event.status = status;
  if (status === "completed") {
    event.completedAt = new Date();
    if (event.assignedTrucks?.length) {
      await Truck.updateMany({ _id: { $in: event.assignedTrucks } }, { status: "available" });
    }
    await User.findByIdAndUpdate(event.user, { $inc: { rewardPoints: 50 } });
  }
  await event.save();
  res.json(await populate(EventRequest.findById(event._id)));
});

// DELETE /api/events/:id
export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await EventRequest.findById(req.params.id);
  if (!event) return res.status(404).json({ message: "Event request not found" });
  if (req.user.role === "citizen" && String(event.user) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not allowed" });
  }
  await event.deleteOne();
  res.json({ message: "Event request removed" });
});
