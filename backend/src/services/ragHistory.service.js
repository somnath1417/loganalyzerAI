const { v4: uuidv4 } = require("uuid");
const pool = require("../config/db");

async function saveRagHistory({ question, answer, retrievedChunks }) {
  const id = uuidv4();

  const { rows } = await pool.query(
    `
    INSERT INTO rag_history 
    (id, question, answer, retrieved_chunks)
    VALUES ($1, $2, $3, $4)
    RETURNING 
      id,
      question,
      answer,
      retrieved_chunks AS "retrievedChunks",
      created_at AS "createdAt"
    `,
    [id, question, answer, JSON.stringify(retrievedChunks)],
  );

  return rows[0];
}

async function getRagHistory() {
  const { rows } = await pool.query(
    `
    SELECT
      id,
      question,
      answer,
      retrieved_chunks AS "retrievedChunks",
      created_at AS "createdAt"
    FROM rag_history
    ORDER BY created_at DESC
    `,
  );

  return rows;
}

async function deleteRagHistoryById(id) {
  await pool.query(`DELETE FROM rag_history WHERE id = $1`, [id]);
  return getRagHistory();
}

async function clearRagHistory() {
  await pool.query(`DELETE FROM rag_history`);
  return [];
}

module.exports = {
  saveRagHistory,
  getRagHistory,
  deleteRagHistoryById,
  clearRagHistory,
};
