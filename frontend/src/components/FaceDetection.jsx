import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";

const FaceDetection = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [confidence, setConfidence] = useState(0);
  const [nervousness, setNervousness] = useState(0);

  // Load models + start video
  useEffect(() => {
    startVideo();
    loadModels();
  }, []);

  const startVideo = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
    });
    videoRef.current.srcObject = stream;
  };

  const loadModels = async () => {
    const MODEL_URL = "/models";

    await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
  };

  // Detection loop
  
 useEffect(() => {
   const load = async () => {
     const MODEL_URL = "/models";

     await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);

     startVideo();
   };

   load();
 }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>AI Interview - Face Tracking</h2>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        width="400"
        height="300"
      />
      <h3>Confidence: {confidence}%</h3>
      <h3>Nervousness: {nervousness}%</h3>
    </div>
  );
};

export default FaceDetection;
