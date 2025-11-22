import React, { useEffect, useState } from "react";
import { GrFormPreviousLink } from "react-icons/gr";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";

// API
import { getQuotations } from "../api/quotationApi";

// interface
interface Quotation {
  _id: string;
  quotationNumber: string;
  customer?: {
    name: string;
    email: string;
    phone: string;
  };
  executives?: { name: string }[];
  createdAt?: string;
}

const QuotationDetails: React.FC = () => {
  const navigate = useNavigate();

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [filtered, setFiltered] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchExecutive, setSearchExecutive] = useState("");
  const [searchNumber, setSearchNumber] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Modal
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(
    null
  );

  // Load quotations
  const loadQuotations = async () => {
    try {
      setLoading(true);
      const res = await getQuotations();
      setQuotations(res.data);
      setFiltered(res.data);
    } catch (error) {
      console.error("Failed to load quotations", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuotations();
  }, []);

  // Filtering Logic
  useEffect(() => {
    let data = [...quotations];

    if (searchNumber.trim()) {
      data = data.filter((q) =>
        q.quotationNumber
          .toLowerCase()
          .includes(searchNumber.toLowerCase().trim())
      );
    }

    if (searchExecutive.trim()) {
      data = data.filter((q) =>
        q.executives?.some((ex) =>
          ex.name.toLowerCase().includes(searchExecutive.toLowerCase().trim())
        )
      );
    }

    if (fromDate) {
      data = data.filter((q) => new Date(q.createdAt!) >= new Date(fromDate));
    }

    if (toDate) {
      data = data.filter((q) => new Date(q.createdAt!) <= new Date(toDate));
    }

    setFiltered(data);
  }, [searchNumber, searchExecutive, fromDate, toDate, quotations]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <h1 className="text-3xl font-semibold">View Quotations</h1>
        <p className="mt-2 opacity-80">
          Double click a card to view detailed quotation info
        </p>
      </div>

      <div className="max-w-7xl mx-auto p-6 flex-1 space-y-10">
        {/* Filters */}
        <div className="bg-white shadow-lg rounded-lg p-6 border-l-4 border-teal-700">
          <h2 className="text-lg font-semibold mb-4 text-slate-700">Filters</h2>

          <div className="grid md:grid-cols-4 gap-6">
            {/* Quotation Number */}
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

            {/* Executive */}
            <div>
              <label className="block font-medium mb-2">Executive Name</label>
              <input
                type="text"
                value={searchExecutive}
                onChange={(e) => setSearchExecutive(e.target.value)}
                className="w-full border rounded-md p-3"
                placeholder="Search by executive..."
              />
            </div>

            {/* From Date */}
            <div>
              <label className="block font-medium mb-2">From Date</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full border rounded-md p-3"
              />
            </div>

            {/* To Date */}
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

        {/* Quotation Cards */}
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
                  onDoubleClick={() => setSelectedQuotation(q)}
                  className="border cursor-pointer rounded-lg p-5 bg-gray-50 shadow-sm hover:shadow-lg transition"
                >
                  <h3 className="font-semibold text-lg">
                    Quotation #{q.quotationNumber}
                  </h3>

                  <p className="text-gray-600 mt-1">
                    {q.customer?.name || "No Customer"}
                  </p>

                  <p className="text-sm text-gray-700 mt-1">
                    {q.customer?.email}
                  </p>

                  <p className="text-xs text-gray-500 mt-2">
                    Created: {new Date(q.createdAt!).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800 transition w-fit"
        >
          <GrFormPreviousLink className="text-xl" />
          Back
        </button>
      </div>

      {/* Modal */}
      {selectedQuotation && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl p-6 relative">
            <button
              onClick={() => setSelectedQuotation(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-black"
            >
              <X size={20} />
            </button>

            <h2 className="text-2xl font-semibold mb-4 text-teal-700">
              Quotation #{selectedQuotation.quotationNumber}
            </h2>

            <p>
              <strong>Customer:</strong> {selectedQuotation.customer?.name}
            </p>
            <p>
              <strong>Email:</strong> {selectedQuotation.customer?.email}
            </p>
            <p>
              <strong>Phone:</strong> {selectedQuotation.customer?.phone}
            </p>

            <p className="mt-3">
              <strong>Executives:</strong>{" "}
              {selectedQuotation.executives?.map((e) => e.name).join(", ") ||
                "None"}
            </p>

            <p className="mt-3 text-sm text-gray-500">
              Created:{" "}
              {new Date(selectedQuotation.createdAt!).toLocaleDateString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuotationDetails;
