// src/pages/ExecutiveAssignment.jsx
import React, { useState, useEffect } from "react";
import { FileText } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { GrFormPreviousLink } from "react-icons/gr";
import api from "../api/api";
import { FinalQuotationSummary } from "../components"; // keep as is

const ExecutiveAssignment = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state || !state.quotationId) {
    return (
      <div className="p-10 text-center text-red-600 font-semibold">
        Missing quotation reference. Please complete previous steps.
      </div>
    );
  }

  const quotationId = state.quotationId;

  const [executives, setExecutives] = useState([]);
  const [selectedExecutiveIndex, setSelectedExecutiveIndex] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState(null);
  const [quotation, setQuotation] = useState(null);

  const sanitizeFinancialSummary = (summary) => ({
    items: summary?.items ?? 0,
    subtotal: summary?.subtotal ?? 0,
    tax: summary?.tax ?? 0,
    total: summary?.total ?? 0,
  });

  useEffect(() => {
    api
      .get("/executives")
      .then((res) => setExecutives(res.data.data || []))
      .catch(() => console.log("No executives found"));
  }, []);

  useEffect(() => {
    api
      .get(`/quotations/${quotationId}`)
      .then((res) => setQuotation(res.data.data))
      .catch((err) => console.error("Error loading quotation:", err));
  }, [quotationId]);

  useEffect(() => {
    api
      .get("/templates") // ensure a /api/templates route if you have it, else adapt
      .then((res) => setTemplates(res.data.data || []))
      .catch(() => console.log("No templates found"));
  }, []);

  const handleSaveExecutive = async () => {
    if (selectedExecutiveIndex === null)
      return alert("Please select an executive!");
    try {
      await api.put(`/quotations/${quotationId}/executive`, {
        executives: [executives[selectedExecutiveIndex]],
      });
      console.log("Executive saved");
    } catch (err) {
      console.error(err);
      alert("Failed to save executive");
    }
  };

  const handleSaveTemplate = async () => {
    if (selectedTemplateIndex === null)
      return alert("Please select a PDF template!");
    try {
      await api.put(`/quotations/${quotationId}/pdf-template`, {
        pdfTemplate: templates[selectedTemplateIndex],
      });
      console.log("PDF template saved");
    } catch (err) {
      console.error(err);
      alert("Failed to save template");
    }
  };

  const handleEditPDF = async () => {
    if (selectedExecutiveIndex === null) return alert("Select Executive!");
    if (selectedTemplateIndex === null) return alert("Select Template!");

    // Save selections first
    await handleSaveExecutive();
    await handleSaveTemplate();

    navigate("/pdf-editor", {
      state: {
        quotationId,
        quotation,
        executive: executives[selectedExecutiveIndex],
        template: templates[selectedTemplateIndex],
        fileUrl: templates[selectedTemplateIndex].fileUrl,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <p className="uppercase tracking-widest text-sm">Page Five</p>
        <h1 className="text-3xl font-semibold">Our Executives</h1>
        <p className="mt-2 opacity-80">
          Select responsible executive and finalize quotation
        </p>
      </div>

      <div className="w-full max-w-7xl mx-auto p-6 space-y-10 flex-1">
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
          <h2 className="text-xl font-semibold mb-6 text-slate-700">
            Select Executive
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {executives.length > 0 ? (
              executives.map((exec, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedExecutiveIndex(idx)}
                  className={`cursor-pointer border rounded-lg p-4 shadow-sm transition hover:scale-105 ${
                    selectedExecutiveIndex === idx
                      ? "border-teal-600 bg-teal-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <h3 className="font-semibold text-lg">{exec.name}</h3>
                  <p className="text-gray-500">{exec.designation || "-"}</p>
                  <p className="text-sm text-gray-700">{exec.email || ""}</p>
                  <p className="text-sm text-gray-700">{exec.phone || ""}</p>
                  <p className="text-sm text-gray-700">
                    {exec.department || ""}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-red-500">No executives found</p>
            )}
          </div>
        </div>

        {quotation && (
          <FinalQuotationSummary
            quotationNumber={quotation.quotationNumber}
            date={quotation.createdAt?.slice(0, 10)}
            validUntil={quotation.validUntil}
            status={quotation.status}
            customer={quotation.customer}
            productServices={quotation.productServices}
            executives={
              selectedExecutiveIndex !== null
                ? [executives[selectedExecutiveIndex]]
                : quotation.executives
            }
            financialSummary={sanitizeFinancialSummary(
              quotation.financialSummary
            )}
            terms={quotation.terms}
          />
        )}

        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
          <h2 className="text-xl font-semibold mb-6 text-slate-700">
            Select PDF Template
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {templates.length > 0 ? (
              templates.map((template, idx) => (
                <div
                  key={template._id}
                  onClick={() => setSelectedTemplateIndex(idx)}
                  className={`cursor-pointer border rounded-2xl shadow-lg transition hover:shadow-xl hover:scale-105 ${
                    selectedTemplateIndex === idx
                      ? "border-teal-600 bg-teal-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <div
                    className="w-full h-40 flex items-center justify-center bg-gray-100"
                    onClick={() => window.open(template.fileUrl, "_blank")}
                  >
                    <FileText className="h-12 w-12 text-gray-400" />
                  </div>
                  <div className="p-4 text-center">
                    <h3 className="font-semibold text-lg">{template.name}</h3>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-red-500">No templates found</p>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-start gap-4 mt-6">
          <button
            onClick={() => navigate("/financial-investment", { state })}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800 transition"
          >
            <GrFormPreviousLink className="text-xl" /> Previous
          </button>

          <button
            onClick={handleEditPDF}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800 transition"
          >
            <FileText size={18} /> Edit PDF Layout
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveAssignment;
