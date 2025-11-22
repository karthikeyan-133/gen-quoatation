// models/quotation.js
import mongoose from "mongoose";

/* ----------------------------------------------------
   FINANCIAL LINE ITEM
---------------------------------------------------- */
const itemSchema = new mongoose.Schema({
  item: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  rate: { type: Number, required: true, min: 0 },
  tax: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
});

/* ----------------------------------------------------
   PRODUCT / SERVICE
---------------------------------------------------- */
const productServiceSchema = new mongoose.Schema({
  category: { type: String, required: true },
  description: { type: String },
  timeline: { type: String },
  delivery: { type: String, default: "Standard Delivery" },
});

/* ----------------------------------------------------
   EXECUTIVE
---------------------------------------------------- */
const executiveSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: String,
  email: { type: String, lowercase: true },
  phone: String,
  department: String,
});

/* ----------------------------------------------------
   PDF TEMPLATE
---------------------------------------------------- */
const pdfTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
});

/* ----------------------------------------------------
   MAIN QUOTATION
---------------------------------------------------- */
const quotationSchema = new mongoose.Schema(
  {
    quotationNumber: { type: String, required: true, unique: true },
    quotationDate: { type: Date, required: true, default: Date.now },
    validUntil: { type: Date, required: true },

    status: {
      type: String,
      enum: ["Draft", "Sent to Client", "Approved", "Rejected"],
      default: "Draft",
    },

    currentQuotationNumber: { type: Number, default: 0 },

    /* CUSTOMER INFO */
    customer: {
      name: { type: String, required: true },
      address: { type: String, required: true },
      phone: String,
      email: { type: String, lowercase: true },
      contactPerson: {
        name: String,
        designation: String,
        primary: { type: Boolean, default: true },
      },
    },

    /* QUOTATION SECTIONS */
    productServices: { type: [productServiceSchema], default: [] },
    executives: { type: [executiveSchema], default: [] },
    pdfTemplate: { type: pdfTemplateSchema, default: null },
    financialInvestment: { type: [itemSchema], default: [] },

    /* SUMMARY */
    financialSummary: {
      items: Number,
      subtotal: Number,
      tax: Number,
      total: Number,
    },

    terms: {
      payment: { type: String, default: "Net 30" },
      warranty: { type: String, default: "1 year" },
      notes: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

/* ----------------------------------------------------
   CALCULATE SUMMARY
---------------------------------------------------- */
quotationSchema.methods.recalculateFinancialSummary = function () {
  let subtotal = 0;
  let tax = 0;

  this.financialInvestment.forEach((item) => {
    const itemSubtotal =
      (Number(item.quantity) || 0) * (Number(item.rate) || 0);
    const itemTax = Number(item.tax) || 0;

    item.total = Number(itemSubtotal + itemTax);

    subtotal += itemSubtotal;
    tax += itemTax;
  });

  this.financialSummary = {
    items: this.financialInvestment.length,
    subtotal,
    tax,
    total: subtotal + tax,
  };
};

/* ----------------------------------------------------
   AUTO-RECALCULATE BEFORE SAVE
---------------------------------------------------- */
quotationSchema.pre("save", function (next) {
  this.recalculateFinancialSummary();
  next();
});

export default mongoose.model("Quotation", quotationSchema);
