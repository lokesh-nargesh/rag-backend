import { QdrantClient } from "@qdrant/js-client-rest";

const client = new QdrantClient({ url: "http://localhost:6333" });

function fakeEmbedding(text) {
  const vec = [0, 0, 0, 0];
  for (let i = 0; i < text.length; i++) {
    vec[i % 4] += text.charCodeAt(i) % 10;
  }
  return vec.map((v) => v / text.length);
}

async function main() {
  const query = "Tell me about space mission";
  const results = await client.search("news", {
    vector: fakeEmbedding(query),
    limit: 2,
  });

  console.log("🔎 Query:", query);
  results.forEach((r, i) => {
    console.log(`${i + 1}. ${r.payload.title} → ${r.payload.content}`);
  });
}

main().catch(console.error);
