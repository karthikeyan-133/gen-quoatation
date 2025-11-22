import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api/v1", // backend prefix
  withCredentials: false, // adjust if needed
});

export default api;
