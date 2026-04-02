import { sessions } from "./interviewController.js";
import { openai } from "../config/openai.js";
import Interview from "../models/Interview.js";

export const getReport = async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res
        .status(400)
        .json({ success: false, message: "sessionId is required" });
    }

    const session = sessions[sessionId];

    if (!session) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid session" });
    }

    const prompt = `
You are an expert interview evaluator.

Candidate role: ${session.role}
Job Description: ${session.jobDescription}
Candidate Resume: ${session.resume}

Interview conversation history:
${JSON.stringify(session.history, null, 2)}

Analyze this interview and return ONLY valid JSON in this exact format:
{
  "overallScore": 78,
  "summary": "short overall summary",
  "strengths": ["point 1", "point 2", "point 3"],
  "weaknesses": ["point 1", "point 2", "point 3"],
  "communicationFeedback": "feedback on speaking and clarity",
  "technicalFeedback": "feedback on technical depth",
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"],
  "hiringRecommendation": "Yes or No or Maybe"
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
      max_tokens: 500,
    });

    const raw = completion.choices[0].message.content;

    let parsedReport;

    try {
      parsedReport = JSON.parse(raw);
    } catch {
      parsedReport = {
        overallScore: 60,
        summary:
          "The interview was completed, but the AI could not fully parse the evaluation output.",
        strengths: ["Interview completed successfully"],
        weaknesses: ["Detailed evaluation parsing failed"],
        communicationFeedback: "Unable to evaluate fully.",
        technicalFeedback: "Unable to evaluate fully.",
        suggestions: [
          "Retry report generation",
          "Review candidate answers manually",
        ],
        hiringRecommendation: "Maybe",
      };
    }

    let savedInterview = null;

    if (req.user?._id) {
      savedInterview = await Interview.create({
        user: req.user._id,
        role: session.role,
        resume: session.resume,
        jobDescription: session.jobDescription,
        history: session.history,
        evaluation: parsedReport,
      });
    }

    return res.json({
      success: true,
      report: {
        sessionId,
        role: session.role,
        jobDescription: session.jobDescription,
        resume: session.resume,
        history: session.history,
        evaluation: parsedReport,
        savedInterviewId: savedInterview?._id || null,
      },
    });
  } catch (err) {
    console.error("Report generation error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
