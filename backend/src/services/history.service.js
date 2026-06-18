const { v4: uuidv4 } = require("uuid");
const pool = require("../config/db");

async function saveAnalysis({ question, logs, result }) {
  const id = uuidv4();

  const query = `
    INSERT INTO analysis_history (id, question, logs, result)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;

  const values = [id, question, logs, result];

  const { rows } = await pool.query(query, values);
  return rows[0];
}

async function getHistory() {
  const { rows } = await pool.query(`
    SELECT 
      id,
      question,
      logs,
      result,
      created_at AS "createdAt"
    FROM analysis_history
    ORDER BY created_at DESC
  `);

  return rows;
}

async function deleteHistoryById(id) {
  await pool.query(`DELETE FROM analysis_history WHERE id = $1`, [id]);
  return getHistory();
}

async function clearHistory() {
  await pool.query(`DELETE FROM analysis_history`);
  return [];
}

module.exports = {
  saveAnalysis,
  getHistory,
  deleteHistoryById,
  clearHistory,
};
