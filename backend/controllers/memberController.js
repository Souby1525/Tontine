import Member from "../models/Member.js";

// Récupérer les membres d’un groupe
export const getMembers = async (req, res) => {
  try {
    const { groupId } = req.params;
    const members = await Member.find({ groupId });
    res.json(members);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

// Ajouter un membre
export const addMember = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { name, phone } = req.body;

    const newMember = new Member({ name, phone, groupId });
    await newMember.save();

    res.status(201).json(newMember);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};

// Supprimer un membre
export const deleteMember = async (req, res) => {
  try {
    const { id } = req.params;
    await Member.findByIdAndDelete(id);
    res.json({ message: "Membre supprimé avec succès" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};
