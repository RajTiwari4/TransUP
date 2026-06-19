import { Router } from "express";
import {
  getBins,
  getBin,
  updateFill,
  createBin,
  updateBin,
  deleteBin,
} from "../controllers/binController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
router.get("/", protect, getBins);
router.get("/:id", protect, getBin);
router.put("/:id/fill", protect, authorize("admin"), updateFill);
router.post("/", protect, authorize("admin"), createBin);
router.put("/:id", protect, authorize("admin"), updateBin);
router.delete("/:id", protect, authorize("admin"), deleteBin);
export default router;
