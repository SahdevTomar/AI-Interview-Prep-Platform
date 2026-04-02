import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { startInterview } from "../api/interviewApi";

const Home = () => {
  const navigate = useNavigate();
  const [resume, setResume] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");

  try {
    const response = await startInterview({
      resume,
      jobDescription,
      role,
    });

    if (response.success) {
      // OPTIONAL: keep for safety
      localStorage.setItem("sessionId", response.sessionId);

      // ✅ MAIN THING: pass data to Interview page
      navigate("/interview", {
        state: {
          sessionId: response.sessionId,
          question: response.question,
          audioUrl: response.audioUrl,
        },
      });

    } else {
      setError(response.message || "Something went wrong");
    }
  } catch (err) {
    setError(err.message);
  }

  setLoading(false);
};
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form
        className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6 text-center">
          Start Mock Interview
        </h2>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <div className="mb-4">
          <label className="block mb-2 font-medium">Role</label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Frontend Developer"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-medium">Job Description</label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="4"
            placeholder="Paste the job description here"
          ></textarea>
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-medium">Resume</label>
          <textarea
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="6"
            placeholder="Paste your resume here"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          {loading ? "Starting..." : "Start Interview"}
        </button>
      </form>
    </div>
  );
};

export default Home;
