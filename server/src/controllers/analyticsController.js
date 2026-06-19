import Bin from "../models/Bin.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";
import PickupRequest from "../models/PickupRequest.js";
import EventRequest from "../models/EventRequest.js";
import DumpReport from "../models/DumpReport.js";
import RecycleRequest from "../models/RecycleRequest.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

// GET /api/analytics/overview  (admin)
export const overview = asyncHandler(async (req, res) => {
  const [
    bins,
    trucks,
    users,
    drivers,
    pickups,
    events,
    dumps,
    recycle,
  ] = await Promise.all([
    Bin.find(),
    Truck.find(),
    User.countDocuments({ role: "citizen" }),
    User.countDocuments({ role: "driver" }),
    PickupRequest.find(),
    EventRequest.find(),
    DumpReport.find(),
    RecycleRequest.find(),
  ]);

  const fullBins = bins.filter((b) => b.status === "red").length;
  const avgFill = bins.length
    ? Math.round(bins.reduce((s, b) => s + b.fillPercentage, 0) / bins.length)
    : 0;

  const totalWasteKg =
    pickups.reduce((s, p) => s + (p.weightKg || 0), 0) +
    events.reduce((s, e) => s + (e.estimatedWasteKg || 0), 0);

  const carbonSaved = recycle.reduce((s, r) => s + (r.carbonSavedKg || 0), 0);
  const recycledKg = recycle.reduce((s, r) => s + (r.weightKg || 0), 0);

  res.json({
    cards: {
      totalBins: bins.length,
      fullBins,
      avgFill,
      totalTrucks: trucks.length,
      activeTrucks: trucks.filter((t) => t.status === "on-route").length,
      availableTrucks: trucks.filter((t) => t.status === "available").length,
      citizens: users,
      drivers,
      pickups: pickups.length,
      pendingPickups: pickups.filter((p) => p.status === "pending").length,
      events: events.length,
      dumps: dumps.length,
      openDumps: dumps.filter((d) => d.status !== "resolved").length,
      recycleRequests: recycle.length,
      totalWasteKg: Math.round(totalWasteKg),
      recycledKg: Math.round(recycledKg),
      carbonSavedKg: Math.round(carbonSaved),
      collectionEfficiency: pickups.length
        ? Math.round(
            (pickups.filter((p) => p.status === "completed").length / pickups.length) * 100
          )
        : 0,
    },
  });
});

// GET /api/analytics/charts  (admin)
export const charts = asyncHandler(async (req, res) => {
  const [pickups, recycle, bins, trucks, events] = await Promise.all([
    PickupRequest.find(),
    RecycleRequest.find(),
    Bin.find(),
    Truck.find(),
    EventRequest.find(),
  ]);

  // ── Daily waste over the last 7 days ──
  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return dayKey(d);
  });
  const daily = days.map((key) => {
    const kg = pickups
      .filter((p) => dayKey(p.createdAt) === key)
      .reduce((s, p) => s + (p.weightKg || 0), 0);
    return {
      day: new Date(key).toLocaleDateString("en", { weekday: "short" }),
      waste: Math.round(kg),
    };
  });

  // ── Monthly waste over the last 6 months ──
  const monthly = [...Array(6)].map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const m = d.getMonth();
    const y = d.getFullYear();
    const kg = pickups
      .filter((p) => {
        const pd = new Date(p.createdAt);
        return pd.getMonth() === m && pd.getFullYear() === y;
      })
      .reduce((s, p) => s + (p.weightKg || 0), 0);
    return { month: d.toLocaleDateString("en", { month: "short" }), waste: Math.round(kg) };
  });

  // ── Recycling by material ──
  const materials = ["paper", "plastic", "metal", "cardboard", "ewaste"];
  const recycling = materials.map((m) => ({
    material: m,
    weight: Math.round(
      recycle.filter((r) => r.material === m).reduce((s, r) => s + r.weightKg, 0)
    ),
    carbon: Math.round(
      recycle.filter((r) => r.material === m).reduce((s, r) => s + r.carbonSavedKg, 0)
    ),
  }));

  // ── Bin status distribution ──
  const binStatus = ["green", "yellow", "red"].map((s) => ({
    status: s,
    count: bins.filter((b) => b.status === s).length,
  }));

  // ── Fleet status ──
  const fleet = ["available", "on-route", "maintenance"].map((s) => ({
    status: s,
    count: trucks.filter((t) => t.status === s).length,
  }));

  // ── Request type breakdown ──
  const requestMix = [
    { type: "Pickups", count: pickups.length },
    { type: "Events", count: events.length },
    { type: "Recycle", count: recycle.length },
  ];

  res.json({ daily, monthly, recycling, binStatus, fleet, requestMix });
});
