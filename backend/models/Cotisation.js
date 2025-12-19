import mongoose from "mongoose";

const cotisationSchema = new mongoose.Schema({
  tontine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Tontine",
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ["paid", "pending", "late"],
    default: "pending"
  }
});

const Cotisation = mongoose.model("Cotisation", cotisationSchema);
export default Cotisation;
