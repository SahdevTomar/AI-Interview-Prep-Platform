import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCareerPlanByIdApi, updateModuleStatusApi } from "../api/careerAPI";

const CareerPlanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadPlan = async () => {
    try {
      const data = await getCareerPlanByIdApi(id);
      if (data.success) {
        setPlan(data.plan);
      }
    } catch (err) {
      console.error("Load career plan error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlan();
  }, [id]);

  const handleStatusChange = async (moduleId, status) => {
    try {
      const data = await updateModuleStatusApi(id, moduleId, status);
      if (data.success) {
        setPlan(data.plan);
      }
    } catch (err) {
      console.error("Update module status error:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold">
        Loading Career Plan...
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold">
        Career Plan not found
      </div>
    );
  }

  const completedCount = plan.roadmap.filter(
    (item) => item.status === "completed",
  ).length;

  const progressPercent = plan.roadmap.length
    ? Math.round((completedCount / plan.roadmap.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl shadow p-6">
          <h1 className="text-3xl font-bold mb-2">Career Plan</h1>
          <p className="text-gray-600">Role: {plan.role}</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="font-semibold mb-2">Progress</h2>
            <p className="text-4xl font-bold text-blue-600">
              {progressPercent}%
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="font-semibold mb-2">Matched Skills</h2>
            <p className="text-4xl font-bold text-green-600">
              {plan.matchedSkills.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="font-semibold mb-2">Missing Skills</h2>
            <p className="text-4xl font-bold text-red-600">
              {plan.missingSkills.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="font-semibold mb-2">Modules</h2>
            <p className="text-4xl font-bold text-purple-600">
              {plan.roadmap.length}
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold mb-3 text-green-700">
              Matched Skills
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              {plan.matchedSkills.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold mb-3 text-red-700">
              Missing Skills
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              {plan.missingSkills.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold mb-3">Strengths</h2>
            <ul className="list-disc pl-5 space-y-2">
              {plan.strengths.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-xl font-bold mb-3">Weaknesses</h2>
            <ul className="list-disc pl-5 space-y-2">
              {plan.weaknesses.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Roadmap Modules</h2>

          <div className="space-y-4">
            {plan.roadmap.map((module) => (
              <div
                key={module._id}
                className="border rounded-2xl p-4 bg-gray-50 flex flex-col md:flex-row md:justify-between gap-4"
              >
                <div className="flex-1">
                  <h3 className="text-lg font-bold">{module.title}</h3>
                  <p className="text-sm text-gray-700 mt-1">
                    {module.description}
                  </p>

                  <p className="text-sm text-gray-500 mt-2">
                    Level: {module.level} | Estimated Days:{" "}
                    {module.estimatedDays}
                  </p>

                  <p className="text-sm text-gray-500 mt-2">
                    Status:{" "}
                    <span className="font-semibold capitalize">
                      {module.status.replace("_", " ")}
                    </span>
                  </p>
                </div>

                <div className="flex gap-2 flex-wrap items-start">
                  <button
                    onClick={() =>
                      navigate(`/career-plan/${id}/module/${module._id}`)
                    }
                    className="px-3 py-2 rounded-xl bg-blue-600 text-white"
                  >
                    Start Module
                  </button>

                  <button
                    onClick={() =>
                      handleStatusChange(module._id, "in_progress")
                    }
                    className="px-3 py-2 rounded-xl bg-yellow-500 text-white"
                  >
                    In Progress
                  </button>

                  <button
                    onClick={() => handleStatusChange(module._id, "completed")}
                    className="px-3 py-2 rounded-xl bg-green-600 text-white"
                  >
                    Completed
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="px-5 py-3 rounded-xl bg-blue-600 text-white"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default CareerPlanDetailPage;
