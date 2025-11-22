import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GrFormNextLink } from "react-icons/gr";
import api from "../api/api";

export default function Quotation() {
  const navigate = useNavigate();

  // Load from localStorage if available, else use defaults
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
  const [quotationNumber, setQuotationNumber] = useState("Loading...");

  // Fetch next quotation number if not stored
  useEffect(() => {
    const storedNumber = localStorage.getItem("quotationNumber");
    if (storedNumber) {
      setQuotationNumber(storedNumber);
    } else {
      const loadNumber = async () => {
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
      loadNumber();
    }
  }, []);

  // Update localStorage whenever inputs change
  useEffect(() => {
    localStorage.setItem("quotationDate", quotationDate);
  }, [quotationDate]);

  useEffect(() => {
    localStorage.setItem("validUntil", validUntil);
  }, [validUntil]);

  useEffect(() => {
    localStorage.setItem("status", status);
  }, [status]);

  const handleContinue = () => {
    if (!validUntil) {
      alert("Please select a 'Valid Until' date");
      return;
    }
    navigate("/customer-details");
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      {/* Header */}
      <div className="bg-teal-600 text-white py-12 text-center">
        <p className="uppercase tracking-widest text-sm">Page One</p>
        <h1 className="text-3xl font-semibold mt-2">Create Quotation</h1>
        <p className="mt-2 opacity-80">Start your quotation</p>
      </div>

      {/* Body */}
      <div className="max-w-5xl mx-auto p-6 space-y-10">
        {/* Quotation Number Card */}
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700 text-center">
          <h2 className="text-2xl font-semibold text-slate-700">
            {quotationNumber}
          </h2>
          <p className="text-gray-500 mt-2">
            Generated on: {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* Basic Info Form */}
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
          <h3 className="text-xl font-semibold mb-6 text-slate-700">
            Basic Information
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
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
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-3"
              >
                <option>Draft</option>
                <option>Sent to Client</option>
                <option>Approved</option>
                <option>Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <div className="flex justify-end">
          <button
            onClick={handleContinue}
            className="flex items-center gap-2 px-10 py-3 bg-teal-600 text-white rounded-lg font-semibold shadow hover:bg-teal-800 transition"
          >
            <span>Continue</span>
            <GrFormNextLink className="text-2xl" />
          </button>
        </div>
      </div>
    </div>
  );
}
