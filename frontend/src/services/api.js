import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
};

export const resumeAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append("resume", file);
    return api.post("/resume/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  analyze: (data) => api.post("/resume/analyze", data),
  getHistory: () => api.get("/resume/history"),
  getReport: (id) => api.get(`/resume/report/${id}`),
  downloadReport: (id) =>
    api.get(`/resume/report/${id}/download`, { responseType: "blob" }),
};

export default api;
