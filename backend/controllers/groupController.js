import Group from "../models/Group.js";
import Member from "../models/Member.js";
import Invitation from "../models/Invitation.js";
import crypto from "crypto";
import Cotisation from "../models/Cotisation.js";

// Créer un groupe
export const createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;
    const newGroup = new Group({ name, description });
    await newGroup.save();
    res.status(201).json(newGroup);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la création du groupe", error });
  }
};

// Récupérer tous les groupes
export const getGroups = async (req, res) => {
  try {
    const groups = await Group.find();
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération des groupes", error });
  }
};

// Récupérer un groupe avec ses membres
export const getGroupDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: "Groupe introuvable" });

    const members = await Member.find({ groupId: id });

    res.json({ ...group.toObject(), members });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération du groupe", error });
  }
};

// Inviter un membre par email (crée une invitation)
export const inviteMember = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { email, name, phone, message } = req.body;
    if (!email) return res.status(400).json({ message: "Email requis" });

    const token = crypto.randomBytes(16).toString("hex");
    const invitation = await Invitation.create({
      groupId,
      email,
      name,
      phone,
      message,
      token,
      invitedBy: req.user ? req.user._id : undefined,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 jours
    });

    // TODO: envoyer email réel ici

    res.status(201).json(invitation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la création de l'invitation", error });
  }
};

export const getInvitations = async (req, res) => {
  try {
    const { groupId } = req.params;
    const invitations = await Invitation.find({ groupId });
    res.json(invitations);
  } catch (error) {
    res.status(500).json({ message: "Erreur récupération invitations", error });
  }
};

export const cancelInvitation = async (req, res) => {
  try {
    const { groupId, invitationId } = req.params;
    await Invitation.findOneAndDelete({ _id: invitationId, groupId });
    res.json({ message: "Invitation annulée" });
  } catch (error) {
    res.status(500).json({ message: "Erreur annulation invitation", error });
  }
};

export const resendInvitation = async (req, res) => {
  try {
    const { groupId, invitationId } = req.params;
    const invitation = await Invitation.findOne({ _id: invitationId, groupId });
    if (!invitation) return res.status(404).json({ message: "Invitation introuvable" });

    invitation.sentAt = new Date();
    await invitation.save();

    // TODO: renvoyer email ici

    res.json({ message: "Invitation renvoyée" });
  } catch (error) {
    res.status(500).json({ message: "Erreur renvoi invitation", error });
  }
};

// Mettre à jour le statut d'un membre
export const updateMemberStatus = async (req, res) => {
  try {
    const { memberId } = req.params;
    const { status } = req.body;
    const member = await Member.findById(memberId);
    if (!member) return res.status(404).json({ message: "Membre introuvable" });
    member.status = status;
    await member.save();
    res.json(member);
  } catch (error) {
    res.status(500).json({ message: "Erreur mise à jour statut", error });
  }
};

// Cotisations pour un groupe (utilise le modèle Cotisation avec field tontine)
export const getGroupCotisations = async (req, res) => {
  try {
    const { groupId } = req.params;
    const cotisations = await Cotisation.find({ tontine: groupId }).populate("user", "name email");
    res.json(cotisations);
  } catch (error) {
    res.status(500).json({ message: "Erreur récupération cotisations", error });
  }
};

export const addGroupCotisation = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { amount } = req.body;
    if (!amount) return res.status(400).json({ message: "Montant requis" });

    const cotisation = new Cotisation({ tontine: groupId, user: req.user?._id, amount, status: 'paid' });
    await cotisation.save();
    res.status(201).json(cotisation);
  } catch (error) {
    res.status(500).json({ message: "Erreur ajout cotisation", error });
  }
};

// Supprimer un groupe et ses membres
export const deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await Group.findById(id);
    if (!group) return res.status(404).json({ message: "Groupe introuvable" });

    // Supprimer les membres associés
    await Member.deleteMany({ groupId: id });

    // Supprimer le groupe
    await Group.findByIdAndDelete(id);

    res.json({ message: "Groupe et membres associés supprimés avec succès" });
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la suppression du groupe", error });
  }
};
