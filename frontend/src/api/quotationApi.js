import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

/* PAGE 1 */
export const getNextQuotationNumber = async () =>
  (await API.get("/quotations/next-number")).data;

/* PAGE 2 */
export const createQuotation = async (data) =>
  (await API.post("/quotations", data)).data;

export const updateCustomer = async (id, customer) =>
  (await API.put(`/quotations/${id}/customer`, { customer })).data;

/* PAGE 3 */
export const updateProductServices = async (id, productServices) =>
  (await API.put(`/quotations/${id}/product-services`, { productServices }))
    .data;

/* PAGE 4 */
export const updateFinancialInvestment = async (
  id,
  financialInvestment,
  financialSummary
) =>
  (
    await API.put(`/quotations/${id}/financial`, {
      financialInvestment,
      financialSummary,
    })
  ).data;

/* PAGE 5 */
export const assignExecutive = async (id, executives) =>
  (await API.put(`/quotations/${id}/executive`, { executives })).data;

export const assignPDFTemplate = async (id, pdfTemplate) =>
  (await API.put(`/quotations/${id}/pdf-template`, { pdfTemplate })).data;

/* FULL UPDATE */
export const updateQuotation = async (id, data) =>
  (await API.put(`/quotations/${id}`, data)).data;

/* GENERAL */
export const getQuotationById = async (id) =>
  (await API.get(`/quotations/${id}`)).data;

export const getQuotations = async () => (await API.get("/quotations")).data;

export const deleteQuotation = async (id) =>
  (await API.delete(`/quotations/${id}`)).data;

export default API;
