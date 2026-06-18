const axios = require("axios");

const haApi = axios.create({
  baseURL: process.env.HA_BASE_URL,
  headers: {
    Authorization: `Bearer ${process.env.HA_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  },
});

async function checkHomeAssistantConnection() {
  const response = await haApi.get("/api/");
  return response.data;
}

module.exports = {
  checkHomeAssistantConnection,
};
