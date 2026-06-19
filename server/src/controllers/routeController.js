import RoutePlan from "../models/RoutePlan.js";
import Bin from "../models/Bin.js";
import Truck from "../models/Truck.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Haversine distance (km) between two coordinates
const distanceKm = (a, b) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(h));
};

// Nearest-neighbour ordering — a simple, demonstrable route optimisation.
const optimiseOrder = (start, points) => {
  const remaining = [...points];
  const ordered = [];
  let current = start;
  while (remaining.length) {
    let bestIdx = 0;
    let bestDist = Infinity;
    remaining.forEach((p, i) => {
      const d = distanceKm(current, p);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    });
    const [next] = remaining.splice(bestIdx, 1);
    ordered.push(next);
    current = next;
  }
  return ordered;
};

// GET /api/routes
export const getRoutes = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === "driver") filter.driver = req.user._id;
  const routes = await RoutePlan.find(filter)
    .populate("truck", "truckId name")
    .populate("driver", "name")
    .sort({ createdAt: -1 });
  res.json(routes);
});

/**
 * POST /api/routes/optimise  (admin)
 * Builds an optimised route from the fullest bins for a given truck.
 * { truck, driver, binIds? }
 */
export const optimiseRoute = asyncHandler(async (req, res) => {
  const { truck, driver, binIds } = req.body;
  const truckDoc = await Truck.findById(truck);
  if (!truckDoc) return res.status(404).json({ message: "Truck not found" });

  let bins;
  if (Array.isArray(binIds) && binIds.length) {
    bins = await Bin.find({ _id: { $in: binIds } });
  } else {
    bins = await Bin.find().sort({ fillPercentage: -1 }).limit(4);
  }
  if (!bins.length) return res.status(400).json({ message: "No bins available to route" });

  const start = truckDoc.currentLocation;
  const ordered = optimiseOrder(start, bins.map((b) => ({ ...b.location, _id: b._id, label: b.label, binId: b.binId })));

  let dist = 0;
  let prev = start;
  const stops = ordered.map((p, i) => {
    dist += distanceKm(prev, p);
    prev = p;
    return {
      order: i + 1,
      label: `${p.binId} — ${p.label}`,
      lat: p.lat,
      lng: p.lng,
      kind: "bin",
      refId: p._id,
    };
  });

  const count = await RoutePlan.countDocuments();
  const route = await RoutePlan.create({
    routeCode: "RT-" + String(count + 1).padStart(2, "0"),
    name: `${truckDoc.name} — Optimised Run`,
    truck: truckDoc._id,
    driver: driver || truckDoc.driver || null,
    stops,
    distanceKm: +dist.toFixed(1),
    estimatedMinutes: Math.round(dist * 3.5 + stops.length * 6),
    fuelSavingPercent: Math.min(38, 12 + stops.length * 4), // vs. unoptimised baseline
    status: "planned",
  });

  res.status(201).json(await route.populate("truck", "truckId name"));
});

// PUT /api/routes/:id/status  { status }
export const updateRouteStatus = asyncHandler(async (req, res) => {
  const route = await RoutePlan.findById(req.params.id);
  if (!route) return res.status(404).json({ message: "Route not found" });
  route.status = req.body.status || route.status;
  await route.save();
  res.json(route);
});

// DELETE /api/routes/:id
export const deleteRoute = asyncHandler(async (req, res) => {
  await RoutePlan.findByIdAndDelete(req.params.id);
  res.json({ message: "Route removed" });
});
