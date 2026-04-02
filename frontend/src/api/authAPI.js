import axios from "axios";

const BASE_URL = "http://localhost:5000/api/auth";

export const registerApi = async (userData) => {
  const res = await axios.post(`${BASE_URL}/register`, userData);
  return res.data;
};

export const loginApi = async (userData) => {
  const res = await axios.post(`${BASE_URL}/login`, userData);
  return res.data;
};
