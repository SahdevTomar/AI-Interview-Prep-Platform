import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const ResumeUpload = () => {
  const navigate = useNavigate();

  const [resumeText, setResumeText] = useState(
    localStorage.getItem("lastResumeText") || "",
  );
  const [jobDescription, setJobDescription] = useState(
    localStorage.getItem("lastJobDescription") || "",
  );
  const [role, setRole] = useState(
    localStorage.getItem("lastRole") || "General",
  );
  const [fileName, setFileName] = useState("");
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [error, setError] = useState("");

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError("");
    setFileName(file.name);

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file");
      return;
    }

    try {
      setLoadingPdf(true);

      const arrayBuffer = await file.arrayBuffer();
      const typedArray = new Uint8Array(arrayBuffer);

      const pdf = await pdfjsLib.getDocument({
        data: typedArray,
        useWorkerFetch: false,
        isEvalSupported: false,
        useSystemFonts: true,
      }).promise;

      let fullText = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        const pageText = textContent.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ");

        fullText += pageText + "\n";
      }

      const cleanedText = fullText.trim();

      if (!cleanedText) {
        setError(
          "Could not extract text from this PDF. Please paste your resume manually below.",
        );
        return;
      }

      setResumeText(cleanedText);
    } catch (err) {
      console.error("PDF extraction error:", err);
      setError(
        "Unable to extract text from this PDF. Please paste your resume manually below.",
      );
    } finally {
      setLoadingPdf(false);
    }
  };

  const handleStartInterview = () => {
    if (!resumeText.trim()) {
      setError(
        "Resume text is required. Paste it manually if PDF extraction fails.",
      );
      return;
    }

    if (!jobDescription.trim()) {
      setError("Job description is required");
      return;
    }

    if (!role.trim()) {
      setError("Role is required");
      return;
    }

    localStorage.setItem("resumeText", resumeText);
    localStorage.setItem("jobDescription", jobDescription);
    localStorage.setItem("role", role);

    localStorage.setItem("lastResumeText", resumeText);
    localStorage.setItem("lastJobDescription", jobDescription);
    localStorage.setItem("lastRole", role);

    navigate("/interview");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex items-center justify-center">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-2xl">
        <h2 className="text-2xl font-bold mb-6">
          Upload Resume & Job Description
        </h2>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">Role</label>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border rounded-lg p-3"
            placeholder="e.g. Frontend Developer"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">Resume (PDF)</label>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleResumeUpload}
            className="w-full border rounded-lg p-3"
          />
          {fileName && (
            <p className="text-sm text-gray-600 mt-2">Uploaded: {fileName}</p>
          )}
          {loadingPdf && (
            <p className="text-sm text-blue-600 mt-2">
              Extracting resume text...
            </p>
          )}
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">
            Or Paste Resume Text
          </label>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={8}
            className="w-full border rounded-lg p-3"
            placeholder="Paste your resume text here if PDF extraction fails..."
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">Job Description</label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={7}
            className="w-full border rounded-lg p-3"
            placeholder="Paste job description here..."
          />
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <button
          onClick={handleStartInterview}
          disabled={loadingPdf}
          className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
        >
          {loadingPdf ? "Please wait..." : "Start Interview"}
        </button>
      </div>
    </div>
  );
};

export default ResumeUpload;
