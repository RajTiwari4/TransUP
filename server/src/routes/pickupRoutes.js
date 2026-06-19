import { Router } from "express";
import {
  createPickup,
  getPickups,
  getPickup,
  assignPickup,
  updateStatus,
  deletePickup,
} from "../controllers/pickupController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
router.post("/", protect, authorize("citizen"), createPickup);
router.get("/", protect, getPickups);
router.get("/:id", protect, getPickup);
router.put("/:id/assign", protect, authorize("admin"), assignPickup);
router.put("/:id/status", protect, authorize("admin", "driver"), updateStatus);
router.delete("/:id", protect, deletePickup);
export default router;
