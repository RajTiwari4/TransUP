import { Router } from "express";
import {
  createDump,
  getDumps,
  assignDump,
  updateDumpStatus,
  deleteDump,
} from "../controllers/dumpController.js";
import { protect, authorize } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();
router.post("/", protect, authorize("citizen"), upload.single("image"), createDump);
router.get("/", protect, getDumps);
router.put("/:id/assign", protect, authorize("admin"), assignDump);
router.put("/:id/status", protect, authorize("admin", "driver"), updateDumpStatus);
router.delete("/:id", protect, deleteDump);
export default router;
