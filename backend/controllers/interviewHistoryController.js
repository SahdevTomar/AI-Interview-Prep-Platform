import Interview from "../models/Interview.js";

export const getMyInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select(
        "role evaluation.overallScore evaluation.hiringRecommendation createdAt",
      );

    res.status(200).json({
      success: true,
      interviews,
    });
  } catch (error) {
    console.error("Get interviews error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getInterviewById = async (req, res) => {
  try {
    const { id } = req.params;

    const interview = await Interview.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!interview) {
      return res
        .status(404)
        .json({ success: false, message: "Interview not found" });
    }

    res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    console.error("Get interview by id error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
