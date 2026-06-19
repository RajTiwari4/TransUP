import { Router } from "express";
import {
  createRecycle,
  getRecycle,
  assignRecycle,
  updateRecycleStatus,
  deleteRecycle,
} from "../controllers/recycleController.js";
import { protect, authorize } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();
router.post("/", protect, authorize("citizen"), upload.single("image"), createRecycle);
router.get("/", protect, getRecycle);
router.put("/:id/assign", protect, authorize("admin"), assignRecycle);
router.put("/:id/status", protect, authorize("admin", "driver"), updateRecycleStatus);
router.delete("/:id", protect, deleteRecycle);
export default router;
