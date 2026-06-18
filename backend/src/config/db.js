const { Pool } = require("pg");
require("dotenv").config();

if (!process.env.DB_PASSWORD) {
  console.error("❌ DB_PASSWORD missing in .env");
  process.exit(1);
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: String(process.env.DB_PASSWORD),
  database: process.env.DB_NAME,
});

module.exports = pool;
