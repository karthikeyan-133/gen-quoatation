// src/api/quotationApi.ts
import api from "./api";

/* ---------------------------------------
   PAGE 1
---------------------------------------- */
export const getNextQuotationNumber = async () =>
  (await api.get("/quotations/next-number")).data;

/* CREATE */
export const createQuotation = async (data: any) =>
  (await api.post("/quotations", data)).data;

/* PROPOSAL FOR */
export const updateProposalFor = async (id: string, proposalFor: string) =>
  (await api.put(`/quotations/${id}/proposal-for`, { proposalFor })).data;

/* CUSTOMER */
export const updateCustomer = async (id: string, customer: any) =>
  (await api.put(`/quotations/${id}/customer`, { customer })).data;

/* PRODUCT / SERVICES */
export const updateProductServices = async (id: string, productServices: any) =>
  (await api.put(`/quotations/${id}/product-services`, { productServices }))
    .data;

/* ---------------------------------------
   FIXED FINANCIAL ROUTE
---------------------------------------- */
export const updateFinancialInvestment = async (id: string, investment: any) =>
  (
    await api.put(`/quotations/${id}/financial`, {
      financialInvestment: investment,
    })
  ).data;

/* TERMS */
export const updateTerms = async (id: string, terms: any) =>
  (await api.put(`/quotations/${id}/terms`, terms)).data;

/* BANK DETAILS */
export const updateBankDetails = async (id: string, bank: any) =>
  (await api.put(`/quotations/${id}/bank-details`, bank)).data;

/* EXECUTIVE */
export const assignExecutive = async (id: string, executives: any[]) =>
  (await api.put(`/quotations/${id}/executive`, { executives })).data;

/* ---------------------------------------
   PDF TEMPLATE
---------------------------------------- */
export const assignPDFTemplate = async (id: string, template: any) => {
  const t = template.pdfTemplate ? template.pdfTemplate : template;

  const fileUrl = t.fileUrl.startsWith("http")
    ? t.fileUrl
    : `http://localhost:5000${t.fileUrl}`;

  const payload = {
    pdfTemplate: {
      name: t.name,
      fileName: t.fileName || fileUrl.split("/").pop(),
      fileUrl,
    },
  };

  return (await api.put(`/quotations/${id}/pdf-template`, payload)).data;
};

/* ---------------------------------------
   READ
---------------------------------------- */
export const getQuotationById = async (id: string) =>
  (await api.get(`/quotations/${id}`)).data;

export const getQuotations = async () => (await api.get("/quotations")).data;

/* DELETE */
export const deleteQuotation = async (id: string) =>
  (await api.delete(`/quotations/${id}`)).data;

/* LATEST DESCRIPTION BY CATEGORY */
export const getLatestDescriptionByCategory = async (category: string) =>
  (await api.get(`/quotations/category/${category}/description`)).data;

/* ---------------------------------------
   UPLOAD GENERATED PDF
---------------------------------------- */
export const uploadGeneratedPdf = async (id: string, pdfFile: File) => {
  const form = new FormData();
  form.append("pdf", pdfFile);

  return (
    await api.post(`/quotations/${id}/generated-pdf`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  ).data;
};
