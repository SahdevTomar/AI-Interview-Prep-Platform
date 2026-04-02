import { generateFirstQuestion } from "../services/openaiService.js";
import multer from "multer";
import fs from "fs";
import { openai } from "../config/openai.js";
import CareerPlan from "../models/CareerPlan.js";

const upload = multer({ dest: "uploads/" });

export const sessions = {};

// --------------------
// Start Interview
// --------------------
export const startInterview = async (req, res) => {
  try {
    const { resume, jobDescription, role } = req.body;

    if (!resume || !jobDescription || !role) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    const questionData = await generateFirstQuestion(
      resume,
      jobDescription,
      role,
    );

    const sessionId = Date.now().toString();

    sessions[sessionId] = {
      resume,
      jobDescription,
      role,
      history: [
        {
          type: "ai",
          text: questionData.question,
        },
      ],
      currentQuestion: questionData.question,
    };

    res.status(200).json({
      success: true,
      sessionId,
      question: questionData.question,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --------------------
// Answer by TEXT (from speech recognition)
// --------------------
export const answerTextQuestion = async (req, res) => {
  try {
    const { sessionId, answerText } = req.body;

    if (!sessionId || !answerText) {
      return res
        .status(400)
        .json({
          success: false,
          message: "sessionId and answerText are required",
        });
    }

    const session = sessions[sessionId];

    if (!session) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid session" });
    }

    session.history.push({
      type: "user",
      text: answerText,
    });

    const prompt = `
You are a professional AI interviewer.

Candidate role: ${session.role}
Job Description: ${session.jobDescription}
Candidate Resume: ${session.resume}

Current interview history:
${JSON.stringify(session.history, null, 2)}

The candidate's latest spoken text is:
"${answerText}"

Rules:
1. If the candidate asks for clarification, repeat or explain briefly and do NOT advance much.
2. Otherwise, give a short interviewer-style reply to the candidate's answer.
3. Then ask the next interview question naturally.
4. Keep it conversational and professional.
5. Ask one question at a time.
6. Return ONLY valid JSON.

Return format:
{
  "reply": "short interviewer response",
  "nextQuestion": "the next question to ask"
}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 250,
    });

    const raw = completion.choices[0].message.content;

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = {
        reply: "Thank you for your response.",
        nextQuestion:
          "Can you tell me more about your most relevant experience for this role?",
      };
    }

    session.history.push({
      type: "ai",
      text: parsed.reply,
    });

    session.history.push({
      type: "ai",
      text: parsed.nextQuestion,
    });

    session.currentQuestion = parsed.nextQuestion;

    res.json({
      success: true,
      reply: parsed.reply,
      nextQuestion: parsed.nextQuestion,
      history: session.history,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --------------------
// Optional old audio upload route (keep if needed)
// --------------------
export const answerQuestion = [
  upload.single("audio"),
  async (req, res) => {
    try {
      const { sessionId } = req.body;
      const session = sessions[sessionId];

      if (!session) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid session" });
      }

      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "Audio required" });
      }

      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(req.file.path),
        model: "whisper-1",
      });

      const userAnswer = transcription.text;

      session.history.push({ type: "user", text: userAnswer });

      const prompt = `
You are an AI interviewer.
Interview history:
${JSON.stringify(session.history, null, 2)}

Return JSON:
{
  "reply": "...",
  "nextQuestion": "..."
}
      `;

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 200,
      });

      const raw = completion.choices[0].message.content;
      let parsed;

      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = {
          reply: "Thank you for your answer.",
          nextQuestion: "Can you explain one project you worked on recently?",
        };
      }

      session.history.push({ type: "ai", text: parsed.reply });
      session.history.push({ type: "ai", text: parsed.nextQuestion });
      session.currentQuestion = parsed.nextQuestion;

      fs.unlinkSync(req.file.path);

      res.json({
        success: true,
        reply: parsed.reply,
        nextQuestion: parsed.nextQuestion,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
];
