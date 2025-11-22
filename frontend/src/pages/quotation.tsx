import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GrFormNextLink } from "react-icons/gr";
import axios from "axios";

export default function Quotation() {
  const navigate = useNavigate();

  const [quotationDate, setQuotationDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [validUntil, setValidUntil] = useState("");
  const [status, setStatus] = useState("Draft");
  const [quotationNumber, setQuotationNumber] = useState("");

  useEffect(() => {
    const fetchNextNumber = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/quotations/next-number"
        );
        setQuotationNumber(res.data.quotationNumber);
      } catch (err) {
        console.error("Failed to fetch quotation number:", err);
      }
    };
    fetchNextNumber();
  }, []);

  const handleContinue = () => {
    if (!validUntil) return alert("Please select a 'Valid Until' date");

    navigate("/customer-details", {
      state: {
        quotationNumber,
        quotationDate,
        validUntil,
        status,
      },
    });
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="bg-teal-600 text-white py-12 text-center">
        <p className="uppercase tracking-widest text-sm">Page One</p>
        <h1 className="text-3xl font-semibold mt-2">Create Quotation</h1>
        <p className="mt-2 opacity-80">Start your quotation</p>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-10">
        {quotationNumber && (
          <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700 text-center">
            <h2 className="text-2xl font-semibold text-slate-700">
              {quotationNumber}
            </h2>
            <p className="text-gray-500 mt-2">
              Generated on: {new Date().toLocaleDateString()}
            </p>
          </div>
        )}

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
