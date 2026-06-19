import { Router } from "express";
import {
  getRoutes,
  optimiseRoute,
  updateRouteStatus,
  deleteRoute,
} from "../controllers/routeController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
router.get("/", protect, getRoutes);
router.post("/optimise", protect, authorize("admin"), optimiseRoute);
router.put("/:id/status", protect, authorize("admin", "driver"), updateRouteStatus);
router.delete("/:id", protect, authorize("admin"), deleteRoute);
export default router;
