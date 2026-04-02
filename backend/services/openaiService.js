import { openai } from "../config/openai.js";
import { getInterviewPrompt } from "../utils/prompts.js";

export const generateFirstQuestion = async (resume, jobDescription, role) => {
  const prompt = getInterviewPrompt(resume, jobDescription, role);

  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 200,
  });

  const raw = completion.choices[0].message.content;

  try {
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (err) {
    return { question: raw };
  }
};
