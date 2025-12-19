import Cotisation from "../models/Cotisation.js";

// Ajouter une cotisation
export const addCotisation = async (req, res) => {
  try {
    const { tontine, amount } = req.body;

    if (!tontine || !amount) {
      return res.status(400).json({ message: "Tontine et montant requis" });
    }

    const cotisation = new Cotisation({
      tontine,
      user: req.user._id,
      amount,
      status: "paid"
    });

    await cotisation.save();

    res.status(201).json({ message: "Cotisation ajoutée avec succès", cotisation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer toutes les cotisations d’une tontine
export const getCotisationsByTontine = async (req, res) => {
  try {
    const { tontineId } = req.params;
    const cotisations = await Cotisation.find({ tontine: tontineId }).populate("user", "name email");
    res.status(200).json(cotisations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer les cotisations de l’utilisateur connecté
export const getUserCotisations = async (req, res) => {
  try {
    const cotisations = await Cotisation.find({ user: req.user._id }).populate("tontine", "name description");
    res.status(200).json(cotisations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer les cotisations d'un groupe (géré en tant que "tontine")
export const getGroupCotisations = async (req, res) => {
  try {
    const { groupId } = req.params;
    const cotisations = await Cotisation.find({ tontine: groupId }).populate("user", "name email");
    res.status(200).json(cotisations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

export const addCotisationToGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { amount } = req.body;
    if (!amount) return res.status(400).json({ message: "Montant requis" });

    const cotisation = new Cotisation({ tontine: groupId, user: req.user?._id, amount, status: 'paid' });
    await cotisation.save();

    res.status(201).json({ message: "Cotisation ajoutée", cotisation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
