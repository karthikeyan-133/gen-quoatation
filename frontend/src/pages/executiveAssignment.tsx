import { useState, useEffect } from "react";
import { FileText } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { GrFormPreviousLink } from "react-icons/gr";

import {
  assignExecutive,
  assignPDFTemplate,
  getQuotationById,
  updateTerms,
} from "../api/quotationApi";

import api from "../api/api";
import FinalQuotationSummary from "../components/quotationSummary";

/* ---------------------------------------
   TYPES
----------------------------------------*/

interface Executive {
  _id?: string;
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  department?: string;
}

interface TemplateFile {
  _id: string;
  name: string;
  fileUrl: string;
}

interface Quotation {
  _id: string;
  quotationNumber: string;
  status: string;
  createdAt: string;
  validUntil: string;
  customer: any;
  bankDetails: any;
  terms: {
    notes?: string;
    payment?: string;
    warranty?: string;
    additionalInfo?: string;
  };
  productServices: any[];
  executives: Executive[];
  financialSummary: any;
}

interface LocationState {
  quotationId: string;
  [key: string]: any;
}

/* ---------------------------------------
   COMPONENT
----------------------------------------*/

const ExecutiveAssignment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state || {}) as LocationState;

  const quotationId =
    state.quotationId || localStorage.getItem("quotationId") || "";

  if (!quotationId) {
    return (
      <div className="p-10 text-center text-red-600 font-semibold">
        Missing quotation reference. Please complete previous steps.
      </div>
    );
  }

  /* STATES */
  const [executives, setExecutives] = useState<Executive[]>([]);
  const [selectedExecutiveIndex, setSelectedExecutiveIndex] = useState<
    number | null
  >(state.selectedExecutiveIndex ?? null);

  const [templates, setTemplates] = useState<TemplateFile[]>([]);
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState<
    number | null
  >(state.selectedTemplateIndex ?? null);

  const [quotation, setQuotation] = useState<Quotation | null>(null);

  /* TERMS STATE */
  const [notes, setNotes] = useState<string>(state.notes ?? "");
  const [payment, setPayment] = useState<string>(
    state.payment ?? "Net 30 Days"
  );
  const [warranty, setWarranty] = useState<string>(state.warranty ?? "1 Year");
  const [additionalInfo, setAdditionalInfo] = useState<string>(
    state.additionalInfo ?? ""
  );

  const sanitizeFinancialSummary = (summary: any) => ({
    items: summary?.items ?? 0,
    subtotal: summary?.subtotal ?? 0,
    tax: summary?.tax ?? 0,
    total: summary?.total ?? 0,
  });

  /* FETCH EXECUTIVES */
  useEffect(() => {
    api
      .get("/executives")
      .then((res) => setExecutives(res.data.data ?? []))
      .catch(() => console.log("No executives found"));
  }, []);

  /* FETCH QUOTATION */
  useEffect(() => {
    getQuotationById(quotationId)
      .then((res) => {
        setQuotation(res.data);
        setNotes(res.data.terms?.notes ?? "");
        setPayment(res.data.terms?.payment ?? "Net 30 Days");
        setWarranty(res.data.terms?.warranty ?? "1 Year");
        setAdditionalInfo(res.data.terms?.additionalInfo ?? "");
      })
      .catch((err) => console.error("Error loading quotation:", err));
  }, [quotationId]);

  /* FETCH PDF TEMPLATES */
  useEffect(() => {
    api
      .get("/templates")
      .then((res) => setTemplates(res.data.data ?? []))
      .catch(() => console.log("No templates found"));
  }, []);

  /* SAVE EXECUTIVE */
  const handleSaveExecutive = async () => {
    if (selectedExecutiveIndex === null) {
      alert("Please select an executive!");
      return false;
    }
    try {
      await assignExecutive(quotationId, [executives[selectedExecutiveIndex]]);
      const updated = await getQuotationById(quotationId);
      setQuotation(updated.data);
      return true;
    } catch (err) {
      console.error(err);
      alert("Failed to save executive");
      return false;
    }
  };

