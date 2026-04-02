import React, { useState, useRef } from "react";

const VoiceRecorder = ({ onSave }) => {
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/mp3",
        });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        if (onSave) onSave(audioBlob); // Save blob to parent
      };

      mediaRecorderRef.current.start();
      setRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or unavailable.");
    }
  };

  // Stop recording
  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {recording ? (
        <button
          onClick={stopRecording}
          className="px-4 py-2 bg-red-500 text-white rounded"
        >
          Stop Recording
        </button>
      ) : (
        <button
          onClick={startRecording}
          className="px-4 py-2 bg-green-500 text-white rounded"
        >
          Start Recording
        </button>
      )}

      {audioURL && (
        <div className="flex flex-col items-center mt-2">
          <audio controls src={audioURL}></audio>
          <p className="text-sm text-gray-600 mt-1">Your answer is recorded!</p>
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;
