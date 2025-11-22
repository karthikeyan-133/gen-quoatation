import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GrFormPreviousLink, GrFormNextLink } from "react-icons/gr";
import api from "../api/api";

export default function CustomerDetails() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) {
    return (
      <div className="p-10 text-center text-red-600 font-semibold">
        Missing quotation details. Please start from Page 1.
      </div>
    );
  }

  const { quotationNumber, quotationDate, validUntil, status } = state;

  const [customerName, setCustomerName] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [designation, setDesignation] = useState("");

  const handleNext = async () => {
    if (!customerName.trim() || !billingAddress.trim()) {
      alert("Customer Name and Address are required!");
      return;
    }

    try {
      // Create new quotation
      const res = await api.post("/quotations", {
        quotationNumber,
        quotationDate,
        validUntil,
        status,
        customer: {
          name: customerName,
          address: billingAddress,
          phone,
          email,
          contactPerson: {
            name: contactPerson,
            designation,
          },
        },
      });

      // ✅ FIXED: Correct backend response, use data._id
      const quotationId = res.data.data._id;

      navigate("/products-services", {
        state: {
          quotationId,
          quotationNumber,
          quotationDate,
          validUntil,
          status,

          customer: {
            name: customerName,
            address: billingAddress,
            phone,
            email,
            contactPerson: {
              name: contactPerson,
              designation,
            },
          },
        },
      });
    } catch (error) {
      console.log(error);
      alert("Failed to create quotation. Check backend.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-teal-600 text-white py-12 text-center">
        <p className="uppercase tracking-widest text-sm">Page Two</p>
        <h1 className="text-3xl font-semibold mt-2">Customer Information</h1>
        <p className="mt-2 opacity-80">
          Enter customer details and billing information
        </p>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Section */}
          <div className="bg-white shadow-lg rounded-lg p-6 md:p-8 border-l-4 border-teal-700">
            <h2 className="text-xl font-semibold mb-6 text-slate-700">
              Primary Customer Details
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Customer / Company Name *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-3"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Complete Billing Address *
                </label>
                <textarea
                  rows={4}
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-3"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-3"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-3"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="bg-white shadow-lg rounded-lg p-6 md:p-8 border-l-4 border-teal-700">
            <h2 className="text-xl font-semibold mb-6 text-slate-700">
              Contact Person Details
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Primary Contact Person
                </label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-3"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Designation / Title
                </label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-3"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-between flex-wrap gap-4 pt-4">
          <Link
            to="/"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg"
          >
            <GrFormPreviousLink className="text-2xl" />
            <span>Previous</span>
          </Link>

          <button
            onClick={handleNext}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-3 bg-teal-600 text-white rounded-lg font-semibold"
          >
            <span>Next</span>
            <GrFormNextLink className="text-2xl" />
          </button>
        </div>
      </div>
    </div>
  );
}
