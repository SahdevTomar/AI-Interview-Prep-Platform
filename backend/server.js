import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import interviewRoutes from "./routes/interviewRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import connectDB from "./config/db.js";
import historyRoutes from "./routes/historyRoutes.js";
import careerRoutes from "./routes/careerRoutes.js";

dotenv.config();
const PORT = process.env.PORT || 5000;
connectDB();

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "https://hoppscotch.io"],
    credentials: true,
  }),
);
app.use(express.json());

app.use("/api/interview", interviewRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/career", careerRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

