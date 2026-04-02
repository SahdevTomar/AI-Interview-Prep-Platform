import express from "express";
import {
  startInterview,
  answerQuestion,
  answerTextQuestion,
} from "../controllers/interviewController.js";
import { getReport } from "../controllers/reportController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/start-interview", startInterview);
router.post("/answer-question", answerQuestion);
router.post("/answer-text", answerTextQuestion);
router.post("/get-report", protect, getReport);

export default router;
