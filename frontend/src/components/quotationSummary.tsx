import React from "react";

/* -----------------------------------------------------
   TYPES
------------------------------------------------------*/

interface Customer {
  name: string;
  phone?: string;
  email?: string;
}

export interface ProductService {
  category: string;
  description: string;
  timeline: string;
  delivery: string;
}

export interface Executive {
  name?: string;
  designation?: string;
  email?: string;
  phone?: string;
  department?: string;
}

interface FinancialSummary {
  items?: number;
  subtotal?: number;
  tax?: number;
  total?: number;
}

interface Terms {
  payment?: string;
  warranty?: string;
  notes?: string;
  additionalInfo?: string;
}

interface BankDetails {
  bankName?: string;
  accountNumber?: string;
  ibanNumber?: string;
}

export interface FinalQuotationSummaryProps {
  quotationNumber: string;
  proposalFor: string;
  date: string;
  validUntil: string;
  status: string;

  customer: Customer;
  productServices: ProductService[];
  executives?: Executive[];
  financialSummary?: FinancialSummary;
  terms?: Terms;
  bankDetails?: BankDetails;
}

/* -----------------------------------------------------
   MINICARD
------------------------------------------------------*/

const MiniCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white border rounded-xl shadow-lg p-4 hover:shadow-xl transition">
    <h3 className="font-semibold text-lg mb-2 border-b pb-1">{title}</h3>
    <div className="text-sm text-gray-700 space-y-1">{children}</div>
  </div>
);

/* -----------------------------------------------------
   MAIN SUMMARY
------------------------------------------------------*/

const FinalQuotationSummary: React.FC<FinalQuotationSummaryProps> = ({
  quotationNumber,
  proposalFor,
  date,
  validUntil,
  status,
  customer,
  productServices,
  executives,
  financialSummary,
  terms,
  bankDetails,
}) => {
  const ps = productServices?.[0] || {};
  const ex = executives?.[0] || ({} as Executive);

  const items = financialSummary?.items ?? 0;
  const subtotal = financialSummary?.subtotal ?? 0;
  const tax = financialSummary?.tax ?? 0;
  const total = financialSummary?.total ?? 0;

  return (
    <div className="bg-white shadow-lg rounded-xl p-6 border-l-4 border-teal-700 w-full">
      <h1 className="text-2xl font-semibold text-slate-800 mb-6">
        Final Quotation Summary
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {/* ⭐ Proposal For inside Quotation Info */}
        <MiniCard title="Quotation Info">
          <p>
            <b>Number:</b> {quotationNumber}
          </p>
          <p>
            <b>Date:</b> {date}
          </p>
          <p>
            <b>Status:</b> {status}
          </p>
          <p>
            <b>Valid Until:</b> {validUntil}
          </p>
          <p>
            <b>Proposal For:</b> {proposalFor || "-"}
          </p>
        </MiniCard>

        {/* CUSTOMER */}
        <MiniCard title="Customer Details">
          <p>
            <b>Name:</b> {customer?.name}
          </p>
          <p>
            <b>Phone:</b> {customer?.phone || "-"}
          </p>
          <p>
            <b>Email:</b> {customer?.email || "-"}
          </p>
        </MiniCard>

        {/* PRODUCT */}
        <MiniCard title="Product / Service">
          <p>
            <b>Category:</b> {ps.category || "-"}
          </p>
          <p>
            <b>Description:</b> {ps.description || "-"}
          </p>
          <p>
            <b>Timeline:</b> {ps.timeline || "-"}
          </p>
          <p>
            <b>Delivery:</b> {ps.delivery || "-"}
          </p>
        </MiniCard>

        {/* FINANCIAL */}
        <MiniCard title="Financial Summary">
          <p>
            <b>Items:</b> {items}
          </p>
          <p>
            <b>Subtotal:</b> ₹{subtotal.toFixed(2)}
          </p>
          <p>
            <b>Tax:</b> ₹{tax.toFixed(2)}
          </p>
          <p className="font-bold text-teal-600">Total: ₹{total.toFixed(2)}</p>
        </MiniCard>

        {/* EXECUTIVE */}
        <MiniCard title="Executive">
          <p>
            <b>Name:</b> {ex?.name ?? "Not Assigned"}
          </p>
          <p>
            <b>Position:</b> {ex?.designation ?? "-"}
          </p>
          <p>
            <b>Email:</b> {ex?.email ?? "-"}
          </p>
          <p>
            <b>Phone:</b> {ex?.phone ?? "-"}
          </p>
          <p>
            <b>Department:</b> {ex?.department ?? "-"}
          </p>
        </MiniCard>

        {/* TERMS */}
        <MiniCard title="Terms & Conditions">
          <p>
            <b>Payment:</b> {terms?.payment || "-"}
          </p>
          <p>
            <b>Warranty:</b> {terms?.warranty || "-"}
          </p>
          <p>
            <b>Notes:</b> {terms?.notes || "-"}
          </p>
          <p>
            <b>Additional Info:</b> {terms?.additionalInfo || "-"}
          </p>
        </MiniCard>

        {/* BANK */}
        <MiniCard title="Bank Details">
          <p>
            <b>Bank Name:</b> {bankDetails?.bankName || "-"}
          </p>
          <p>
            <b>Account Number:</b> {bankDetails?.accountNumber || "-"}
          </p>
          <p>
            <b>IBAN:</b> {bankDetails?.ibanNumber || "-"}
          </p>
        </MiniCard>
      </div>
    </div>
  );
};

export default FinalQuotationSummary;
