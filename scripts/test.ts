import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';

async function run() {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log("Calling Gemini API...");
    const res = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: "Respond with 'hello'"
    });
    console.log("Success:", res.text);
  } catch (e) {
    console.error("Failed:", e.message);
  }
}
run();
