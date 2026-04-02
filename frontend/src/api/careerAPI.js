import axios from "axios";

const BASE_URL = "http://localhost:5000/api/career";

const getAuthConfig = () => {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const generateCareerPlanApi = async (payload) => {
  const res = await axios.post(
    `${BASE_URL}/generate`,
    payload,
    getAuthConfig(),
  );
  return res.data;
};

export const getMyCareerPlansApi = async () => {
  const res = await axios.get(`${BASE_URL}/my-plans`, getAuthConfig());
  return res.data;
};

export const getCareerPlanByIdApi = async (id) => {
  const res = await axios.get(`${BASE_URL}/${id}`, getAuthConfig());
  return res.data;
};

export const updateModuleStatusApi = async (planId, moduleId, status) => {
  const res = await axios.patch(
    `${BASE_URL}/${planId}/module/${moduleId}`,
    { status },
    getAuthConfig(),
  );
  return res.data;
};

export const getModuleLessonApi = async (planId, moduleId) => {
  const res = await axios.get(
    `${BASE_URL}/${planId}/module/${moduleId}/lesson`,
    getAuthConfig(),
  );
  return res.data;
};