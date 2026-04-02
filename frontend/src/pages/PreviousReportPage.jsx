import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getInterviewByIdApi } from "../api/historyAPI";

const PreviousReportPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const data = await getInterviewByIdApi(id);
        if (data.success) {
          setInterview(data.interview);
        }
      } catch (err) {
        console.error("Fetch previous report error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold">
        Loading Previous Report...
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-xl font-semibold">Report not found.</p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const evalData = interview.evaluation || {};

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white shadow rounded-2xl p-6">
          <h1 className="text-3xl font-bold mb-2">Saved Interview Report</h1>
          <p className="text-gray-600">Role: {interview.role}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white shadow rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-2">Overall Score</h2>
            <p className="text-4xl font-bold text-blue-600">
              {evalData.overallScore ?? "--"}
            </p>
          </div>

          <div className="bg-white shadow rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-2">
              Hiring Recommendation
            </h2>
            <p className="text-2xl font-bold text-green-600">
              {evalData.hiringRecommendation || "N/A"}
            </p>
          </div>

          <div className="bg-white shadow rounded-2xl p-6">
            <h2 className="text-lg font-semibold mb-2">Date</h2>
            <p className="text-sm text-gray-700">
              {new Date(interview.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="bg-white shadow rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-3">Overall Summary</h2>
          <p className="text-gray-700">{evalData.summary}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white shadow rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-3 text-green-700">Strengths</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              {(evalData.strengths || []).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white shadow rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-3 text-red-700">Weaknesses</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              {(evalData.weaknesses || []).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white shadow rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-3">Communication Feedback</h2>
            <p className="text-gray-700">{evalData.communicationFeedback}</p>
          </div>

          <div className="bg-white shadow rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-3">Technical Feedback</h2>
            <p className="text-gray-700">{evalData.technicalFeedback}</p>
          </div>
        </div>

        <div className="bg-white shadow rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-3">Suggestions</h2>
          <ul className="list-disc pl-5 space-y-2 text-gray-700">
            {(evalData.suggestions || []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white shadow rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4">Conversation History</h2>
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {(interview.history || []).map((item, index) => (
              <div
                key={index}
                className={`p-4 rounded-2xl ${
                  item.type === "ai" ? "bg-blue-50" : "bg-green-50"
                }`}
              >
                <p className="text-sm font-semibold mb-1">
                  {item.type === "ai" ? "Interviewer" : "Candidate"}
                </p>
                <p className="text-gray-800">{item.text}</p>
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

export default PreviousReportPage;
