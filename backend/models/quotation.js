import mongoose from "mongoose";

/* FINANCIAL LINE ITEM */
const itemSchema = new mongoose.Schema({
  item: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  rate: { type: Number, required: true, min: 0 },
  tax: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
});

/* PRODUCT / SERVICES */
const productServiceSchema = new mongoose.Schema({
  category: { type: String, required: true },
  description: String,
  timeline: String,
  delivery: { type: String, default: "Standard Delivery" },
});

/* EXECUTIVE */
const executiveSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: String,
  email: { type: String, lowercase: true },
  phone: String,
  department: String,
});

/* BANK DETAILS */
const bankDetailsSchema = new mongoose.Schema({
  bankName: { type: String, default: "RAK Bank" },
  accountNumber: { type: String, default: "0192060557001" },
  ibanNumber: { type: String, default: "AE800400 000192060 557001" },
});

/* TEMPLATE FILE */
const pdfTemplateSchema = new mongoose.Schema({
  name: String,
  fileName: String,
  fileUrl: String,
});

/* MAIN QUOTATION SCHEMA */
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

    productServices: { type: [productServiceSchema], default: [] },
    executives: { type: [executiveSchema], default: [] },

    pdfTemplate: { type: pdfTemplateSchema, default: null },

    pdfTemplate: { type: pdfTemplateSchema, default: null },

    generatedPdf: {
      quotationNumber: String,
      fileName: String,
      fileUrl: String,
    },

    financialInvestment: { type: [itemSchema], default: [] },

    financialSummary: {
      items: Number,
      subtotal: Number,
      tax: Number,
      total: Number,
    },

    terms: {
      payment: { type: String, default: "Net 30" },
      warranty: { type: String, default: "1 year" },
      notes: String,
      additionalInfo: String,
    },

    bankDetails: { type: bankDetailsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

/* AUTO CALCULATE SUMMARY */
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
