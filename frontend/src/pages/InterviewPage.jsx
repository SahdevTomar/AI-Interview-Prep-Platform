import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import VoiceRecorder from "../components/VoiceRecorder"; 

const InterviewPage = () => {
  const videoRef = useRef(null); // For webcam
  const [currentQ, setCurrentQ] = useState(0);
    const [loading, setLoading] = useState(true);
     const [answers, setAnswers] = useState([]);

    const navigate = useNavigate();
    const questions = [
      "Tell me about yourself.",
      "What are your strengths and weaknesses?",
      "Why do you want this job?",
    ];

  // -----------------------------
  // 1️⃣ Function to speak text
  // -----------------------------
  const speak = (text) => {
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    speech.rate = 1; // Normal speed
    speech.pitch = 1; // Normal pitch
    window.speechSynthesis.speak(speech);
  };

  // -----------------------------
  // 2️⃣ Load webcam
  // -----------------------------
  useEffect(() => {
    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    };

    startVideo();
  }, []);

  // -----------------------------
  // 3️⃣ Load first question
  // -----------------------------
  useEffect(() => {
    const firstQuestion =
      localStorage.getItem("firstQuestion") ||
      "Welcome to your mock interview!";
    setCurrentQ(firstQuestion);
    setLoading(false);

    // Speak the question automatically (if user interacted)
    // Some browsers block auto-play without click
    setTimeout(() => {
      speak(firstQuestion);
    }, 1000);
  }, []);

  // -----------------------------
  // 4️⃣ Handle Next Question (Example)
  // -----------------------------
  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      alert("Interview completed!");
      console.log("All recorded answers:", answers);
      // Here you can send answers to backend for saving/scoring
    }
  };
    

    const handleSaveAudio = (blob) => {
      // Save answer for current question
      const newAnswers = [...answers];
      newAnswers[currentQ] = blob;
      setAnswers(newAnswers);
    };

  // -----------------------------
  // 5️⃣ Render Component
  // -----------------------------
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <h1 className="text-2xl font-bold mb-4">Mock Interview</h1>

      {/* Webcam */}
      <div className="mb-4">
        <video
          ref={videoRef}
          autoPlay
          muted
          className="w-96 h-64 border-2 border-gray-400 rounded-lg"
        />
      </div>

      {/* Question Text */}
      <div className="mb-4 p-4 bg-white shadow rounded w-full max-w-xl">
        <h2 className="text-lg font-semibold">Question:</h2>
        <p className="mt-2">{loading ? "Loading..." : currentQ}</p>
      </div>

      {/* Play Audio Button */}
      <button
        onClick={() => speak(currentQ)}
        className="mb-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        🔊 Play Question
      </button>

      {/* Next Question Button */}
      <button
        onClick={handleNext}
        className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
        ➡ Next Question
      </button>

      {/* Voice Recorder */}
      <VoiceRecorder onSave={handleSaveAudio} />
      {answers && (
        <p className="mt-2 text-green-600">
          Answer recorded. Ready to submit or play back.
        </p>
      )}
    </div>
  );
};

export default InterviewPage;
