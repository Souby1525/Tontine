// models/User.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Le nom est obligatoire"],
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      match: [/^\S+@\S+\.\S+$/, "Email invalide"],
    },
    phone: {
      type: String,
      required: [true, "Le numéro de téléphone est obligatoire"],
    },
    password: {
      type: String,
      required: [true, "Le mot de passe est obligatoire"],
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

// 🔑 Middleware pour hacher le mot de passe avant sauvegarde
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 🔑 Méthode pour comparer le mot de passe saisi avec celui en DB
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
