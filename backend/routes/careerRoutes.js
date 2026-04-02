import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  generateSkillGapAndRoadmap,
  getMyCareerPlans,
  getCareerPlanById,
  updateModuleStatus,
  generateModuleLesson,
} from "../controllers/careerController.js";

const router = express.Router();

router.post("/generate", protect, generateSkillGapAndRoadmap);
router.get("/my-plans", protect, getMyCareerPlans);
router.get("/:id", protect, getCareerPlanById);
router.patch("/:planId/module/:moduleId", protect, updateModuleStatus);
router.get("/:planId/module/:moduleId/lesson", protect, generateModuleLesson);

export default router;
