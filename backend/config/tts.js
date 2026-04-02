import fetch from "node-fetch"; // npm install node-fetch

export const generateSpeech = async (text) => {
  try {

      const audioUrl = `https://api.streamelements.com/kappa/v2/speech?voice=Brian&text=${encodeURIComponent(text)}`;
      return audioUrl;

  } catch (err) {
    console.error("TTS Error:", err.message);
    return null;
  }
};
