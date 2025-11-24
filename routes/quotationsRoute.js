// routes/quotationsRoute.js
import express from "express";
import {
  getNextQuotationNumber,
  createQuotation,
  getAllQuotations,
  getQuotationById,
  updateQuotation,
  deleteQuotation,
  updateCustomer,
  updateProductServices,
  updateFinancialInvestment,
  assignExecutive,
  assignPDFTemplate,
  updateTerms,
  updateBankDetails,
  getLatestCategoryDescription,
  saveGeneratedPdf,
  updateProposalFor,
} from "../controller/quotationController.js";

import generatedPdf from "../middleware/generatedPdf.js";

const router = express.Router();

/* ---------------------------------------
   PAGE 1 — BASIC & CREATION
---------------------------------------- */
router.get("/next-number", getNextQuotationNumber);
router.post("/", createQuotation);

/* ---------------------------------------
   GET ALL / GET ONE
---------------------------------------- */
router.get("/", getAllQuotations);
router.get("/:id", getQuotationById);

/* ---------------------------------------
   PAGE 2 — CUSTOMER DETAILS
---------------------------------------- */
router.put("/:id/customer", updateCustomer);

/* ---------------------------------------
   PAGE 3 — PRODUCT & SERVICES
---------------------------------------- */
router.put("/:id/product-services", updateProductServices);
router.get("/category/:name/description", getLatestCategoryDescription);

/* ---------------------------------------
   PAGE 4 — FINANCIAL INVESTMENT
---------------------------------------- */
router.put("/:id/financial", updateFinancialInvestment);

/* ---------------------------------------
   PAGE 4B — TERMS & CONDITIONS
---------------------------------------- */
router.put("/:id/terms", updateTerms);

/* ---------------------------------------
   PAGE 4C — BANK DETAILS
---------------------------------------- */
router.put("/:id/bank-details", updateBankDetails);

/* ---------------------------------------
   PAGE 5 — EXECUTIVES & PDF TEMPLATE
---------------------------------------- */
router.put("/:id/executive", assignExecutive);
router.put("/:id/pdf-template", assignPDFTemplate);

/* ---------------------------------------
   PROPOSAL FOR — NEW FIELD
---------------------------------------- */
router.put("/:id/proposal-for", updateProposalFor);

/* ---------------------------------------
   GENERATED PDF UPLOAD
---------------------------------------- */
router.post("/:id/generated-pdf", generatedPdf.single("pdf"), saveGeneratedPdf);

/* ---------------------------------------
   DELETE QUOTATION
---------------------------------------- */
router.delete("/:id", deleteQuotation);

/* ---------------------------------------
   FULL UPDATE (KEEP ALWAYS LAST)
---------------------------------------- */
router.put("/:id", updateQuotation);

export default router;
