import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { startInterviewApi, answerTextApi } from "../api/interviewAPI";

const MAX_QUESTIONS = 5;

const InterviewFlow = () => {
  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [questionCount, setQuestionCount] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const silenceTimerRef = useRef(null);
  const startedRef = useRef(false);

  const videoRef = useRef(null);

  const resumeText =
    localStorage.getItem("resumeText") ||
    localStorage.getItem("lastResumeText") ||
    "";
  const jobDescription =
    localStorage.getItem("jobDescription") ||
    localStorage.getItem("lastJobDescription") ||
    "";
  const role =
    localStorage.getItem("role") ||
    localStorage.getItem("lastRole") ||
    "General";

  const speak = (text, onEndCallback) => {
    if (!text) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    speech.rate = 1;
    speech.pitch = 1;

    setIsAiSpeaking(true);

    speech.onend = () => {
      setIsAiSpeaking(false);
      if (onEndCallback) onEndCallback();
    };

    window.speechSynthesis.speak(speech);
  };

  const stopEverything = () => {
    window.speechSynthesis.cancel();
    clearTimeout(silenceTimerRef.current);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    setIsListening(false);
    setIsAiSpeaking(false);
  };

  const handleFinishInterview = () => {
    stopEverything();

    const activeSessionId = sessionId || localStorage.getItem("sessionId");

    if (!activeSessionId) {
      alert("No active interview session found.");
      return;
    }

    navigate("/report", {
      state: {
        sessionId: activeSessionId,
      },
    });
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  };

  const submitAnswerAutomatically = async () => {
    const answer = finalTranscriptRef.current.trim();
    const activeSessionId = sessionId || localStorage.getItem("sessionId");

    if (!answer || !activeSessionId || isSubmitting) return;

    setIsSubmitting(true);

    setMessages((prev) => [...prev, { sender: "user", text: answer }]);
    setLiveTranscript("");
    finalTranscriptRef.current = "";

    try {
      const data = await answerTextApi({
        sessionId: activeSessionId,
        answerText: answer,
      });

      if (data.success) {
        if (data.reply) {
          setMessages((prev) => [...prev, { sender: "ai", text: data.reply }]);
        }

        if (questionCount >= MAX_QUESTIONS) {
          setTimeout(() => {
            handleFinishInterview();
          }, 1200);
          return;
        }

        if (data.nextQuestion) {
          setMessages((prev) => [
            ...prev,
            { sender: "ai", text: data.nextQuestion, isQuestion: true },
          ]);

          setCurrentQuestion(data.nextQuestion);
          setQuestionCount((prev) => prev + 1);

          speak(`${data.reply || ""} ${data.nextQuestion}`, () => {
            if (recognitionRef.current) {
              try {
                recognitionRef.current.start();
                setIsListening(true);
              } catch (e) {}
            }
          });
        }
      }
    } catch (err) {
      console.error("Submit answer error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const setupRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Speech recognition is not supported in this browser. Please use Chrome.",
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interim = "";
      let finalText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += transcript + " ";
        } else {
          interim += transcript;
        }
      }

      if (finalText) {
        finalTranscriptRef.current += finalText;
      }

      const fullTranscript = (finalTranscriptRef.current + interim).trim();
      setLiveTranscript(fullTranscript);

      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(async () => {
        const currentAnswer = finalTranscriptRef.current.trim();

        if (!isAiSpeaking && currentAnswer.length > 2) {
          try {
            recognition.stop();
          } catch (e) {}
        }
      }, 2500);
    };

    recognition.onend = async () => {
      setIsListening(false);

      if (!isAiSpeaking && finalTranscriptRef.current.trim()) {
        await submitAnswerAutomatically();
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  };

  const initializeInterview = async () => {
    try {
      const data = await startInterviewApi({
        resume: resumeText,
        jobDescription,
        role,
      });

      if (data.success) {
        setSessionId(data.sessionId);
        localStorage.setItem("sessionId", data.sessionId);

        setCurrentQuestion(data.question);

        setMessages([
          {
            sender: "ai",
            text: data.question,
            isQuestion: true,
          },
        ]);

        setLoading(false);
      }
    } catch (err) {
      console.error("Start interview error:", err);
      setLoading(false);
    }
  };

  const handleStartConversation = async () => {
    if (!currentQuestion) return;

    startedRef.current = true;

    speak(currentQuestion, () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) {}
      }
    });
  };

  useEffect(() => {
    startCamera();
    setupRecognition();
    initializeInterview();

    return () => {
      stopEverything();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow p-4">
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <h1 className="text-2xl font-bold">AI Mock Interview</h1>
            <div className="px-4 py-2 rounded-xl bg-gray-100 text-sm font-semibold">
              Question {Math.min(questionCount, MAX_QUESTIONS)} /{" "}
              {MAX_QUESTIONS}
            </div>
          </div>

          <div className="h-[500px] overflow-y-auto border rounded-xl p-4 bg-gray-50 mb-4 space-y-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`max-w-[80%] p-3 rounded-2xl ${
                  msg.sender === "ai"
                    ? "bg-blue-100 text-left"
                    : "bg-green-100 ml-auto text-right"
                }`}
              >
                <p className="text-sm font-semibold mb-1">
                  {msg.sender === "ai" ? "Interviewer" : "Candidate"}
                </p>
                <p>{msg.text}</p>
              </div>
            ))}

            {liveTranscript && (
              <div className="max-w-[80%] p-3 rounded-2xl bg-yellow-100 ml-auto text-right">
                <p className="text-sm font-semibold mb-1">Listening...</p>
                <p>{liveTranscript}</p>
              </div>
            )}
          </div>

          {!startedRef.current && !loading && (
            <button
              onClick={handleStartConversation}
              className="px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
            >
              Start Live Interview
            </button>
          )}

          {startedRef.current && (
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => speak(currentQuestion)}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white"
              >
                Repeat Question
              </button>

              <button
                onClick={async () => {
                  await submitAnswerAutomatically();
                }}
                className="px-4 py-2 rounded-xl bg-green-600 text-white"
              >
                Submit Current Answer
              </button>

              <button
                onClick={handleFinishInterview}
                className="px-4 py-2 rounded-xl bg-red-600 text-white"
              >
                Finish Interview
              </button>

              <div className="px-4 py-2 rounded-xl bg-gray-200">
                {isSubmitting
                  ? "Processing..."
                  : isAiSpeaking
                    ? "AI speaking..."
                    : isListening
                      ? "Listening..."
                      : "Waiting..."}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow p-4">
          <h2 className="text-xl font-bold mb-3">Live Camera</h2>
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full rounded-xl border"
          />

          <div className="mt-4 p-3 rounded-xl bg-gray-100">
            <p className="font-semibold">Current Question</p>
            <p className="text-sm mt-1">{currentQuestion || "Loading..."}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewFlow;
