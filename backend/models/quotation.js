import mongoose from "mongoose";

/* -------------------------------
   FINANCIAL LINE ITEM
--------------------------------*/
const itemSchema = new mongoose.Schema({
  item: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1 },
  rate: { type: Number, required: true, min: 0 },
  tax: { type: Number, default: 0, min: 0 },
  total: { type: Number, default: 0 },
});

/* -------------------------------
   PRODUCT / SERVICES
--------------------------------*/
const productServiceSchema = new mongoose.Schema({
  category: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  timeline: { type: String, trim: true },
  delivery: { type: String, default: "Standard Delivery" },
});

/* -------------------------------
   EXECUTIVE DETAILS
--------------------------------*/
const executiveSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  designation: { type: String, trim: true },
  email: { type: String, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  department: { type: String, trim: true },
});

/* -------------------------------
   BANK DETAILS
--------------------------------*/
const bankDetailsSchema = new mongoose.Schema({
  bankName: { type: String, default: "RAK Bank" },
  accountNumber: { type: String, default: "0192060557001" },
  ibanNumber: { type: String, default: "AE800400 000192060 557001" },
});

/* -------------------------------
   PDF TEMPLATE FILE
--------------------------------*/
const pdfTemplateSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  fileName: { type: String, trim: true },
  fileUrl: { type: String, trim: true },
});

/* -------------------------------
   MAIN QUOTATION SCHEMA
--------------------------------*/
const quotationSchema = new mongoose.Schema(
  {
    quotationNumber: { type: String, required: true, unique: true, trim: true },

    quotationDate: { type: Date, required: true, default: Date.now },
    validUntil: { type: Date, required: true },

    status: {
      type: String,
      enum: ["Draft", "Sent to Client", "Approved", "Rejected"],
      default: "Draft",
    },

    /* PROPOSAL FOR */
    proposalFor: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    /* CUSTOMER INFO */
    customer: {
      name: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      phone: { type: String, trim: true },
      email: { type: String, lowercase: true, trim: true },
      contactPerson: {
        name: { type: String, trim: true },
        designation: { type: String, trim: true },
        primary: { type: Boolean, default: true },
      },
    },

    /* SECTIONS */
    productServices: { type: [productServiceSchema], default: [] },
    executives: { type: [executiveSchema], default: [] },

    /* PDF TEMPLATE SELECTED */
    pdfTemplate: { type: pdfTemplateSchema, default: null },

    /* GENERATED PDF OUTPUT */
    generatedPdf: {
      quotationNumber: String,
      fileName: String,
      fileUrl: String,
    },

    /* FINANCIAL ITEMS */
    financialInvestment: { type: [itemSchema], default: [] },

    financialSummary: {
      items: Number,
      subtotal: Number,
      tax: Number,
      total: Number,
    },

    /* TERMS & CONDITIONS */
    terms: {
      payment: { type: String, default: "Net 30" },
      warranty: { type: String, default: "1 year" },
      notes: String,
      additionalInfo: String,
    },

    /* BANK DETAILS */
    bankDetails: { type: bankDetailsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

/* -------------------------------
   AUTO CALCULATE SUMMARY
--------------------------------*/
quotationSchema.methods.recalculateFinancialSummary = function () {
  let subtotal = 0;
  let tax = 0;

  this.financialInvestment.forEach((item) => {
    const itemSubtotal = item.quantity * item.rate;
    const itemTax = item.tax || 0;

    item.total = itemSubtotal + itemTax;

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

quotationSchema.pre("save", function (next) {
  this.recalculateFinancialSummary();
  next();
});

export default mongoose.model("Quotation", quotationSchema);
