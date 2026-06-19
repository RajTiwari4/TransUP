import { Router } from "express";
import {
  createEvent,
  getEvents,
  assignEvent,
  updateEventStatus,
  deleteEvent,
} from "../controllers/eventController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();
router.post("/", protect, authorize("citizen"), createEvent);
router.get("/", protect, getEvents);
router.put("/:id/assign", protect, authorize("admin"), assignEvent);
router.put("/:id/status", protect, authorize("admin", "driver"), updateEventStatus);
router.delete("/:id", protect, deleteEvent);
export default router;
