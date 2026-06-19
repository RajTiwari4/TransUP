import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";

import { connectDB } from "./config/db.js";
import { notFound, errorHandler } from "./middleware/error.js";

// Active modules (lean prototype scope)
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import pickupRoutes from "./routes/pickupRoutes.js";
import dumpRoutes from "./routes/dumpRoutes.js";
import recycleRoutes from "./routes/recycleRoutes.js";

await connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || "*" }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));

app.get("/api/health", (req, res) =>
  res.json({ status: "ok", service: "TransUP API", time: new Date().toISOString() })
);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/pickups", pickupRoutes);
app.use("/api/dumps", dumpRoutes);
app.use("/api/recycle", recycleRoutes);

/*
 * Note: bins, events, trucks, routes, analytics & notifications controllers/routes
 * remain in the codebase but are intentionally not mounted in the lean prototype.
 * Mount them in future iterations if needed.
 */

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 TransUP API running on http://localhost:${PORT}`));
