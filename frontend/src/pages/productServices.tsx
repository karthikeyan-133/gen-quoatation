// src/pages/ProductServices.jsx

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/api";
import { GrFormPreviousLink, GrFormNextLink } from "react-icons/gr";

const ProductServices = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state || !state.quotationId) {
    return (
      <div className="p-10 text-center text-red-600 font-semibold">
        Missing quotation reference. Please go back to Page 2.
      </div>
    );
  }

  const quotationId = state.quotationId;

  /* ------------------------------
     Local States
  ------------------------------ */
  const [category, setCategory] = useState(state.category || "");
  const [description, setDescription] = useState(state.description || "");
  const [timeline, setTimeline] = useState(state.timeline || "");
  const [delivery, setDelivery] = useState(
    state.delivery || "Standard Delivery"
  );

  /* ------------------------------
     Restore if coming back
  ------------------------------ */
  useEffect(() => {
    if (state?.productServices?.length > 0) {
      const ps = state.productServices[0];
      setCategory(ps.category || "");
      setDescription(ps.description || "");
      setTimeline(ps.timeline || "");
      setDelivery(ps.delivery || "Standard Delivery");
    }
  }, [state]);

  /* ------------------------------
     Next Button Handler
  ------------------------------ */
  const handleNext = async () => {
    if (!category.trim() || !description.trim()) {
      alert("Category and Description are required!");
      return;
    }

    const payload = {
      productServices: [
        {
          category,
          description,
          timeline,
          delivery,
        },
      ],
    };

    try {
      // ✅ Corrected API endpoint
      await api.put(`/quotations/${quotationId}/product-services`, payload);

      navigate("/financial-investment", {
        state: {
          ...state,
          quotationId,
          productServices: payload.productServices,
          category,
          description,
          timeline,
          delivery,
        },
      });
    } catch (err) {
      console.error(err);
      alert("Failed to update product & services.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <p className="uppercase tracking-widest text-sm">Page Three</p>
        <h1 className="text-3xl font-semibold mt-2">Products & Services</h1>
        <p className="mt-2 opacity-80">
          Select products and services for this quotation
        </p>
      </div>

      {/* CONTENT */}
      <div className="max-w-6xl mx-auto p-6 space-y-10">
        <div className="flex flex-col md:flex-row gap-8">
          {/* LEFT SIDE */}
          <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700 flex-1">
            <h2 className="text-xl font-semibold mb-6 text-slate-700">
              Product Category & Description
            </h2>

            {/* CATEGORY */}
            <div className="mb-6">
              <label className="block font-medium text-gray-700 mb-2">
                Product Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-3 focus:ring focus:ring-slate-300"
              >
                <option value="">Select a category</option>
                <option value="Software Solutions">Software Solutions</option>
                <option value="Hardware Equipment">Hardware Equipment</option>
                <option value="Consulting Services">Consulting Services</option>
                <option value="Maintenance & Support">
                  Maintenance & Support
                </option>
                <option value="Training Programs">Training Programs</option>
                <option value="Custom Development">Custom Development</option>
                <option value="System Integration">System Integration</option>
                <option value="Cloud Services">Cloud Services</option>
              </select>
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Detailed Product/Service Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide detailed description..."
                className="w-full border border-gray-300 rounded-md p-3 h-36 resize-none focus:ring focus:ring-slate-300"
              />
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700 flex-1">
            <h2 className="text-xl font-semibold mb-6 text-slate-700">
              Project & Delivery Information
            </h2>

            <div className="grid gap-6">
              {/* TIMELINE */}
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Project Timeline
                </label>
                <input
                  type="text"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="e.g., 4–6 weeks, 2–3 months"
                  className="w-full border border-gray-300 rounded-md p-3 focus:ring focus:ring-slate-300"
                />
              </div>

              {/* DELIVERY */}
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Delivery Terms
                </label>
                <select
                  value={delivery}
                  onChange={(e) => setDelivery(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-3 focus:ring focus:ring-slate-300"
                >
                  <option value="Standard Delivery">Standard Delivery</option>
                  <option value="Express Delivery">Express Delivery</option>
                  <option value="Priority Handling">Priority Handling</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex justify-between mt-10">
          {/* PREVIOUS BUTTON */}
          <button
            onClick={() =>
              navigate("/customer-details", {
                state: {
                  ...state,
                  productServices: [
                    { category, description, timeline, delivery },
                  ],
                },
              })
            }
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800 transition"
          >
            <GrFormPreviousLink className="text-xl" />
            <span>Previous</span>
          </button>

          {/* NEXT BUTTON */}
          <button
            onClick={handleNext}
            className="px-6 py-3 bg-teal-600 text-white rounded-md hover:bg-teal-700 shadow flex items-center gap-2"
          >
            <span>Next</span>
            <GrFormNextLink className="text-xl" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductServices;
