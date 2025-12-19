import express from "express";
import { register, login } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateRegister, validateLogin } from "../middlewares/validators.js";

const router = express.Router();

// Route pour s'inscrire
router.post("/register", validateRegister, register);

// Route pour se connecter
router.post("/login", validateLogin, login);

// Route protégée pour récupérer le profil utilisateur
router.get("/profile", protect, (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    phone: req.user.phone,
    role: req.user.role,
    createdAt: req.user.createdAt,
  });
});

export default router;
