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
} from "../controller/quotationController.js";

const router = express.Router();

/* PAGE 1 */
router.get("/next-number", getNextQuotationNumber);

/* CREATE */
router.post("/", createQuotation);

/* READ */
router.get("/", getAllQuotations);
router.get("/:id", getQuotationById);

/* PAGE 2 — CUSTOMER */
router.put("/:id/customer", updateCustomer);

/* PAGE 3 — PRODUCTS */
router.put("/:id/product-services", updateProductServices);

/* PAGE 4 — FINANCIAL */
router.put("/:id/financial", updateFinancialInvestment);

/* PAGE 5 — EXECUTIVE + PDF TEMPLATE */
router.put("/:id/executive", assignExecutive);
router.put("/:id/pdf-template", assignPDFTemplate);

/* FULL UPDATE (PAGE 6) */
router.put("/:id", updateQuotation);

/* DELETE */
router.delete("/:id", deleteQuotation);

export default router;
