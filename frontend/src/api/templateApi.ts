// src/api/templateApi.ts
import api from "./api";

export const uploadTemplate = async (formData: FormData) => {
  const res = await api.post("/templates", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data; // { success, data }
};

export const getTemplates = async () => {
  const res = await api.get("/templates");
  return res.data; // { success, data }
};

export const getTemplateById = async (id: string) => {
  const res = await api.get(`/templates/${id}`);
  return res.data; // { success, data }
};

export const deleteTemplate = async (id: string) => {
  const res = await api.delete(`/templates/${id}`);
  return res.data; // { success: true }
};

export const saveTemplateLayout = async (id: string, layout: any) => {
  const res = await api.put(`/templates/${id}/layout`, { layout });
  return res.data;
};
