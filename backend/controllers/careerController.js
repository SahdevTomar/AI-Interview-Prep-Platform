import { openai } from "../config/openai.js";
import CareerPlan from "../models/CareerPlan.js";

export const generateSkillGapAndRoadmap = async (req, res) => {
  try {
    const { resumeText, jobDescription, role } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        success: false,
        message: "resumeText and jobDescription are required",
      });
    }

    const prompt = `
You are an AI career coach.

Analyze the candidate resume and the target job description.

Target role: ${role || "General"}

Resume:
${resumeText}

Job Description:
${jobDescription}

Return ONLY valid JSON in this exact format:
{
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "strengths": ["point1", "point2"],
  "weaknesses": ["point1", "point2"],
  "roadmap": [
    {
      "title": "Module title",
      "description": "What the user should learn",
      "level": "Beginner",
      "estimatedDays": 3
    }
  ]
}

Rules:
- roadmap should be ordered from beginner to advanced
- keep 5 to 8 roadmap modules
- missingSkills should be specific
- strengths and weaknesses should be short and useful
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      max_tokens: 800,
    });

    const raw = completion.choices[0].message.content;

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return res.status(500).json({
        success: false,
        message: "Failed to parse AI response",
        raw,
      });
    }

    const savedPlan = await CareerPlan.create({
      user: req.user._id,
      role: role || "General",
      resumeText,
      jobDescription,
      matchedSkills: parsed.matchedSkills || [],
      missingSkills: parsed.missingSkills || [],
      strengths: parsed.strengths || [],
      weaknesses: parsed.weaknesses || [],
      roadmap: (parsed.roadmap || []).map((item) => ({
        title: item.title,
        description: item.description,
        level: item.level,
        estimatedDays: item.estimatedDays,
        status: "not_started",
      })),
    });

    res.status(200).json({
      success: true,
      careerPlan: savedPlan,
    });
  } catch (error) {
    console.error("generateSkillGapAndRoadmap error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getMyCareerPlans = async (req, res) => {
  try {
    const plans = await CareerPlan.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      plans,
    });
  } catch (error) {
    console.error("getMyCareerPlans error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const getCareerPlanById = async (req, res) => {
  try {
    const { id } = req.params;

    const plan = await CareerPlan.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Career plan not found",
      });
    }

    res.status(200).json({
      success: true,
      plan,
    });
  } catch (error) {
    console.error("getCareerPlanById error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const updateModuleStatus = async (req, res) => {
  try {
    const { planId, moduleId } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["not_started", "in_progress", "completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const plan = await CareerPlan.findOne({
      _id: planId,
      user: req.user._id,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Career plan not found",
      });
    }

    const moduleItem = plan.roadmap.id(moduleId);

    if (!moduleItem) {
      return res.status(404).json({
        success: false,
        message: "Module not found",
      });
    }

    moduleItem.status = status;
    await plan.save();

    res.status(200).json({
      success: true,
      plan,
    });
  } catch (error) {
    console.error("updateModuleStatus error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const generateModuleLesson = async (req, res) => {
  try {
    const { planId, moduleId } = req.params;

    const plan = await CareerPlan.findOne({
      _id: planId,
      user: req.user._id,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Career plan not found",
      });
    }

    const moduleItem = plan.roadmap.id(moduleId);

    if (!moduleItem) {
      return res.status(404).json({
        success: false,
        message: "Module not found",
      });
    }

    const prompt = `
You are an AI mentor.

Teach this module in a clear beginner-friendly but interview-focused way.

Target Role: ${plan.role}

Module Title: ${moduleItem.title}
Module Description: ${moduleItem.description}
Level: ${moduleItem.level}

Return ONLY valid JSON in this exact format:
{
  "title": "${moduleItem.title}",
  "overview": "short overview",
  "whyImportant": "why this matters for interviews/job",
  "topics": ["topic 1", "topic 2", "topic 3"],
  "lessonContent": "detailed teaching content from beginner to advanced",
  "practiceTasks": ["task 1", "task 2", "task 3"]
}

Rules:
- explain in simple language
- make it practical
- useful for job preparation
- include progression from basics to advanced
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
      max_tokens: 900,
    });

    const raw = completion.choices[0].message.content;

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return res.status(500).json({
        success: false,
        message: "Failed to parse module lesson",
        raw,
      });
    }

    if (moduleItem.status === "not_started") {
      moduleItem.status = "in_progress";
      await plan.save();
    }

    res.status(200).json({
      success: true,
      lesson: parsed,
      updatedStatus: moduleItem.status,
    });
  } catch (error) {
    console.error("generateModuleLesson error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
