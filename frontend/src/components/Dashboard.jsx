import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyInterviewsApi } from "../api/historyAPI";
import { getMyCareerPlansApi } from "../api/careerAPI";

const Dashboard = () => {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [careerPlans, setCareerPlans] = useState([]);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("sessionId");
    localStorage.removeItem("resumeText");
    localStorage.removeItem("jobDescription");
    localStorage.removeItem("role");
    navigate("/login");
  };

useEffect(() => {
  const fetchData = async () => {
    try {
      const [interviewData, careerData] = await Promise.all([
        getMyInterviewsApi(),
        getMyCareerPlansApi(),
      ]);

      if (interviewData.success) {
        setInterviews(interviewData.interviews);
      }

      if (careerData.success) {
        setCareerPlans(careerData.plans);
      }
    } catch (err) {
      console.error("Fetch dashboard data error:", err);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, []);

  const averageScore = useMemo(() => {
    if (!interviews.length) return 0;
    const total = interviews.reduce(
      (sum, item) => sum + (item?.evaluation?.overallScore || 0),
      0,
    );
    return Math.round(total / interviews.length);
  }, [interviews]);

  const latestRecommendation =
    interviews[0]?.evaluation?.hiringRecommendation || "N/A";

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl shadow p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome{user?.name ? `, ${user.name}` : ""}
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your AI mock interviews and reports here.
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => navigate("/")}
                className="px-5 py-3 rounded-xl bg-blue-600 text-white"
              >
                Start New Interview
              </button>

              <button
                onClick={() => navigate("/career-plan")}
                className="px-5 py-3 rounded-xl bg-purple-600 text-white"
              >
                Skill Gap & Roadmap
              </button>

              <button
                onClick={handleLogout}
                className="px-5 py-3 rounded-xl bg-red-600 text-white"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-semibold mb-2">User</h2>
            <p className="text-gray-700">{user?.name || "N/A"}</p>
            <p className="text-sm text-gray-500">{user?.email || "N/A"}</p>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-semibold mb-2">Total Interviews</h2>
            <p className="text-4xl font-bold text-blue-600">
              {interviews.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-semibold mb-2">Average Score</h2>
            <p className="text-4xl font-bold text-green-600">{averageScore}</p>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <h2 className="text-lg font-semibold mb-2">
              Latest Recommendation
            </h2>
            <p className="text-xl font-bold text-purple-600">
              {latestRecommendation}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Previous Interviews</h2>

          {loading ? (
            <p>Loading interviews...</p>
          ) : interviews.length === 0 ? (
            <p className="text-gray-600">No previous interviews found.</p>
          ) : (
            <div className="space-y-4">
              {interviews.map((item) => (
                <div
                  key={item._id}
                  className="border rounded-2xl p-4 bg-gray-50 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-lg">{item.role}</p>
                    <p className="text-sm text-gray-600">
                      Date: {new Date(item.createdAt).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-700 mt-1">
                      Recommendation:{" "}
                      {item?.evaluation?.hiringRecommendation || "N/A"}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Score</p>
                      <p className="text-2xl font-bold text-green-600">
                        {item?.evaluation?.overallScore ?? "--"}
                      </p>
                    </div>

                    <button
                      onClick={() => navigate(`/previous-report/${item._id}`)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white"
                    >
                      View Report
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Saved Career Plans</h2>

          {loading ? (
            <p>Loading career plans...</p>
          ) : careerPlans.length === 0 ? (
            <p className="text-gray-600">No career plans found.</p>
          ) : (
            <div className="space-y-4">
              {careerPlans.map((plan) => (
                <div
                  key={plan._id}
                  className="border rounded-2xl p-4 bg-gray-50 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-lg">{plan.role}</p>
                    <p className="text-sm text-gray-600">
                      Date: {new Date(plan.createdAt).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-700 mt-1">
                      Missing Skills: {plan.missingSkills?.length || 0}
                    </p>
                  </div>

                  <button
                    onClick={() => navigate(`/career-plan/${plan._id}`)}
                    className="px-4 py-2 rounded-xl bg-purple-600 text-white"
                  >
                    View Plan
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
