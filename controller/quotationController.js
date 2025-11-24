// controller/quotationController.js
import Quotation from "../models/quotation.js";

/* -------------------------------------------
   PAGE 1: GET NEXT QUOTATION NUMBER
--------------------------------------------*/
export const getNextQuotationNumber = async (req, res) => {
  try {
    const now = new Date();
    const month = now.toLocaleString('default', { month: 'short' }).toUpperCase();
    const year = now.getFullYear();
    
    // Find the last quotation created this month/year
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const lastQuotation = await Quotation
      .find({
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      })
      .sort({ createdAt: -1 })
      .limit(1);
    
    let nextSequence = 649; // Start from 649 instead of 1
    
    if (lastQuotation.length > 0) {
      const lastNumber = lastQuotation[0].quotationNumber;
      const parts = lastNumber.split('-');
      if (parts.length === 3 && parts[0] === month && parts[1] === year.toString()) {
        nextSequence = parseInt(parts[2]) + 1;
      }
    }
    
    const formatted = `${month}-${year}-${String(nextSequence).padStart(4, "0")}`;
    res.json({ quotationNumber: formatted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* -------------------------------------------
   CREATE QUOTATION
--------------------------------------------*/
export const createQuotation = async (req, res) => {
  try {
    const data = {
      ...req.body,
      proposalFor: req.body.proposalFor?.trim() || "",
    };

    const quotation = await Quotation.create(data);

    res.status(201).json({ success: true, data: quotation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* -------------------------------------------
   READ ALL
--------------------------------------------*/
export const getAllQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find().sort({ createdAt: -1 });
    res.json({ success: true, data: quotations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* -------------------------------------------
   READ BY ID
--------------------------------------------*/
export const getQuotationById = async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation)
      return res
        .status(404)
        .json({ success: false, message: "Quotation not found" });

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(400).json({ success: false, message: "Invalid ID" });
  }
};

/* -------------------------------------------
   UPDATE CUSTOMER
--------------------------------------------*/
export const updateCustomer = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { customer: req.body.customer },
      { new: true, runValidators: true }
    );

    if (!quotation)
      return res
        .status(404)
        .json({ success: false, message: "Quotation not found" });

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* -------------------------------------------
   UPDATE PRODUCT/SERVICES
--------------------------------------------*/
export const updateProductServices = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { productServices: req.body.productServices || [] },
      { new: true, runValidators: true }
    );

    if (!quotation)
      return res
        .status(404)
        .json({ success: false, message: "Quotation not found" });

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* -------------------------------------------
   GET LATEST DESCRIPTION BY CATEGORY
--------------------------------------------*/
export const getLatestCategoryDescription = async (req, res) => {
  try {
    const { name } = req.params;

    const latest = await Quotation.findOne({
      "productServices.category": name,
    })
      .sort({ createdAt: -1 })
      .lean();

    if (!latest) return res.json({ found: false });

    const ps = latest.productServices.find((p) => p.category === name);

    res.json({
      found: true,
      description: ps?.description || "",
    });
  } catch (err) {
    res.status(500).json({ found: false, message: err.message });
  }
};

/* -------------------------------------------
   UPDATE FINANCIAL INVESTMENT (SAFEST VERSION)
--------------------------------------------*/
export const updateFinancialInvestment = async (req, res) => {
  try {
    const items = req.body.financialInvestment;

    if (!Array.isArray(items))
      return res.status(400).json({
        success: false,
        message: "financialInvestment must be an array",
      });

    // Validate items
    for (let i of items) {
      if (!i.item) return res.status(400).json({ message: "Item required" });
      if (isNaN(i.quantity) || i.quantity <= 0)
        return res.status(400).json({ message: "Invalid quantity" });
      if (isNaN(i.rate) || i.rate < 0)
        return res.status(400).json({ message: "Invalid rate" });
      if (isNaN(i.tax)) i.tax = 0;
    }

    const quotation = await Quotation.findById(req.params.id);
    if (!quotation)
      return res.status(404).json({ message: "Quotation not found" });

    quotation.financialInvestment = items;
    await quotation.save(); // auto recalculation happens here

    res.json({
      success: true,
      message: "Financial Investment updated",
      data: quotation,
    });
  } catch (err) {
    console.error("FINANCIAL UPDATE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------
   UPDATE TERMS
--------------------------------------------*/
export const updateTerms = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { terms: req.body },
      { new: true }
    );

    if (!quotation)
      return res.status(404).json({ message: "Quotation not found" });

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------
   UPDATE BANK DETAILS
--------------------------------------------*/
export const updateBankDetails = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { bankDetails: req.body },
      { new: true }
    );

    if (!quotation)
      return res.status(404).json({ message: "Quotation not found" });

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------
   EXECUTIVE ASSIGN
--------------------------------------------*/
export const assignExecutive = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { executives: req.body.executives || [] },
      { new: true }
    );

    if (!quotation)
      return res.status(404).json({ message: "Quotation not found" });

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------
   ASSIGN PDF TEMPLATE
--------------------------------------------*/
export const assignPDFTemplate = async (req, res) => {
  try {
    const t = req.body.pdfTemplate;

    if (!t || !t.fileUrl)
      return res.status(400).json({ message: "fileUrl missing" });

    const fullUrl = t.fileUrl.startsWith("http")
      ? t.fileUrl
      : `http://localhost:5000${t.fileUrl}`;

    const payload = {
      name: t.name,
      fileName: t.fileName || fullUrl.split("/").pop(),
      fileUrl: fullUrl,
    };

    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { pdfTemplate: payload },
      { new: true }
    );

    if (!quotation)
      return res.status(404).json({ message: "Quotation not found" });

    res.json({ success: true, data: quotation });
  } catch (err) {
    console.error("PDF TEMPLATE ERROR:", err);
    res.status(500).json({ message: "Failed to update PDF template" });
  }
};

/* -------------------------------------------
   UPDATE PROPOSAL FOR
--------------------------------------------*/
export const updateProposalFor = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { proposalFor: req.body.proposalFor?.trim() || "" },
      { new: true }
    );

    if (!quotation)
      return res.status(404).json({ message: "Quotation not found" });

    res.json({
      success: true,
      message: "Proposal For updated",
      data: quotation,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------
   FULL UPDATE
--------------------------------------------*/
export const updateQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true }
    );

    if (!quotation)
      return res.status(404).json({ message: "Quotation not found" });

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* -------------------------------------------
   DELETE
--------------------------------------------*/
export const deleteQuotation = async (req, res) => {
  try {
    const deleted = await Quotation.findByIdAndDelete(req.params.id);

    if (!deleted)
      return res.status(404).json({ message: "Quotation not found" });

    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ message: "Invalid ID" });
  }
};

/* -------------------------------------------
   SAVE GENERATED PDF
--------------------------------------------*/
export const saveGeneratedPdf = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "PDF file missing" });

    const quotation = await Quotation.findById(req.params.id);
    if (!quotation)
      return res.status(404).json({ message: "Quotation not found" });

    quotation.generatedPdf = {
      quotationNumber: quotation.quotationNumber,
      fileName: req.file.filename,
      fileUrl: `/uploads/generated/${req.file.filename}`,
    };

    await quotation.save();

    res.json({
      success: true,
      message: "Generated PDF saved",
      finalPdf: quotation.generatedPdf,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
