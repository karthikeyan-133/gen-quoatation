// src/api/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api/v1",
  withCredentials: false, // set true if using cookies/sessions
});

export default api;
