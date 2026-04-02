import axios from "axios";

const BASE_URL = "http://localhost:5000/api/history";

const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getMyInterviewsApi = async () => {
  const res = await axios.get(`${BASE_URL}/my-interviews`, getAuthConfig());
  return res.data;
};

export const getInterviewByIdApi = async (id) => {
  const res = await axios.get(`${BASE_URL}/interview/${id}`, getAuthConfig());
  return res.data;
};
