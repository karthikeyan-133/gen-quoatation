// src/api/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3016/api/v1",
  withCredentials: false, // set true if using cookies/sessions
});

export default api;