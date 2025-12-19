import Tontine from "../models/Tontine.js";
import Transaction from "../models/Transaction.js";
import mongoose from "mongoose";

// Créer une nouvelle tontine avec ses membres
export const createTontine = async (req, res, next) => {
  try {
    const { name, description, cotisationAmount, frequency, startDate, maxMembers, isPrivate, autoDistribution, paymentMethods, members } = req.body;
    
    // Valider les champs requis
    if (!name) {
      return res.status(400).json({
        success: false,
        error: "Validation Error",
        message: "Name is required",
        statusCode: 400
      });
    }

    if (!cotisationAmount) {
      return res.status(400).json({
        success: false,
        error: "Validation Error",
        message: "Cotisation amount is required",
        statusCode: 400
      });
    }

    if (!frequency) {
      return res.status(400).json({
        success: false,
        error: "Validation Error",
        message: "Frequency is required",
        statusCode: 400
      });
    }

    // Créer les membres avec des IDs MongoDB
    const membersData = members ? members.map(m => ({
      _id: new mongoose.Types.ObjectId(),
      name: m.name,
      phone: m.phone,
      userId: null,
      email: null,
      status: "active"
    })) : [];

    // Utiliser req.user._id au lieu de createdBy du client (plus sûr)
    const createdBy = req.user._id;

    console.log("Creating tontine with:", { name, cotisationAmount, frequency, createdBy, membersCount: membersData.length }); // Debug

    const tontine = await Tontine.create({
      name,
      description,
      cotisationAmount,
      frequency,
      startDate: startDate || Date.now(),
      maxMembers,
      isPrivate,
      autoDistribution,
      paymentMethods,
      createdBy, // Utiliser l'user connecté
      members: membersData
    });

    await tontine.populate("createdBy", "name email");
    
    console.log("Tontine created successfully:", tontine._id); // Debug

    res.status(201).json({
      success: true,
      data: tontine,
      message: "Tontine créée avec succès"
    });
  } catch (error) {
    console.error("Error creating tontine:", error); // Debug
    next(error);
  }
};

// Lister toutes les tontines (avec membres et transactions dynamiques)
export const getTontines = async (req, res, next) => {
  try {
    // Récupérer toutes les tontines
    const tontines = await Tontine.find()
      .populate("createdBy", "name email")
      .populate("tours.beneficiary", "name email");

    // Pour chaque tontine, récupérer ses transactions
    const tontinesWithTransactions = await Promise.all(
      tontines.map(async (t) => {
        // Transactions pour cette tontine
        const transactions = await Transaction.find({ tontine: t._id }).populate("user", "name email");

        // Calcul progression
        const totalMembers = t.members.length;
        const totalPayments = transactions.filter(tr => tr.type === "payment").length;
        const progress = totalMembers > 0 ? Math.round((totalPayments / totalMembers) * 100) : 0;

        // Statut
        const status = (totalPayments === totalMembers && totalMembers > 0) ? "active" : "pending";

        // Prochaine échéance : prochaine date future dans tours, sinon startDate
        let nextDate = t.startDate;
        if (t.tours && t.tours.length > 0) {
          const futureTours = t.tours.filter(tour => tour.date && new Date(tour.date) > new Date());
          nextDate = futureTours.length > 0
            ? futureTours.sort((a, b) => new Date(a.date) - new Date(b.date))[0].date
            : t.tours[t.tours.length - 1].date;
        }

        return {
          id: t._id,
          name: t.name,
          description: t.description,
          cotisationAmount: t.cotisationAmount,
          frequency: t.frequency,
          createdAt: t.createdAt,
          members: t.members, // Inclut now {_id, name, phone, userId}
          status,
          progress,
          nextDate,
          transactions: transactions.map(tr => ({
            id: tr._id,
            user: tr.user,
            amount: tr.amount,
            type: tr.type,
            date: tr.date
          }))
        };
      })
    );

    res.status(200).json({
      success: true,
      data: tontinesWithTransactions
    });
  } catch (error) {
    next(error);
  }
};

