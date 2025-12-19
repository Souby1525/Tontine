import Tour from "../models/Tour.js";
import Tontine from "../models/Tontine.js";

// Créer un tour
export const createTour = async (req, res) => {
  try {
    const { tontine, number, recipient } = req.body;
    const tour = await Tour.create({ tontine, number, recipient });
    
    // Ajouter le tour à la tontine
    const tontineDoc = await Tontine.findById(tontine);
    tontineDoc.tours.push(tour._id);
    await tontineDoc.save();

    res.status(201).json(tour);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Lister tous les tours d'une tontine
export const getToursByTontine = async (req, res) => {
  try {
    const { tontineId } = req.params;
    const tours = await Tour.find({ tontine: tontineId }).populate("recipient");
    res.status(200).json(tours);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
