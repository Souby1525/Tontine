import express from "express";
import {
	createGroup,
	getGroups,
	getGroupDetails,
	deleteGroup,
	inviteMember,
	getInvitations,
	cancelInvitation,
	resendInvitation,
	updateMemberStatus,
	getGroupCotisations,
	addGroupCotisation,
} from "../controllers/groupController.js";
import { protect } from "../middlewares/authMiddleware.js";
import {
	validateCreateGroup,
	validateInviteMember,
	validateAddCotisation,
	validateUpdateMemberStatus,
	validateMongoId,
} from "../middlewares/validators.js";

const router = express.Router();

// Créer un groupe (protégé)
router.post("/", protect, validateCreateGroup, createGroup);

// Voir tous les groupes (public)
router.get("/", getGroups);

// Voir les détails d'un groupe avec ses membres (public)
router.get("/:id", validateMongoId("id"), getGroupDetails);

// Invitations
router.post("/:groupId/members/invite", protect, validateMongoId("groupId"), validateInviteMember, inviteMember);
router.get("/:groupId/invitations", protect, validateMongoId("groupId"), getInvitations);
router.delete("/:groupId/invitations/:invitationId", protect, validateMongoId("groupId"), validateMongoId("invitationId"), cancelInvitation);
router.post("/:groupId/invitations/:invitationId/resend", protect, validateMongoId("groupId"), validateMongoId("invitationId"), resendInvitation);

// Mettre à jour statut membre
router.patch("/:groupId/members/:memberId/status", protect, validateMongoId("groupId"), validateMongoId("memberId"), validateUpdateMemberStatus, updateMemberStatus);

// Cotisations liées au groupe
router.get("/:groupId/cotisations", protect, validateMongoId("groupId"), getGroupCotisations);
router.post("/:groupId/cotisations", protect, validateMongoId("groupId"), validateAddCotisation, addGroupCotisation);

// Supprimer un groupe (protégé)
router.delete("/:id", protect, validateMongoId("id"), deleteGroup);

export default router;
