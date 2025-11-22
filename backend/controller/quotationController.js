import Quotation from "../models/quotation.js";

/* PAGE 1 */
export const getNextQuotationNumber = async (req, res) => {
  try {
    const count = await Quotation.countDocuments();
    const nextNumber = `QT-${String(count + 1).padStart(5, "0")}`;

    res.json({ quotationNumber: nextNumber });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* CREATE */
export const createQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.create(req.body);
    res.status(201).json({ success: true, data: quotation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* READ */
export const getAllQuotations = async (req, res) => {
  const quotations = await Quotation.find();
  res.json({ success: true, data: quotations });
};

export const getQuotationById = async (req, res) => {
  const quotation = await Quotation.findById(req.params.id);
  res.json({ success: true, data: quotation });
};

/* PAGE 2 */
export const updateCustomer = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { customer: req.body.customer },
      { new: true }
    );

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* PAGE 3 */
export const updateProductServices = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { productServices: req.body.productServices },
      { new: true }
    );

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* PAGE 4 */
export const updateFinancialInvestment = async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id);

    quotation.financialInvestment = req.body.financialInvestment;
    quotation.financialSummary = req.body.financialSummary;

    await quotation.save();

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* PAGE 5 */
export const assignExecutive = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { executives: req.body.executives },
      { new: true }
    );

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const assignPDFTemplate = async (req, res) => {
  try {
    const quotation = await Quotation.findByIdAndUpdate(
      req.params.id,
      { pdfTemplate: req.body.pdfTemplate },
      { new: true }
    );

    res.json({ success: true, data: quotation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/* FULL UPDATE */
export const updateQuotation = async (req, res) => {
  const quotation = await Quotation.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json({ success: true, data: quotation });
};

/* DELETE */
export const deleteQuotation = async (req, res) => {
  await Quotation.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};
