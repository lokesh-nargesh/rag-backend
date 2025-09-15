import axios from "axios";
import redisClient from "../config/redisClient.js";
import { searchArticles } from "./vectorService.js";

export async function handleChat(req, res) {
  const { sessionId, query } = req.body;

  try {
    // Search context from vector DB
    const contexts = await searchArticles(query);

    // Call Gemini API
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent",
      {
        contents: [
          {
            parts: [{ text: `Context: ${contexts.join("\n")}\n\nQuestion: ${query}` }],
          },
        ],
      },
      {
        headers: { "Content-Type": "application/json" },
        params: { key: process.env.GEMINI_API_KEY },
      }
    );

    const answer = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response.";

    // Save to Redis
    await redisClient.rPush(sessionId, JSON.stringify({ user: query, bot: answer }));

    res.json({ answer });
  } catch (err) {
    console.error("LLM error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch response" });
  }
}

export async function getSessionHistory(req, res) {
  const { sessionId } = req.params;
  const history = await redisClient.lRange(sessionId, 0, -1);
  res.json(history.map((h) => JSON.parse(h)));
}

export async function resetSession(req, res) {
  const { sessionId } = req.params;
  await redisClient.del(sessionId);
  res.json({ message: "Session cleared" });
}
