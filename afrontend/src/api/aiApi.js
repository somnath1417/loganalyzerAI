import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const analyzeLogsApi = async ({ question, logs }) => {
  const response = await axios.post(`${API_BASE_URL}/ai/analyze-logs`, {
    question,
    logs,
  });

  return response.data;
};

export const getAnalysisHistoryApi = async () => {
  const response = await axios.get(`${API_BASE_URL}/ai/history`);
  return response.data;
};

export const deleteHistoryItemApi = async (id) => {
  const response = await axios.delete(`${API_BASE_URL}/ai/history/${id}`);
  return response.data;
};

export const clearHistoryApi = async () => {
  const response = await axios.delete(`${API_BASE_URL}/ai/history`);
  return response.data;
};

export const askRagApi = async ({ question }) => {
  const response = await axios.post(`${API_BASE_URL}/ai/ask-rag`, {
    question,
  });
  return response.data;
};

export const getRagHistoryApi = async () => {
  const response = await axios.get(`${API_BASE_URL}/ai/rag-history`);
  return response.data;
};

export const deleteRagHistoryItemApi = async (id) => {
  const response = await axios.delete(`${API_BASE_URL}/ai/rag-history/${id}`);
  return response.data;
};

export const clearRagHistoryApi = async () => {
  const response = await axios.delete(`${API_BASE_URL}/ai/rag-history`);
  return response.data;
};
