import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Tutor
  app.post("/api/tutor", async (req, res) => {
    try {
      const { question, subject, grade, language, translateEnglish } = req.body;

      if (!question) {
        return res.status(400).json({ error: "Question is required." });
      }

      // Format custom South African system prompts and explanations based on variables
      const prompt = `You are a high-fidelity school tutor named HomeworkHelper, specializing in South African school education and CAPS curriculum.
User Question: "${question}"
Subject: ${subject}
Grade Level: ${grade}
Primary Language for Explanation: ${language}
Provide English Translation: ${translateEnglish ? "Yes" : "No"}

Please provide a highly interactive, supportive, step-by-step tutoring explanation. 
IMPORTANT PERSPECTIVE / PEDAGOGY:
- Match the intellectual depth of a South African ${grade} learner. Speak in an encouraging, clear, and age-appropriate tone.
- Relate scientific, mathematical, or humanities concepts to everyday South African life, analogies, or local icons (such as South African Rands, taxi routes, load-shedding, braais, shisa nyama, soccer at Soccer City, school tuckshops, boerewors rolls, Amapiano music, Ubuntu philosophy, community vegetable gardens, etc.) to make the learning highly relatable and memorable.
- Organize the content in a clear, digestible format using Markdown bullet points, bolding, and headings where helpful.

Response JSON Structure:
- "explanation": The fully detailed step-by-step tutoring explanation in ${language}. Use rich markdown.
- "translation": The exact English parallel translation of the explanation in markdown format. If ${language} is English, this should just be identical to the explanation or a friendly message saying 'Explanation was requested in English!'.
- "key_vocabulary": An array of 3 to 5 key subject-specific vocabulary or terms used in the explanation. Each item must contain:
    - "word": The word in ${language}
    - "english": The English equivalent
    - "definition": A short, friendly definition in English suitable for a school learner.
- "did_you_know": A highly engaging, educational, or fun trivia fact about ${subject} or South African history/nature/society related to this topic.`;

      // Call Gemini using the recommended modern SDK
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: {
                type: Type.STRING,
                description: "The complete step-by-step tutoring explanation in the requested language, using Markdown formatted with bolding and spacing."
              },
              translation: {
                type: Type.STRING,
                description: "The parallel English translation of the explanation in Markdown. Return empty or friendly text if requested language is English."
              },
              key_vocabulary: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING, description: "The term/word in the selected explanation language." },
                    english: { type: Type.STRING, description: "The English equivalent term." },
                    definition: { type: Type.STRING, description: "A short, simple definition in English." }
                  },
                  required: ["word", "english", "definition"]
                },
                description: "A list of 3-5 key academic terms used in the explanation, mapped to English."
              },
              did_you_know: {
                type: Type.STRING,
                description: "A fun educational South African trivia fact related to this subject or concept."
              }
            },
            required: ["explanation", "translation", "key_vocabulary", "did_you_know"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No response received from Gemini.");
      }

      const result = JSON.parse(text);
      res.json(result);
    } catch (error: any) {
      console.error("Error calling Gemini API:", error);
      res.status(500).json({ error: error.message || "An error occurred during tutor generation." });
    }
  });

  // Vite development server / production routing setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server successfully running on http://localhost:${PORT}`);
  });
}

startServer();
