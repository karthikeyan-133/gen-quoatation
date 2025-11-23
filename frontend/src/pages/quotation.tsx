import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GrFormNextLink } from "react-icons/gr";
import api from "../api/api";

export default function Quotation() {
  const navigate = useNavigate();

  // Load from localStorage
  const [quotationDate, setQuotationDate] = useState(
    localStorage.getItem("quotationDate") ||
      new Date().toISOString().slice(0, 10)
  );

  const [validUntil, setValidUntil] = useState(
    localStorage.getItem("validUntil") || ""
  );

  const [status, setStatus] = useState(
    localStorage.getItem("status") || "Draft"
  );

  const [proposalFor, setProposalFor] = useState(
    localStorage.getItem("proposalFor") || ""
  );

  const [quotationNumber, setQuotationNumber] = useState("Loading...");

  /* ----------------------------------------
     FETCH QUOTATION NUMBER
  -------------------------------------------*/
  useEffect(() => {
    const stored = localStorage.getItem("quotationNumber");

    if (stored) {
      setQuotationNumber(stored);
      return;
    }

    const load = async () => {
      try {
        const res = await api.get("/quotations/next-number");
        const number = res?.data?.quotationNumber || "N/A";

        setQuotationNumber(number);
        localStorage.setItem("quotationNumber", number);
      } catch (err) {
        console.error("Failed to fetch quotation number:", err);
        setQuotationNumber("Error loading");
      }
    };

    load();
  }, []);

  /* ----------------------------------------
     STORE VALUES IN LOCAL STORAGE
  -------------------------------------------*/
  useEffect(() => {
    localStorage.setItem("quotationDate", quotationDate);
  }, [quotationDate]);

  useEffect(() => {
    localStorage.setItem("validUntil", validUntil);
  }, [validUntil]);

  useEffect(() => {
    localStorage.setItem("status", status);
  }, [status]);

  useEffect(() => {
    localStorage.setItem("proposalFor", proposalFor);
  }, [proposalFor]);

  /* ----------------------------------------
     CONTINUE HANDLER
  -------------------------------------------*/
  const handleContinue = () => {
    if (!validUntil) {
      alert("Please select a 'Valid Until' date");
      return;
    }

    if (!proposalFor.trim()) {
      alert("Please enter what this quotation is for (Proposal For)");
      return;
    }

    navigate("/customer-details");
  };

  /* ----------------------------------------
     UI
  -------------------------------------------*/
  return (
    <div className="bg-gray-100 min-h-screen">
      {/* HEADER */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <p className="uppercase tracking-widest text-sm">Page One</p>
        <h1 className="text-3xl font-semibold mt-1">Create Quotation</h1>
        <p className="mt-1 opacity-90">Start your quotation</p>
      </div>

      {/* BODY */}
      <div className="max-w-5xl mx-auto p-6 space-y-10">
        {/* QUOTATION NUMBER CARD */}
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700 text-center">
          <h2 className="text-2xl font-semibold text-slate-700">
            {quotationNumber}
          </h2>
          <p className="text-gray-500 mt-2">
            Generated on: {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* BASIC FORM */}
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
          <h3 className="text-xl font-semibold mb-6 text-slate-700">
            Basic Information
          </h3>

          <div className="grid md:grid-cols-2 gap-8">
            {/* QUOTATION DATE */}
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Quotation Date
              </label>
              <input
                type="date"
                value={quotationDate}
                onChange={(e) => setQuotationDate(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-3"
              />
            </div>

            {/* VALID UNTIL */}
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Valid Until
              </label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-3"
              />
            </div>

            {/* STATUS */}
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-3"
              >
                <option value="Draft">Draft</option>
                <option value="Sent to Client">Sent to Client</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* PROPOSAL FOR */}
            <div className="md:col-span-2">
              <label className="block font-medium text-gray-700 mb-2">
                Proposal For
              </label>

              <textarea
                value={proposalFor}
                onChange={(e) => setProposalFor(e.target.value)}
                placeholder="Describe what this quotation is for. Example: Website development for ABC Company, CRM setup, Server installation, etc."
                className="w-full border border-gray-300 rounded-md p-3 h-28 resize-none"
                maxLength={500}
              />

              <p className="text-gray-400 text-sm mt-1 text-right">
                {proposalFor.length}/500
              </p>
            </div>
          </div>
        </div>

        {/* CONTINUE BUTTON */}
        <div className="flex justify-end">
          <button
            onClick={handleContinue}
            className="flex items-center gap-2 px-10 py-3 bg-teal-600 text-white rounded-lg font-semibold shadow hover:bg-teal-700 transition"
          >
            Continue
            <GrFormNextLink className="text-2xl" />
          </button>
        </div>
      </div>
    </div>
  );
}
