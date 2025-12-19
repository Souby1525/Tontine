import express from "express";
import { getMembers, addMember, deleteMember } from "../controllers/memberController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateAddMember, validateMongoId } from "../middlewares/validators.js";

const router = express.Router();

// GET membres d'un groupe (protégé)
router.get("/:groupId/members", protect, validateMongoId("groupId"), getMembers);

// POST ajouter un membre (protégé)
router.post("/:groupId/members", protect, validateMongoId("groupId"), validateAddMember, addMember);

// DELETE supprimer un membre (protégé)
router.delete("/members/:id", protect, validateMongoId("id"), deleteMember);

export default router;
