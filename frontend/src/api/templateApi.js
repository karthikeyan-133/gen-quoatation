import axios from "axios";

const API_URL = "http://localhost:5000/api/templates";

// Upload a template (FormData)
export const uploadTemplate = async (formData) => {
  return await axios.post(API_URL, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// Get all templates
export const getTemplates = async () => {
  return await axios.get(API_URL);
};

// Get one template by id
export const getTemplateById = async (id) => {
  return await axios.get(`${API_URL}/${id}`);
};

// Delete template by id
export const deleteTemplate = async (id) => {
  return await axios.delete(`${API_URL}/${id}`);
};

// Save layout for a template
export const saveTemplateLayout = async (id, layout) => {
  return await axios.put(`${API_URL}/${id}/layout`, { layout });
};
