// src/pages/TermsAdditionalInfo.tsx

import { useEffect, useState } from "react";
import { GrFormNextLink, GrFormPreviousLink } from "react-icons/gr";
import { useNavigate } from "react-router-dom";

import { updateTerms, getQuotationById } from "../api/quotationApi";
import { useQuotationDraft } from "../context/quotationContext";

const TermsAdditionalInfo = () => {
  const navigate = useNavigate();
  const { draft, setDraft } = useQuotationDraft();
  const quotationId = draft.quotationId;

  const [notes, setNotes] = useState(draft.terms?.notes || "");
  const [payment, setPayment] = useState(draft.terms?.payment || "Net 30 Days");
  const [warranty, setWarranty] = useState(draft.terms?.warranty || "1 Year");
  const [additionalInfo, setAdditionalInfo] = useState(
    draft.terms?.additionalInfo || ""
  );

  // Load saved backend data
  useEffect(() => {
    if (!quotationId) return;

    (async () => {
      const res = await getQuotationById(quotationId);
      const q = res.data;

      setNotes(q?.terms?.notes || "");
      setPayment(q?.terms?.payment || "Net 30 Days");
      setWarranty(q?.terms?.warranty || "1 Year");
      setAdditionalInfo(q?.terms?.additionalInfo || "");

      // Save into context
      setDraft((prev) => ({
        ...prev,
        terms: {
          notes: q?.terms?.notes || "",
          payment: q?.terms?.payment || "Net 30 Days",
          warranty: q?.terms?.warranty || "1 Year",
          additionalInfo: q?.terms?.additionalInfo || "",
        },
      }));
    })();
  }, [quotationId]);

  // Save to backend + context
  const saveTerms = async () => {
    if (!quotationId) return;

    await updateTerms(quotationId, {
      notes,
      payment,
      warranty,
      additionalInfo,
    });

    setDraft((prev) => ({
      ...prev,
      terms: { notes, payment, warranty, additionalInfo },
    }));
  };

  const handleNext = async () => {
    await saveTerms();
    navigate("/bank-details");
  };

  const handlePrevious = async () => {
    await saveTerms();
    navigate("/financial-investment");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <p className="uppercase tracking-widest text-sm">Page Four</p>
        <h1 className="text-3xl font-semibold mt-2">
          Terms & Additional Information
        </h1>
        <p className="mt-2 opacity-80">
          Provide final terms and conditions for this quotation
        </p>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-10">
        <div className="bg-white shadow-lg rounded-lg p-10 border-l-4 border-teal-700">
          <h2 className="text-xl font-semibold text-slate-700 mb-8">
            Terms & Additional Information
          </h2>

          {/* NOTES */}
          <div className="mb-10">
            <label className="block font-medium text-gray-700 mb-2">
              Special Terms & Conditions
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter special terms or conditions"
              className="w-full border border-gray-300 rounded-md p-4 h-40 resize-none"
            />
          </div>

          {/* Payment + Warranty */}
          <div className="grid md:grid-cols-2 gap-10">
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

          {/* Additional Info */}
          <div className="mt-10">
            <label className="block font-medium text-gray-700 mb-2">
              Additional Information
            </label>
            <textarea
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Any extra information for client"
              className="w-full border border-gray-300 rounded-md p-4 h-32 resize-none"
            />
          </div>
        </div>

        {/* NAV BUTTONS */}
        <div className="flex justify-between mt-10">
          <button
            onClick={handlePrevious}
            className="flex items-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800"
          >
            <GrFormPreviousLink className="text-xl" />
            Previous
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Next
            <GrFormNextLink className="text-xl" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsAdditionalInfo;
