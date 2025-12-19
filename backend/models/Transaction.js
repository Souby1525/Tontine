import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    tontine: { type: mongoose.Schema.Types.ObjectId, ref: "Tontine", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ["payment", "withdrawal"], required: true },
    date: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;