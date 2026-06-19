import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import PickupRequest from "../models/PickupRequest.js";
import DumpReport from "../models/DumpReport.js";
import RecycleRequest from "../models/RecycleRequest.js";

const PASSWORD = process.env.SEED_PASSWORD || "Password123!";
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const daysAgo = (d) => new Date(Date.now() - d * 86400000);
const daysAhead = (d) => new Date(Date.now() + d * 86400000);

// Delhi-area coordinates for realism
const coord = () => ({
  lat: +(28.5 + Math.random() * 0.3).toFixed(4),
  lng: +(77.1 + Math.random() * 0.3).toFixed(4),
});

const run = async () => {
  await connectDB();
  console.log("⏳ Clearing existing data…");
  await Promise.all([
    User.deleteMany({}),
    PickupRequest.deleteMany({}),
    DumpReport.deleteMany({}),
    RecycleRequest.deleteMany({}),
  ]);

  // ── Accounts ──
  const admin = await User.create({
    name: "Admin Control",
    email: "admin@transup.com",
    password: PASSWORD,
    role: "admin",
    phone: "9000000001",
  });

  const drivers = await User.create([
    { name: "Ravi Kumar", email: "driver1@transup.com", password: PASSWORD, role: "driver", phone: "9000000010", licenseNumber: "DL-09-2031" },
    { name: "Suresh Yadav", email: "driver2@transup.com", password: PASSWORD, role: "driver", phone: "9000000011", licenseNumber: "DL-09-4412" },
    { name: "Imran Sheikh", email: "driver3@transup.com", password: PASSWORD, role: "driver", phone: "9000000012", licenseNumber: "DL-09-7765" },
  ]);

  const citizenNames = [
    "Aarav Sharma", "Diya Patel", "Vihaan Gupta", "Ananya Singh", "Kabir Mehta",
    "Ishaan Reddy", "Saanvi Nair", "Aditya Joshi", "Myra Kapoor", "Reyansh Bose",
  ];
  const citizens = await User.create(
    citizenNames.map((name, i) => ({
      name,
      email: `user${i + 1}@transup.com`,
      password: PASSWORD,
      role: "citizen",
      phone: `98000000${String(i + 10).padStart(2, "0")}`,
      address: `${rnd(1, 99)} Sector ${rnd(1, 60)}, New Delhi`,
      rewardPoints: rnd(0, 200),
    }))
  );

  const statuses = ["pending", "assigned", "in-progress", "completed"];
  const placeholder = (s) => `https://picsum.photos/seed/${s}/800/600`;

  // ── Pickup Requests (12) ──
  const pickups = [];
  for (let i = 0; i < 12; i++) {
    const status = pick(statuses);
    const assigned = status !== "pending";
    pickups.push({
      user: pick(citizens)._id,
      wasteType: pick(["household", "garden", "bulky", "construction", "mixed"]),
      weightKg: rnd(5, 80),
      address: `${rnd(1, 99)} Sector ${rnd(1, 60)}, New Delhi`,
      location: coord(),
      scheduledDate: Math.random() > 0.5 ? daysAhead(rnd(1, 7)) : daysAgo(rnd(1, 10)),
      scheduledTime: pick(["09:00", "11:00", "14:00", "16:00"]),
      notes: pick(["Leave at gate", "Call on arrival", "Heavy items", ""]),
      status,
      driver: assigned ? pick(drivers)._id : null,
      completedAt: status === "completed" ? daysAgo(rnd(0, 5)) : null,
    });
  }
  await PickupRequest.create(pickups);

  // ── Dump Reports (6) ──
  const dumps = [];
  const dumpStatuses = ["reported", "assigned", "in-progress", "resolved"];
  for (let i = 0; i < 6; i++) {
    const status = pick(dumpStatuses);
    dumps.push({
      user: pick(citizens)._id,
      description: pick([
        "Garbage piled near park entrance",
        "Construction debris dumped on roadside",
        "Overflowing waste beside market",
        "Plastic waste in the drain",
        "Illegal dumping behind the school",
      ]),
      image: placeholder("dump" + i),
      location: { address: `Near Sector ${rnd(1, 60)} market`, ...coord() },
      severity: pick(["low", "medium", "high"]),
      status,
      driver: status !== "reported" ? pick(drivers)._id : null,
      resolvedAt: status === "resolved" ? daysAgo(rnd(0, 4)) : null,
    });
  }
  await DumpReport.create(dumps);

  // ── Recycle Requests (8) ── (pre-save hook computes carbon/impact)
  const recycleStatuses = ["pending", "assigned", "in-progress", "collected"];
  for (let i = 0; i < 8; i++) {
    const status = pick(recycleStatuses);
    const doc = new RecycleRequest({
      user: pick(citizens)._id,
      material: pick(["paper", "plastic", "metal", "cardboard", "ewaste"]),
      weightKg: rnd(2, 40),
      image: placeholder("recycle" + i),
      address: `${rnd(1, 99)} Sector ${rnd(1, 60)}, New Delhi`,
      location: coord(),
      status,
      driver: status !== "pending" ? pick(drivers)._id : null,
      collectedAt: status === "collected" ? daysAgo(rnd(0, 3)) : null,
    });
    await doc.save();
  }

  console.log("\n✅ Seed complete!");
  console.log("──────────────────────────────────────────");
  console.log("  Admin   →  admin@transup.com");
  console.log("  Driver  →  driver1@transup.com");
  console.log("  Citizen →  user1@transup.com");
  console.log(`  Password (all accounts) → ${PASSWORD}`);
  console.log("──────────────────────────────────────────");

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
