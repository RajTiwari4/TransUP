import { Router } from "express";
import {
  getTrucks,
  createTruck,
  updateTruck,
  deleteTruck,
} from "../controllers/truckController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
router.get("/", protect, getTrucks);
router.post("/", protect, authorize("admin"), createTruck);
router.put("/:id", protect, authorize("admin"), updateTruck);
router.delete("/:id", protect, authorize("admin"), deleteTruck);
export default router;
