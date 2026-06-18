const { v4: uuidv4 } = require("uuid");
const pool = require("../config/db");

function chunkText(text, chunkSize = 1200, overlap = 200) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const chunk = text.slice(start, start + chunkSize).trim();

    if (chunk) chunks.push(chunk);

    start += chunkSize - overlap;
  }

  return chunks;
}

async function saveLogChunks({ historyId, logs }) {
  const chunks = chunkText(logs);

  for (let i = 0; i < chunks.length; i++) {
    await pool.query(
      `
      INSERT INTO log_chunks
      (id, history_id, content, metadata, search_vector)
      VALUES
      ($1, $2, $3, $4, to_tsvector('english', $3))
      `,
      [
        uuidv4(),
        historyId,
        chunks[i],
        {
          source: "uploaded_logs",
          chunkIndex: i,
        },
      ]
    );
  }

  return chunks.length;
}

async function searchRelevantChunks(question, limit = 5) {
  const fullTextResult = await pool.query(
    `
    SELECT
      id,
      content,
      metadata,
      created_at AS "createdAt",
      ts_rank(search_vector, plainto_tsquery('english', $1)) AS rank
    FROM log_chunks
    WHERE search_vector @@ plainto_tsquery('english', $1)
    ORDER BY rank DESC
    LIMIT $2
    `,
    [question, limit]
  );

  if (fullTextResult.rows.length > 0) {
    return fullTextResult.rows;
  }

  const keywordResult = await pool.query(
    `
    SELECT
      id,
      content,
      metadata,
      created_at AS "createdAt",
      0 AS rank
    FROM log_chunks
    WHERE content ILIKE ANY($1)
    ORDER BY created_at DESC
    LIMIT $2
    `,
    [
      question
        .split(" ")
        .filter((word) => word.length > 3)
        .map((word) => `%${word}%`),
      limit,
    ]
  );

  if (keywordResult.rows.length > 0) {
    return keywordResult.rows;
  }

  const latestResult = await pool.query(
    `
    SELECT
      id,
      content,
      metadata,
      created_at AS "createdAt",
      0 AS rank
    FROM log_chunks
    ORDER BY created_at DESC
    LIMIT $1
    `,
    [limit]
  );

  return latestResult.rows;
}

module.exports = {
  saveLogChunks,
  searchRelevantChunks,
};

// const { v4: uuidv4 } = require("uuid");
// const pool = require("../config/db");
// const { createEmbedding, chunkText } = require("./embedding.service");

// function vectorToSql(vector) {
//   return `[${vector.join(",")}]`;
// }

// async function saveLogChunks({ historyId, logs }) {
//   const chunks = chunkText(logs);

//   for (let i = 0; i < chunks.length; i++) {
//     const content = chunks[i];
//     const embedding = await createEmbedding(content);

//     await pool.query(
//       `
//   INSERT INTO log_chunks (id, history_id, content, embedding, metadata)
//   VALUES ($1, $2, $3, $4::vector, $5)
//   `,
//       [
//         uuidv4(),
//         historyId,
//         content,
//         vectorToSql(embedding),
//         {
//           source: "uploaded_logs",
//           chunkIndex: i,
//         },
//       ],
//     );
//   }

//   return chunks.length;
// }

// async function searchRelevantChunks(question, limit = 5) {
//   const questionEmbedding = await createEmbedding(question);

//   const embeddingSql = vectorToSql(questionEmbedding);

//   const { rows } = await pool.query(
//     `
//     SELECT 
//       id,
//       content,
//       metadata,
//       created_at AS "createdAt",
//       embedding <-> $1::vector AS distance
//     FROM log_chunks
//     ORDER BY embedding <-> $1::vector
//     LIMIT $2
//     `,
//     [embeddingSql, limit],
//   );

//   return rows;
// }

// module.exports = {
//   saveLogChunks,
//   searchRelevantChunks,
// };
