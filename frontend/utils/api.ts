import axios from "axios";

// Base URLs (adjust if needed)
const TEXT_API_URL = "http://127.0.0.1:5000/chatbot/ask";
const IMAGE_API_URL = "http://127.0.0.1:5000/image/analyze";
const VOICE_API_URL = "http://127.0.0.1:5000/voice/voice-chat";

export const sendTextMessage = async (message: string) => {
  try {
    const response = await axios.post(TEXT_API_URL, { question: message });
    return response.data;
  } catch (error) {
    console.error("Text API error:", error);
    throw error;
  }
};

export const sendImageMessage = async (imageFile: File, question: string) => {
  try {
    const formData = new FormData();
    formData.append("image", imageFile);
    formData.append("question", question);

    const response = await axios.post(IMAGE_API_URL, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    console.error("Image API error:", error);
    throw error;
  }
};

export const sendVoiceMessage = async (audioFile: File) => {
  try {
    const formData = new FormData();
    formData.append("audio", audioFile); // only the audio file, nothing else

    const response = await axios.post(VOICE_API_URL, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    console.error("Voice API error:", error);
    throw error;
  }
};
