import express from "express";
import { createTour, getToursByTontine } from "../controllers/tourController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createTour);
router.get("/:tontineId", getToursByTontine);

export default router;
