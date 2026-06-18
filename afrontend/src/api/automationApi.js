import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const generateAutomationApi = async ({ request, logs }) => {
  const response = await axios.post(`${API_BASE_URL}/automation/generate`, {
    request,
    logs,
  });

  return response.data;
};

export const getAutomationHistoryApi = async () => {
  const response = await axios.get(`${API_BASE_URL}/automation/history`);
  return response.data;
};

export const deleteAutomationHistoryItemApi = async (id) => {
  const response = await axios.delete(
    `${API_BASE_URL}/automation/history/${id}`,
  );
  return response.data;
};

export const clearAutomationHistoryApi = async () => {
  const response = await axios.delete(`${API_BASE_URL}/automation/history`);
  return response.data;
};

export const updateAutomationYamlApi = async (id, yaml) => {
  const response = await axios.put(
    `${API_BASE_URL}/automation/history/${id}/yaml`,
    {
      yaml,
    },
  );
  return response.data;
};

export const validateAutomationYamlApi = async (yaml) => {
  const response = await axios.post(
    `${API_BASE_URL}/automation/validate-yaml`,
    {
      yaml,
    },
  );
  return response.data;
};

export const deployAutomationApi = async (id) => {
  const response = await axios.post(
    `${API_BASE_URL}/automation/history/${id}/deploy`,
  );
  return response.data;
};
