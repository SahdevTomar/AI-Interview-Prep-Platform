import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getModuleLessonApi, updateModuleStatusApi } from "../api/careerAPI";

const ModuleLearningPage = () => {
  const { planId, moduleId } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const data = await getModuleLessonApi(planId, moduleId);
        if (data.success) {
          setLesson(data.lesson);
        }
      } catch (err) {
        console.error("Fetch lesson error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLesson();
  }, [planId, moduleId]);

  const markCompleted = async () => {
    try {
      await updateModuleStatusApi(planId, moduleId, "completed");
      navigate(`/career-plan/${planId}`);
    } catch (err) {
      console.error("Mark completed error:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold">
        Loading Module Lesson...
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Lesson not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl shadow p-6">
          <h1 className="text-3xl font-bold mb-2">{lesson.title}</h1>
          <p className="text-gray-700">{lesson.overview}</p>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold mb-3">Why This Matters</h2>
          <p>{lesson.whyImportant}</p>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold mb-3">Topics Covered</h2>
          <ul className="list-disc pl-5 space-y-2">
            {(lesson.topics || []).map((topic, index) => (
              <li key={index}>{topic}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold mb-3">Lesson Content</h2>
          <p className="whitespace-pre-wrap">{lesson.lessonContent}</p>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold mb-3">Practice Tasks</h2>
          <ul className="list-disc pl-5 space-y-2">
            {(lesson.practiceTasks || []).map((task, index) => (
              <li key={index}>{task}</li>
            ))}
          </ul>
        </div>

        <div className="flex gap-3">
          <button
            onClick={markCompleted}
            className="px-5 py-3 rounded-xl bg-green-600 text-white"
          >
            Mark Completed
          </button>

          <button
            onClick={() => navigate(`/career-plan/${planId}`)}
            className="px-5 py-3 rounded-xl bg-gray-600 text-white"
          >
            Back to Plan
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModuleLearningPage;
