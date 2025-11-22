import React from "react";

interface Customer {
  name: string;
  phone?: string;
  email?: string;
}

interface ProductService {
  category: string;
  description: string;
  timeline: string;
  delivery: string;
}

interface Executive {
  name: string;
  designation?: string;
  email?: string;
  phone?: string;
  department?: string;
}

interface FinalQuotationSummaryProps {
  quotationNumber: string;
  date: string;
  validUntil: string;
  status: string;
  customer: Customer;
  productServices: ProductService[];
  executives?: Executive[];
  financialSummary?: {
    items?: number;
    subtotal?: number;
    tax?: number;
    total?: number;
  };
  terms?: {
    payment?: string;
    warranty?: string;
    notes?: string;
  };
}

const MiniCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white border rounded-xl shadow-lg p-4 cursor-default hover:shadow-xl transition">
    <h3 className="font-semibold text-lg mb-2 border-b pb-1">{title}</h3>
    <div className="text-sm text-gray-700 space-y-1">{children}</div>
  </div>
);

const FinalQuotationSummary: React.FC<FinalQuotationSummaryProps> = ({
  quotationNumber,
  date,
  validUntil,
  status,
  customer,
  productServices,
  executives,
  financialSummary,
}) => {
  const ps = productServices?.[0];
  const ex = executives?.[0];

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
        <MiniCard title="Quotation Info">
          <p>Number: {quotationNumber}</p>
          <p>Date: {date}</p>
          <p>Status: {status}</p>
          <p>Valid Until: {validUntil}</p>
        </MiniCard>

        <MiniCard title="Customer Details">
          <p>Name: {customer.name}</p>
          <p>Phone: {customer.phone || "-"}</p>
          <p>Email: {customer.email || "-"}</p>
        </MiniCard>

        <MiniCard title="Product Category">
          <p>Category: {ps?.category || "-"}</p>
          <p>Description: {ps?.description || "-"}</p>
          <p>Timeline: {ps?.timeline || "-"}</p>
          <p>Delivery: {ps?.delivery || "-"}</p>
        </MiniCard>

        <MiniCard title="Financial Summary">
          <p>Items: {items}</p>
          <p>Subtotal: ₹{subtotal.toFixed(2)}</p>
          <p>Tax: ₹{tax.toFixed(2)}</p>
          <p>Total: ₹{total.toFixed(2)}</p>
        </MiniCard>

        <MiniCard title="Executive">
          <p>Name: {ex?.name || "Not Assigned"}</p>
          <p>Position: {ex?.designation || "-"}</p>
          <p>Email: {ex?.email || "-"}</p>
          <p>Phone: {ex?.phone || "-"}</p>
          <p>Department: {ex?.department || "-"}</p>
        </MiniCard>
      </div>
    </div>
  );
};

export default FinalQuotationSummary;
