import { BrowserRouter, Routes, Route } from "react-router-dom";
import ResumeUpload from "./components/ResumeUpload";
import InterviewFlow from "./components/InterviewFlow";
import ReportPage from "./components/ReportPage";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./components/Dashboard";
import PreviousReportPage from "./pages/PreviousReportPage";
import ProtectedRoute from "./components/ProtectedRoute";
import CareerPlanPage from "./pages/CareerPlanPage";
import CareerPlanDetailPage from "./pages/CareerPlanDetailPage";
import ModuleLearningPage from "./pages/ModuleLearningPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <ResumeUpload />
            </ProtectedRoute>
          }
        />

        <Route
          path="/interview"
          element={
            <ProtectedRoute>
              <InterviewFlow />
            </ProtectedRoute>
          }
        />

        <Route
          path="/report"
          element={
            <ProtectedRoute>
              <ReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/previous-report/:id"
          element={
            <ProtectedRoute>
              <PreviousReportPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/career-plan"
          element={
            <ProtectedRoute>
              <CareerPlanPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/career-plan/:id"
          element={
            <ProtectedRoute>
              <CareerPlanDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/career-plan/:planId/module/:moduleId"
          element={
            <ProtectedRoute>
              <ModuleLearningPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
