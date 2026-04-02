import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  getMyInterviews,
  getInterviewById,
} from "../controllers/interviewHistoryController.js";

const router = express.Router();

router.get("/my-interviews", protect, getMyInterviews);
router.get("/interview/:id", protect, getInterviewById);

export default router;
