import axios from "axios";

const API_URL = "http://localhost:5000/api/executives";

// Get all executives
export const getExecutives = async () => {
  const res = await axios.get(API_URL);
  return res.data;
};

// Get executive by ID
export const getExecutiveById = async (id) => {
  const res = await axios.get(`${API_URL}/${id}`);
  return res.data;
};

// Create new executive
export const createExecutive = async (data) => {
  const res = await axios.post(API_URL, data);
  return res.data;
};

// Update executive
export const updateExecutive = async (id, data) => {
  const res = await axios.put(`${API_URL}/${id}`, data);
  return res.data;
};

// Delete executive
export const deleteExecutive = async (id) => {
  const res = await axios.delete(`${API_URL}/${id}`);
  return res.data;
};
