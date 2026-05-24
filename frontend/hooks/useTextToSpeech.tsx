"use client";

import { useState } from "react";

const useTextToSpeech = () => {
  const [ttsEnabled, setTtsEnabled] = useState(false);

  const toggleTTS = () => {
    setTtsEnabled((prev) => !prev);
  };

  const readText = (text: string) => {
    console.log("TTS Enabled:", ttsEnabled); // Log the TTS state
    console.log("Text to read:", text); // Log the text to be read

    if (!ttsEnabled) return;

    if ("speechSynthesis" in window) {
      console.log("Speech Synthesis supported"); // Log if the API is supported
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    } else {
      console.error("Text-to-Speech is not supported in this browser.");
    }
  };

  return { ttsEnabled, toggleTTS, readText };
};

export default useTextToSpeech;
