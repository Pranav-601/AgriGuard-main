"use client";

import { useState, useRef } from "react";
import { sendTextMessage, sendImageMessage, sendVoiceMessage } from "@/utils/api";

interface ChatMessage {
  sender: "user" | "bot";
  text?: string;
  image?: File | string;
}

export default function Chat() {
  const [inputText, setInputText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const voiceInputRef = useRef<HTMLInputElement | null>(null);

  const addMessage = (sender: "user" | "bot", text?: string, file?: File | string) => {
    setMessages(prev => [...prev, { sender, text, image: file }]);
  };

  const handleSubmit = async (type: "text" | "image" | "voice") => {
    if (loading) return;
    setLoading(true);

    try {
      if (type === "text") {
        if (!inputText.trim()) return alert("Please enter a question.");
        addMessage("user", inputText);
        const res = await sendTextMessage(inputText);
        addMessage("bot", res.answer || "No answer found");
      }

      if (type === "image") {
        if (!imageFile) return alert("Please select an image!");
        addMessage("user", inputText || "📷 Image sent", imageFile);
        const res = await sendImageMessage(imageFile, inputText);
        const ans = res.contextualized_response?.answer || "No answer found";
        addMessage("bot", ans);

        const cls = res.classification;
        if (cls) {
          addMessage(
            "bot",
            `Plant: ${cls.plant_type}, Disease: ${cls.disease_condition}, Healthy: ${cls.is_healthy}`
          );
        }
      }

      if (type === "voice") {
        if (!voiceFile) return alert("Please record audio first!");
        addMessage("user", "🎤 Voice Message");
        const res = await sendVoiceMessage(voiceFile);
        const ans = res.rag_response?.answer || "No answer found";
        addMessage("bot", ans);
      }

      // Reset input fields
      setInputText("");
      setImageFile(null);
      setVoiceFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (voiceInputRef.current) voiceInputRef.current.value = "";

    } catch (err) {
      console.error(err);
      addMessage("bot", "⚠️ Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container p-4">
      <div className="messages h-[400px] overflow-y-auto mb-4 border p-2 rounded">
        {messages.map((msg, idx) => (
          <div key={idx} className={`mb-2 ${msg.sender === "user" ? "text-right" : "text-left"}`}>
            {msg.text && (
              <div className={`inline-block p-2 rounded ${msg.sender === "user" ? "bg-blue-200" : "bg-green-200"}`}>
                {msg.text}
              </div>
            )}
            {msg.image && (
              <div className="mt-1">
                <img
                  src={typeof msg.image === "string" ? msg.image : URL.createObjectURL(msg.image)}
                  alt="uploaded"
                  className="max-w-xs max-h-40 rounded"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="input-area flex flex-col gap-2">
        <input
          type="text"
          placeholder="Ask a question..."
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          className="border rounded p-2 w-full"
        />

        <div className="flex gap-2">
          <button onClick={() => handleSubmit("text")} disabled={loading} className="bg-blue-500 text-white p-2 rounded">
            Send Text
          </button>

          {/* Image Upload */}
          <input type="file" accept="image/*" ref={fileInputRef} onChange={e => e.target.files && setImageFile(e.target.files[0])} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="bg-green-500 text-white p-2 rounded">
            Upload Image
          </button>
          {imageFile && <span className="text-sm">{imageFile.name}</span>}
          <button onClick={() => handleSubmit("image")} disabled={!imageFile || loading} className="bg-green-700 text-white p-2 rounded">
            Send Image
          </button>

          {/* Voice Upload */}
          <input type="file" accept="audio/*" ref={voiceInputRef} onChange={e => e.target.files && setVoiceFile(e.target.files[0])} className="hidden" />
          <button onClick={() => voiceInputRef.current?.click()} className="bg-purple-500 text-white p-2 rounded">
            Upload Voice
          </button>
          {voiceFile && <span className="text-sm">{voiceFile.name}</span>}
          <button onClick={() => handleSubmit("voice")} disabled={!voiceFile || loading} className="bg-purple-700 text-white p-2 rounded">
            Send Voice
          </button>
        </div>
      </div>
    </div>
  );
}