// Ajouter un membre à une tontine existante
export const addMember = async (req, res, next) => {
  try {
    const { tontineId } = req.params;
    const { name, phone } = req.body;

    // Valider les données
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        error: "Validation Error",
        message: "Name and phone are required",
        statusCode: 400
      });
    }

    const tontine = await Tontine.findById(tontineId);
    if (!tontine) {
      return res.status(404).json({
        success: false,
        error: "Not Found",
        message: "Tontine non trouvée",
        statusCode: 404
      });
    }

    // Vérifier la limite de membres
    if (tontine.maxMembers && tontine.members.length >= tontine.maxMembers) {
      return res.status(400).json({
        success: false,
        error: "Limit Reached",
        message: "Nombre maximum de membres atteint",
        statusCode: 400
      });
    }

    // Ajouter le nouveau membre
    const newMember = {
      _id: new mongoose.Types.ObjectId(),
      name,
      phone,
      userId: null,
      email: null,
      status: "active"
    };

    tontine.members.push(newMember);
    await tontine.save();

    res.status(201).json({
      success: true,
      data: {
        tontine: tontine,
        newMember: newMember
      },
      message: "Membre ajouté avec succès"
    });
  } catch (error) {
    next(error);
  }
};

// Récupérer les détails d'une tontine
export const getTontineDetail = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Valider que l'ID est un ObjectId valide
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ 
        success: false,
        error: "Invalid ID",
        message: "ID format invalid",
        statusCode: 400
      });
    }

    const tontine = await Tontine.findById(id)
      .populate("createdBy", "name email")
      .populate("tours.beneficiary", "name email");

    if (!tontine) {
      return res.status(404).json({ 
        success: false,
        error: "Not Found",
        message: "Tontine non trouvée",
        statusCode: 404
      });
    }

    // Récupérer les transactions
    const transactions = await Transaction.find({ tontine: id }).populate("user", "name email");

    const response = {
      id: tontine._id,
      name: tontine.name,
      description: tontine.description,
      cotisationAmount: tontine.cotisationAmount,
      frequency: tontine.frequency,
      createdAt: tontine.createdAt,
      createdBy: tontine.createdBy,
      members: tontine.members,
      maxMembers: tontine.maxMembers,
      isPrivate: tontine.isPrivate,
      autoDistribution: tontine.autoDistribution,
      paymentMethods: tontine.paymentMethods,
      status: transactions.length > 0 ? "active" : "pending",
      transactions: transactions.map(tr => ({
        id: tr._id,
        user: tr.user,
        amount: tr.amount,
        type: tr.type,
        date: tr.date
      }))
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

// Supprimer un membre d'une tontine
export const removeMember = async (req, res, next) => {
  try {
    const { tontineId, memberId } = req.params;

    const tontine = await Tontine.findById(tontineId);
    if (!tontine) {
      return res.status(404).json({
        success: false,
        error: "Not Found",
        message: "Tontine non trouvée",
        statusCode: 404
      });
    }

    // Chercher le membre
    const memberIndex = tontine.members.findIndex(m => m._id.toString() === memberId);
    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        error: "Not Found",
        message: "Membre non trouvé",
        statusCode: 404
      });
    }

    // Supprimer le membre
    const removedMember = tontine.members[memberIndex];
    tontine.members = tontine.members.filter(m => m._id.toString() !== memberId);
    await tontine.save();

    res.status(200).json({
      success: true,
      data: {
        tontine: tontine,
        removedMember: removedMember
      },
      message: "Membre supprimé avec succès"
    });
  } catch (error) {
    next(error);
  }
};

// Retourne le prochain bénéficiaire (simple heuristique)
export const getNextBeneficiary = async (req, res, next) => {
  try {
    const { tontineId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(tontineId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid ID",
        message: "ID format invalid",
        statusCode: 400
      });
    }

    const tontine = await Tontine.findById(tontineId);
    if (!tontine) {
      return res.status(404).json({
        success: false,
        error: "Not Found",
        message: "Tontine introuvable",
        statusCode: 404
      });
    }

    // Priorité: tours.beneficiary futur -> sinon premier membre
    if (tontine.tours && tontine.tours.length > 0) {
      const futureTours = tontine.tours.filter(t => t.date && new Date(t.date) > new Date());
      if (futureTours.length > 0) {
        const next = futureTours.sort((a, b) => new Date(a.date) - new Date(b.date))[0];
        if (next.beneficiary) {
          return res.json({
            success: true,
            data: next.beneficiary
          });
        }
      }
    }

    const firstMember = tontine.members && tontine.members.length > 0 ? tontine.members[0] : null;
    return res.json({
      success: true,
      data: firstMember || {}
    });
  } catch (error) {
    next(error);
  }
};