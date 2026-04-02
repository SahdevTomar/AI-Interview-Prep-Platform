export const getInterviewPrompt = (resume, jobDescription, role) => {
  return `
You are an AI interviewer.
Role: ${role} (HR, Technical, Managerial)
Job Description: ${jobDescription}
Candidate Resume: ${resume}

Ask the first interview question based on the role and candidate profile.
Return output in JSON format:
{
  "question": "..."
}
`;
};
