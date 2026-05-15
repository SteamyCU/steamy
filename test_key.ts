import { GoogleGenAI } from '@google/genai';

async function test() {
  console.log("API KEY exists:", !!process.env.GEMINI_API_KEY);
  console.log("API KEY length:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0);
  console.log("API KEY starts with:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 4) : 'none');
  
  if (!process.env.GEMINI_API_KEY) {
     console.log("No key found.");
     return;
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const res = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: 'Hello!'
    });
    console.log("SUCCESS:", res.text);
  } catch (err) {
    console.error("ERROR:", err.message);
  }
}
test();
