import { QdrantClient } from "@qdrant/js-client-rest";
import dotenv from "dotenv";

dotenv.config();

const client = new QdrantClient({ url: "http://localhost:6333" });

// Example dataset – later you can replace with scraped RSS/HTML
const newsArticles = [
  {
    id: 1,
    title: "India launches new space mission",
    content:
      "ISRO successfully launched a new satellite to study climate change and monitor earth’s atmosphere.",
  },
  {
    id: 2,
    title: "Stock markets hit record high",
    content:
      "Sensex and Nifty touched lifetime highs today driven by banking and IT stocks.",
  },
  {
    id: 3,
    title: "Major breakthrough in AI research",
    content:
      "Researchers announced a new model that significantly improves natural language understanding.",
  },
  {
    id: 4,
    title: "Floods disrupt life in Kerala",
    content:
      "Heavy rainfall has caused severe flooding in several districts of Kerala. Relief work is underway.",
  },
  {
    id: 5,
    title: "Electric vehicles gain momentum",
    content:
      "Sales of electric vehicles in India doubled compared to last year, showing a strong demand trend.",
  },
];

// Temporary simple embedding (replace with Jina later)
function fakeEmbedding(text) {
  const vec = [0, 0, 0, 0];
  for (let i = 0; i < text.length; i++) {
    vec[i % 4] += text.charCodeAt(i) % 10;
  }
  return vec.map((v) => v / text.length);
}

async function main() {
  // Create or reset collection
  await client.recreateCollection("news", {
    vectors: {
      size: 4, // must match fakeEmbedding output dimension
      distance: "Cosine",
    },
  });

  console.log("✅ Collection created: news");

  // Insert news into Qdrant
  await client.upsert("news", {
    points: newsArticles.map((article) => ({
      id: article.id,
      vector: fakeEmbedding(article.content),
      payload: {
        title: article.title,
        content: article.content,
      },
    })),
  });

  console.log("✅ Inserted news articles into Qdrant");
}

main().catch(console.error);