const handleSaveTemplate = async () => {
  if (selectedTemplateIndex === null) {
    alert("Please select a PDF template!");
    return false;
  }
  try {
    const template = templates[selectedTemplateIndex];

    await assignPDFTemplate(quotationId, template);

    const updated = await getQuotationById(quotationId);
    setQuotation(updated.data);

    return true;
  } catch (err) {
    console.error("TEMPLATE SAVE ERROR:", err);
    alert("Failed to save template");
    return false;
  }
};


  /* SAVE TERMS */
  const handleSaveTerms = async () => {
    await updateTerms(quotationId, {
      notes,
      payment,
      warranty,
      additionalInfo,
    });
  };

  /* EDIT PDF */
  const handleEditPDF = async () => {
    if (selectedExecutiveIndex === null || selectedTemplateIndex === null) {
      alert("Please select both executive and template before continuing!");
      return;
    }

    const okExec = await handleSaveExecutive();
    const okTemplate = await handleSaveTemplate();
    await handleSaveTerms();

    if (!okExec || !okTemplate) return;

    navigate("/pdf-editor", {
      state: {
        quotationId,
        quotation,
        executive: executives[selectedExecutiveIndex],
        template: templates[selectedTemplateIndex],
        fileUrl: templates[selectedTemplateIndex].fileUrl,
        notes,
        payment,
        warranty,
        additionalInfo,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* HEADER */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <p className="uppercase tracking-widest text-sm">Page Five</p>
        <h1 className="text-3xl font-semibold">Our Executives</h1>
        <p className="mt-2 opacity-80">
          Select responsible executive and finalize quotation
        </p>
      </div>

      <div className="w-full max-w-7xl mx-auto p-6 space-y-10 flex-1">
        {/* EXECUTIVES LIST */}
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
          <h2 className="text-xl font-semibold mb-6 text-slate-700">
            Select Executive
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {executives.length > 0 ? (
              executives.map((exec, idx) => (
                <div
                  key={exec._id || idx}
                  onClick={() => setSelectedExecutiveIndex(idx)}
                  className={`cursor-pointer border rounded-lg p-4 shadow-sm transition hover:scale-105 ${
                    selectedExecutiveIndex === idx
                      ? "border-teal-600 bg-teal-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <h3 className="font-semibold text-lg">{exec.name}</h3>
                  <p className="text-gray-500">{exec.designation || "-"}</p>
                  <p className="text-sm text-gray-700">{exec.email || "-"}</p>
                  <p className="text-sm text-gray-700">{exec.phone || "-"}</p>
                  <p className="text-sm text-gray-700">
                    {exec.department || "-"}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-red-500">No executives found</p>
            )}
          </div>
        </div>

        {/* TERMS SECTION */}
        <div className="bg-white shadow-lg rounded-lg p-10 border-l-4 border-teal-700">
          <h2 className="text-xl font-semibold text-slate-700 mb-8">
            Terms & Additional Information
          </h2>

          <div className="mb-6">
            <label className="block font-medium text-gray-700 mb-2">
              Special Terms & Conditions
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-4 h-40 resize-none"
              placeholder="Enter special terms or conditions"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Payment Terms
              </label>
              <select
                value={payment}
                onChange={(e) => setPayment(e.target.value)}
                className="w-full border rounded-md p-3"
              >
                <option>Net 30 Days</option>
                <option>Net 15 Days</option>
                <option>Net 45 Days</option>
                <option>Advance Payment</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Warranty Period
              </label>
              <select
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="w-full border rounded-md p-3"
              >
                <option>1 Year</option>
                <option>6 Months</option>
                <option>2 Years</option>
                <option>No Warranty</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <label className="block font-medium text-gray-700 mb-2">
              Additional Information
            </label>
            <textarea
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-4 h-32 resize-none"
              placeholder="Any extra information for client"
            />
          </div>
        </div>

        {/* SUMMARY */}
        {quotation && (
          <FinalQuotationSummary
            quotationNumber={quotation.quotationNumber}
            date={quotation.createdAt.slice(0, 10)}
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
            terms={{ notes, payment, warranty, additionalInfo }}
            bankDetails={quotation.bankDetails}
          />
        )}

        {/* TEMPLATES */}
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
          <h2 className="text-xl font-semibold mb-6 text-slate-700">
            Select PDF Template
          </h2>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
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

        {/* FOOTER BUTTONS */}
        <div className="flex flex-col sm:flex-row justify-start gap-4 mt-6">
          <button
            onClick={() =>
              navigate("/financial-investment", {
                state: {
                  ...state,
                  quotationId,
                  notes,
                  payment,
                  warranty,
                  additionalInfo,
                },
              })
            }
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800"
          >
            <GrFormPreviousLink className="text-xl" /> Previous
          </button>

          <button
            onClick={handleEditPDF}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800"
          >
            <FileText size={18} /> Edit PDF Layout
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveAssignment;
