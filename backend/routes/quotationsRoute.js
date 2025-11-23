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
} from "../controller/quotationController.js";
import generatedPdf from "../middleware/generatedPdf.js";

const router = express.Router();

// PAGE 1
router.get("/next-number", getNextQuotationNumber);

// CREATE
router.post("/", createQuotation);

// READ ALL
router.get("/", getAllQuotations);

// READ ONE
router.get("/:id", getQuotationById);

// PAGE 2
router.put("/:id/customer", updateCustomer);

// PAGE 3
router.put("/:id/product-services", updateProductServices);
router.get("/category/:name/description", getLatestCategoryDescription);


// PAGE 4
router.put("/financial/:id", updateFinancialInvestment);

// PAGE 4B
router.put("/:id/terms", updateTerms);

// PAGE 4C
router.put("/:id/bank-details", updateBankDetails);

// PAGE 5
router.put("/:id/executive", assignExecutive);
router.put("/:id/pdf-template", assignPDFTemplate);

router.post("/:id/generated-pdf", generatedPdf.single("pdf"), saveGeneratedPdf);

// DELETE
router.delete("/:id", deleteQuotation);

// FULL UPDATE (must be last)
router.put("/:id", updateQuotation);

export default router;
