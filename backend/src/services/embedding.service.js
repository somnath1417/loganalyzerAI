const axios = require("axios");

async function createEmbedding(text) {
  const response = await axios.post(
    `${process.env.EMBEDDING_SERVER_URL}/embed`,
    { text },
  );

  return response.data.embedding;
}

function chunkText(text, chunkSize = 1200, overlap = 200) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = start + chunkSize;
    const chunk = text.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    start += chunkSize - overlap;
  }

  return chunks;
}

module.exports = {
  createEmbedding,
  chunkText,
};
