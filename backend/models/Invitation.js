import mongoose from "mongoose";

const invitationSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    email: { type: String, required: true },
    name: { type: String },
    phone: { type: String },
    message: { type: String },
    token: { type: String, required: true },
    status: {
      type: String,
      enum: ["valid", "expired", "used"],
      default: "valid",
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    sentAt: { type: Date, default: Date.now },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

const Invitation = mongoose.model("Invitation", invitationSchema);
export default Invitation;
