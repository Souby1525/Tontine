
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import tontineRoutes from "./routes/tontineRoutes.js";
import cotisationRoutes from "./routes/cotisationRoutes.js";
import tourRoutes from "./routes/tourRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";
import errorHandler from "./middlewares/errorHandler.js";

dotenv.config();
connectDB();


const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/tontines", tontineRoutes);
app.use("/api/cotisations", cotisationRoutes);
app.use("/api/tours", tourRoutes);
// Monter les routes de membres sous /api/groups pour avoir
// endpoints cohérents comme /api/groups/:groupId/members
app.use("/api/groups", memberRoutes);
app.use("/api/groups", groupRoutes);

// Centralized error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server démarré sur le port ${PORT}`));
