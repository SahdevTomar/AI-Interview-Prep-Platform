import mongoose from "mongoose";

const moduleSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    level: String,
    estimatedDays: Number,
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started",
    },
  },
  { _id: true },
);

const careerPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      default: "General",
    },
    resumeText: {
      type: String,
      required: true,
    },
    jobDescription: {
      type: String,
      required: true,
    },
    matchedSkills: [String],
    missingSkills: [String],
    strengths: [String],
    weaknesses: [String],
    roadmap: [moduleSchema],
  },
  { timestamps: true },
);

const CareerPlan = mongoose.model("CareerPlan", careerPlanSchema);

export default CareerPlan;
