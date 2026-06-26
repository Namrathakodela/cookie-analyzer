import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json"
  }
});

export async function analyzeUrl(url) {
  const response = await api.post("/api/analyze", { url });
  return response.data;
}

export async function getHistory() {
  const response = await api.get("/api/history");
  return response.data;
}

export async function getCookieByName(name) {
  const response = await api.get(`/api/cookie/${encodeURIComponent(name)}`);
  return response.data;
}

export async function downloadReport(payload) {
  const response = await api.post("/api/report", payload, {
    responseType: "blob"
  });

  return response.data;
}

export default api;
