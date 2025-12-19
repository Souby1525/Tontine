import express from "express";
import { addCotisation, getCotisationsByTontine, getUserCotisations } from "../controllers/cotisationController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateAddCotisation, validateMongoId } from "../middlewares/validators.js";

const router = express.Router();

// Ajouter une cotisation
router.post("/", protect, validateAddCotisation, addCotisation);

// Récupérer toutes les cotisations d'une tontine
router.get("/tontine/:tontineId", protect, validateMongoId("tontineId"), getCotisationsByTontine);

// Récupérer les cotisations de l’utilisateur connecté
router.get("/me", protect, getUserCotisations);

export default router;
