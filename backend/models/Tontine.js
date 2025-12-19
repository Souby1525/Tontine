import mongoose from "mongoose";

const tontineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    cotisationAmount: { type: Number, required: true },
    frequency: { type: String, enum: ["daily", "weekly", "monthly"], required: true },
    startDate: { type: Date, default: Date.now },
    maxMembers: Number,
    isPrivate: { type: Boolean, default: false },
    autoDistribution: { type: Boolean, default: false },
    paymentMethods: [String],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [
      {
        _id: mongoose.Schema.Types.ObjectId,
        name: String,
        phone: String,
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
      }
    ],
    tours: [
      {
        date: Date,
        beneficiary: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
      }
    ]
  },
  { timestamps: true }
);

const Tontine = mongoose.model("Tontine", tontineSchema);
export default Tontine;