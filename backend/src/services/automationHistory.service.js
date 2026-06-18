const { v4: uuidv4 } = require("uuid");
const pool = require("../config/db");

async function saveAutomation({ title, request, logs, yaml }) {
  const id = uuidv4();

  const { rows } = await pool.query(
    `
    INSERT INTO automation_history
    (
      id,
      title,
      request,
      logs,
      yaml
    )
    VALUES
    ($1,$2,$3,$4,$5)
    RETURNING *
    `,
    [id, title, request, logs, yaml],
  );

  return rows[0];
}

async function updateAutomationYaml(id, yaml) {
  const { rows } = await pool.query(
    `
    UPDATE automation_history
    SET yaml = $1
    WHERE id = $2
    RETURNING
      id,
      title,
      request,
      logs,
      yaml,
      status,
      created_at AS "createdAt"
    `,
    [yaml, id],
  );

  return rows[0];
}

async function getAutomations() {
  const { rows } = await pool.query(`
    SELECT
      id,
      title,
      request,
      logs,
      yaml,
      status,
      created_at AS "createdAt"
    FROM automation_history
    ORDER BY created_at DESC
  `);

  return rows;
}

async function deleteAutomationById(id) {
  await pool.query(`DELETE FROM automation_history WHERE id = $1`, [id]);
  return getAutomations();
}

async function clearAutomations() {
  await pool.query(`DELETE FROM automation_history`);
  return [];
}

async function updateAutomationStatus({ id, status, deployError = null }) {
  const { rows } = await pool.query(
    `
    UPDATE automation_history
    SET 
      status = $1::text,
      deployed_at = CASE 
        WHEN $1::text = 'DEPLOYED' THEN CURRENT_TIMESTAMP 
        ELSE deployed_at 
      END,
      deploy_error = $2
    WHERE id = $3
    RETURNING
      id,
      title,
      request,
      logs,
      yaml,
      status,
      deploy_error AS "deployError",
      deployed_at AS "deployedAt",
      created_at AS "createdAt"
    `,
    [status, deployError, id],
  );

  return rows[0];
}

module.exports = {
  saveAutomation,
  getAutomations,
  deleteAutomationById,
  clearAutomations,
  updateAutomationYaml,
  updateAutomationStatus,
};
