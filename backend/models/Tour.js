import mongoose from "mongoose";

const tourSchema = new mongoose.Schema({
  tontine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tontine",
    required: true
  },
  number: {   // numéro du tour
    type: Number,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  recipient: {  // l’utilisateur qui reçoit le tour
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  status: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending"
  }
});

const Tour = mongoose.model("Tour", tourSchema);
export default Tour;
