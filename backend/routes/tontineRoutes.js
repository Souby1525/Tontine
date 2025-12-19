import express from "express";
import { createTontine, getTontines, addMember, getTontineDetail, removeMember, getNextBeneficiary } from "../controllers/tontineController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateCreateTontine, validateAddMember, validateMongoId } from "../middlewares/validators.js";

const router = express.Router();

router.post("/", protect, validateCreateTontine, createTontine);
router.get("/", getTontines);
router.get("/:id", validateMongoId("id"), getTontineDetail);
router.get("/:tontineId/next-beneficiary", protect, validateMongoId("tontineId"), getNextBeneficiary);
router.post("/:tontineId/members", protect, validateMongoId("tontineId"), validateAddMember, addMember);
router.delete("/:tontineId/members/:memberId", protect, validateMongoId("tontineId"), validateMongoId("memberId"), removeMember);

export default router;