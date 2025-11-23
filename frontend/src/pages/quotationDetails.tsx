// src/pages/QuotationDetails.tsx

import { useEffect, useState } from "react";
import { GrFormPreviousLink } from "react-icons/gr";
import { useNavigate } from "react-router-dom";
import { getQuotations } from "../api/quotationApi.ts";

/* ---------------------------------------
   Types
----------------------------------------*/

interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
}

interface ExecutiveInfo {
  name: string;
}

interface Quotation {
  _id: string;
  quotationNumber: string;
  customer?: CustomerInfo;
  proposalFor?: string; // ⭐ added to display proposal name
  executives?: ExecutiveInfo[];
  createdAt?: string;
  generatedPdf?: {
    fileName: string;
    fileUrl: string;
  };
}

/* ---------------------------------------
   Component
----------------------------------------*/

const QuotationDetails = () => {
  const navigate = useNavigate();

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [filtered, setFiltered] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [searchNumber, setSearchNumber] = useState("");
  const [searchCustomer, setSearchCustomer] = useState("");
  const [selectedExecutive, setSelectedExecutive] = useState("");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [executiveList, setExecutiveList] = useState<string[]>([]);

  /* ---------------------------------------
      Load Quotations
  ----------------------------------------*/
  const loadQuotations = async () => {
    try {
      setLoading(true);
      const res = await getQuotations();

      const list: Quotation[] = res.data;

      setQuotations(list);
      setFiltered(list);

      // Extract executives only once
      const execSet = new Set<string>();
      list.forEach((q) => q.executives?.forEach((ex) => execSet.add(ex.name)));

      setExecutiveList([...execSet]);
    } catch (error) {
      console.error("Failed to load quotations", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuotations();
  }, []);

  /* ---------------------------------------
      Filtering Logic
  ----------------------------------------*/
  useEffect(() => {
    let data = [...quotations];

    if (searchNumber.trim()) {
      data = data.filter((q) =>
        q.quotationNumber.toLowerCase().includes(searchNumber.toLowerCase())
      );
    }

    if (searchCustomer.trim()) {
      data = data.filter((q) =>
        q.customer?.name
          ?.toLowerCase()
          .includes(searchCustomer.toLowerCase().trim())
      );
    }

    if (selectedExecutive.trim()) {
      data = data.filter((q) =>
        q.executives?.some((ex) => ex.name === selectedExecutive)
      );
    }

    if (fromDate) {
      data = data.filter((q) =>
        q.createdAt ? new Date(q.createdAt) >= new Date(fromDate) : false
      );
    }

    if (toDate) {
      data = data.filter((q) =>
        q.createdAt ? new Date(q.createdAt) <= new Date(toDate) : false
      );
    }

    setFiltered(data);
  }, [
    searchNumber,
    searchCustomer,
    selectedExecutive,
    fromDate,
    toDate,
    quotations,
  ]);

  /* ---------------------------------------
        OPEN PDF
  ----------------------------------------*/
  const openPDF = (q: Quotation) => {
    if (!q.generatedPdf?.fileUrl) {
      alert("No generated PDF available!");
      return;
    }

    const pdfUrl = q.generatedPdf.fileUrl.startsWith("http")
      ? q.generatedPdf.fileUrl
      : `http://localhost:5000${q.generatedPdf.fileUrl}`;

    window.open(pdfUrl, "_blank");
  };

  /* ---------------------------------------
      UI
  ----------------------------------------*/

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* HEADER */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <h1 className="text-3xl font-semibold">View Quotations</h1>
        <p className="mt-2 opacity-80">
          Double-click a card or press the button to open the PDF
        </p>
      </div>

      <div className="max-w-7xl mx-auto p-6 flex-1 space-y-10">
        {/* FILTERS */}
        <div className="bg-white shadow-lg rounded-lg p-6 border-l-4 border-teal-700">
          <h2 className="text-lg font-semibold mb-4 text-slate-700">Filters</h2>

          <div className="grid md:grid-cols-5 gap-6">
            <div>
              <label className="block font-medium mb-2">Quotation Number</label>
              <input
                type="text"
                value={searchNumber}
                onChange={(e) => setSearchNumber(e.target.value)}
                className="w-full border rounded-md p-3"
                placeholder="Search by number..."
              />
            </div>

            <div>
              <label className="block font-medium mb-2">Customer Name</label>
              <input
                type="text"
                value={searchCustomer}
                onChange={(e) => setSearchCustomer(e.target.value)}
                className="w-full border rounded-md p-3"
                placeholder="Search customer..."
              />
            </div>

            <div>
              <label className="block font-medium mb-2">Executive</label>
              <select
                value={selectedExecutive}
                onChange={(e) => setSelectedExecutive(e.target.value)}
                className="w-full border rounded-md p-3"
              >
                <option value="">All Executives</option>
                {executiveList.map((name, idx) => (
                  <option key={idx} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-2">From Date</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full border rounded-md p-3"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">To Date</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full border rounded-md p-3"
              />
            </div>
          </div>
        </div>

        {/* QUOTATION LIST */}
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
          <h2 className="text-xl font-semibold mb-6 text-slate-700">
            Quotations List
          </h2>

          {loading ? (
            <p>Loading...</p>
          ) : filtered.length === 0 ? (
            <p>No quotations found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {filtered.map((q) => (
                <div
                  key={q._id}
                  onDoubleClick={() => openPDF(q)}
                  className="border cursor-pointer rounded-lg p-5 bg-gray-50 shadow-sm hover:shadow-lg transition flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-semibold text-lg">
                      Quotation #{q.quotationNumber}
                    </h3>

                    {/* CUSTOMER */}
                    <p className="text-gray-600 mt-1">
                      {q.customer?.name || "No Customer"}
                    </p>

                    {/* PROPOSAL FOR */}
                    {q.proposalFor && (
                      <p className="text-sm text-slate-600">
                        Proposal For: {q.proposalFor}
                      </p>
                    )}

                    {/* EMAIL */}
                    <p className="text-sm text-gray-700 mt-1">
                      {q.customer?.email}
                    </p>

                    {/* DATE */}
                    <p className="text-xs text-gray-500 mt-2">
                      Created:{" "}
                      {q.createdAt
                        ? new Date(q.createdAt).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>

                  {/* PDF Status + Button */}
                  <div className="mt-4">
                    {q.generatedPdf?.fileUrl ? (
                      <>
                        <p className="text-xs text-green-600 mb-2">
                          PDF ✓ Available
                        </p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openPDF(q);
                          }}
                          className="w-full bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition text-sm"
                        >
                          View PDF
                        </button>
                      </>
                    ) : (
                      <p className="text-xs text-red-600">
                        PDF ✗ Not generated
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BACK BUTTON */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800 transition w-fit"
        >
          <GrFormPreviousLink className="text-xl" />
          Back
        </button>
      </div>
    </div>
  );
};

export default QuotationDetails;
