import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    resume: {
      type: String,
      required: true,
    },
    jobDescription: {
      type: String,
      required: true,
    },
    history: [
      {
        type: {
          type: String,
          enum: ["ai", "user"],
        },
        text: String,
      },
    ],
    evaluation: {
      overallScore: Number,
      summary: String,
      strengths: [String],
      weaknesses: [String],
      communicationFeedback: String,
      technicalFeedback: String,
      suggestions: [String],
      hiringRecommendation: String,
    },
  },
  {
    timestamps: true,
  },
);

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
