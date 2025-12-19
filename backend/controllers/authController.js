import User from "../models/User.js";
import jwt from "jsonwebtoken";

// Générer un token JWT
const generateToken = (userId) => {
  if (!process.env.TOKEN_SECRET) {
    throw new Error("La variable d'environnement TOKEN_SECRET n'est pas définie !");
  }
  return jwt.sign({ id: userId }, process.env.TOKEN_SECRET, {
    expiresIn: "7d",
  });
};

// Inscription d’un nouvel utilisateur
export const register = async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  try {
    // Vérifier si l'utilisateur existe déjà
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    // Créer l'utilisateur
    const user = await User.create({ name, email, password, phone, role });

    // Réponse avec token
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Erreur dans register:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// Connexion d’un utilisateur existant
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Trouver l'utilisateur
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Utilisateur non trouvé" });
    }

    // Vérifier le mot de passe
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    // Réponse avec token
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Erreur dans login:", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
