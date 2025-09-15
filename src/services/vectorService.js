import { QdrantClient } from "@qdrant/js-client-rest";
import { getEmbeddings } from "./embeddingService.js";

const qdrant = new QdrantClient({
  url: process.env.QDRANT_URL || "http://localhost:6333",
});

const COLLECTION = "news_articles";

// Ensure collection exists
export async function initCollection() {
  await qdrant.recreateCollection(COLLECTION, {
    vectors: { size: 768, distance: "Cosine" }, // 768 dims for jina embeddings
  });
}

// Insert article
export async function insertArticle(id, text) {
  const embedding = await getEmbeddings(text);
  await qdrant.upsert(COLLECTION, {
    points: [{ id, vector: embedding, payload: { text } }],
  });
}

// Search
export async function searchArticles(query, k = 3) {
  const queryVec = await getEmbeddings(query);
  const res = await qdrant.search(COLLECTION, {
    vector: queryVec,
    limit: k,
  });
  return res.map((r) => r.payload.text);
}
