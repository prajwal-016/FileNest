import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    // If the request was made but no response was received (e.g. backend server is down)
    if (error.request && !error.response) {
      window.dispatchEvent(new CustomEvent("api-network-error"));
    }
    return Promise.reject(error);
  }
);

export default API;
