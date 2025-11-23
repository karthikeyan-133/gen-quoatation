import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/api";

interface ContactPerson {
  name: string;
  designation: string;
}

interface Customer {
  name: string;
  address: string;
  phone: string;
  email: string;
  contactPerson: ContactPerson;
}

export default function CustomerDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};

  /* -----------------------------------------------------
     LOAD QUOTATION DATA (from state or localStorage)
  ------------------------------------------------------*/
  const [quotationNumber] = useState(
    state.quotationNumber || localStorage.getItem("quotationNumber") || ""
  );

  const [quotationDate] = useState(
    state.quotationDate || localStorage.getItem("quotationDate") || ""
  );

  const [validUntil] = useState(
    state.validUntil || localStorage.getItem("validUntil") || ""
  );

  const [status] = useState(
    state.status || localStorage.getItem("status") || "Draft"
  );

  const [proposalFor] = useState(
    state.proposalFor || localStorage.getItem("proposalFor") || ""
  );

  /* -----------------------------------------------------
     CUSTOMER FORM FIELDS
  ------------------------------------------------------*/
  const [customerName, setCustomerName] = useState(
    state.customer?.name || localStorage.getItem("customerName") || ""
  );

  const [billingAddress, setBillingAddress] = useState(
    state.customer?.address || localStorage.getItem("billingAddress") || ""
  );

  const [phone, setPhone] = useState(
    state.customer?.phone || localStorage.getItem("phone") || ""
  );

  const [email, setEmail] = useState(
    state.customer?.email || localStorage.getItem("email") || ""
  );

  const [contactPerson, setContactPerson] = useState(
    state.customer?.contactPerson?.name ||
      localStorage.getItem("contactPerson") ||
      ""
  );

  const [designation, setDesignation] = useState(
    state.customer?.contactPerson?.designation ||
      localStorage.getItem("designation") ||
      ""
  );

  /* -----------------------------------------------------
     SAVE TO LOCAL STORAGE
  ------------------------------------------------------*/
  useEffect(() => {
    localStorage.setItem("customerName", customerName);
    localStorage.setItem("billingAddress", billingAddress);
    localStorage.setItem("phone", phone);
    localStorage.setItem("email", email);
    localStorage.setItem("contactPerson", contactPerson);
    localStorage.setItem("designation", designation);
  }, [customerName, billingAddress, phone, email, contactPerson, designation]);

  /* -----------------------------------------------------
     NEXT HANDLER (CREATE OR UPDATE QUOTATION)
  ------------------------------------------------------*/
  const handleNext = async () => {
    if (!customerName.trim() || !billingAddress.trim()) {
      alert("Customer Name and Address are required!");
      return;
    }

    const customer: Customer = {
      name: customerName,
      address: billingAddress,
      phone,
      email,
      contactPerson: { name: contactPerson, designation },
    };

    try {
      let quotationId =
        state.quotationId || localStorage.getItem("quotationId");

      /* ---------------------------------------------
         CREATE QUOTATION IF NOT ALREADY CREATED
      ----------------------------------------------*/
      if (!quotationId) {
        const payload = {
          quotationNumber,
          quotationDate,
          validUntil,
          status,
          proposalFor, // ⭐ ADDED here
          customer,
        };

        const res = await api.post("/quotations", payload);
        quotationId = res.data.data._id;

        localStorage.setItem("quotationId", quotationId);
      }

      /* ---------------------------------------------
         GO TO NEXT PAGE WITH ALL DATA
      ----------------------------------------------*/
      navigate("/products-services", {
        state: {
          ...state,
          quotationId,
          quotationNumber,
          quotationDate,
          validUntil,
          status,
          proposalFor,
          customer,
        },
      });
    } catch (err) {
      console.error(err);
      alert("Failed to save quotation. Please try again.");
    }
  };

  /* -----------------------------------------------------
     UI
  ------------------------------------------------------*/
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-teal-600 text-white py-12 text-center">
        <h1 className="text-3xl font-semibold">Customer Information</h1>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-10">
        <div className="grid md:grid-cols-2 gap-8">
          {/* LEFT CARD */}
          <div className="bg-white shadow-lg rounded-lg p-6 md:p-8 border-l-4 border-teal-700">
            <label>Customer / Company Name *</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full border p-3 rounded-md"
            />

            <label className="mt-4">Billing Address *</label>
            <textarea
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              className="w-full border p-3 rounded-md"
            />

            <label className="mt-4">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border p-3 rounded-md"
            />

            <label className="mt-4">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border p-3 rounded-md"
            />
          </div>

          {/* RIGHT CARD */}
          <div className="bg-white shadow-lg rounded-lg p-6 md:p-8 border-l-4 border-teal-700">
            <label>Contact Person</label>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full border p-3 rounded-md"
            />

            <label className="mt-4">Designation</label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="w-full border p-3 rounded-md"
            />
          </div>
        </div>

        <div className="flex justify-between mt-6">
          <button
            onClick={() => navigate("/")}
            className="px-8 py-3 bg-teal-600 text-white rounded-lg"
          >
            Previous
          </button>

          <button
            onClick={handleNext}
            className="px-8 py-3 bg-teal-600 text-white rounded-lg"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
