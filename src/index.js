import express from "express";
import cors from "cors";
import { QdrantClient } from "@qdrant/js-client-rest";

const app = express();
app.use(cors());
app.use(express.json());

const client = new QdrantClient({ url: "http://localhost:6333" });

// Temporary fake embedding (replace with Jina later)
function fakeEmbedding(text) {
  const vec = [0, 0, 0, 0];
  for (let i = 0; i < text.length; i++) {
    vec[i % 4] += text.charCodeAt(i) % 10;
  }
  return vec.map((v) => v / text.length);
}

// --- Chat endpoint ---
app.post("/ask", async (req, res) => {
  try {
    const { query } = req.body;

    // Search in Qdrant
    const results = await client.search("news", {
      vector: fakeEmbedding(query),
      limit: 2,
    });

    // For now, just return top passage (later → call Gemini API)
    const topMatch = results[0]?.payload.content || "No answer found.";
    res.json({ answer: topMatch, results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(5000, () => {
  console.log("🚀 Backend running at http://localhost:5000");
});
