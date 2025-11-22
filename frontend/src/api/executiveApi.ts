import api from "./api";

export interface ExecutivePayload {
  name: string;
  designation: string;
  department: string;
  phone: string;
  email: string;
}

export const getExecutives = async () => {
  return (await api.get("/executives")).data.data; // fixed
};

export const getExecutiveById = async (id: string) => {
  return (await api.get(`/executives/${id}`)).data.data;
};

export const createExecutive = async (data: ExecutivePayload) => {
  return (await api.post("/executives", data)).data.data;
};

export const updateExecutive = async (id: string, data: ExecutivePayload) => {
  return (await api.put(`/executives/${id}`, data)).data.data;
};

export const deleteExecutive = async (id: string) => {
  return (await api.delete(`/executives/${id}`)).data;
};
