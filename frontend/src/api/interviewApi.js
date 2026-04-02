import axios from "axios";

const BASE_URL = "http://localhost:5000/api/interview";

const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const startInterviewApi = async ({ resume, jobDescription, role }) => {
  const res = await axios.post(`${BASE_URL}/start-interview`, {
    resume,
    jobDescription,
    role,
  });
  return res.data;
};

export const answerTextApi = async ({ sessionId, answerText }) => {
  const res = await axios.post(`${BASE_URL}/answer-text`, {
    sessionId,
    answerText,
  });
  return res.data;
};

export const getReportApi = async (sessionId) => {
  const res = await axios.post(
    `${BASE_URL}/get-report`,
    { sessionId, format: "json" },
    getAuthConfig(),
  );
  return res.data;
};
