import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateCareerPlanApi } from "../api/careerAPI";

const CareerPlanPage = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState(
    localStorage.getItem("lastRole") || "General",
  );
  const [resumeText, setResumeText] = useState(
    localStorage.getItem("lastResumeText") || "",
  );
  const [jobDescription, setJobDescription] = useState(
    localStorage.getItem("lastJobDescription") || "",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setError("Resume text and job description are required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await generateCareerPlanApi({
        role,
        resumeText,
        jobDescription,
      });

      if (data.success) {
        navigate(`/career-plan/${data.careerPlan._id}`);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to generate career plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex items-center justify-center">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-3xl">
        <h1 className="text-3xl font-bold mb-6">Skill Gap & Roadmap</h1>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">Target Role</label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border rounded-lg p-3"
            placeholder="e.g. MERN Stack Developer"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">Resume Text</label>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={8}
            className="w-full border rounded-lg p-3"
            placeholder="Paste resume text here..."
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">Job Description</label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={8}
            className="w-full border rounded-lg p-3"
            placeholder="Paste job description here..."
          />
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <div className="flex gap-3">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate Skill Gap & Roadmap"}
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className="bg-gray-600 text-white px-5 py-3 rounded-xl"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default CareerPlanPage;
