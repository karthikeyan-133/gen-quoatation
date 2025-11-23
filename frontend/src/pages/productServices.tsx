import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GrFormNextLink, GrFormPreviousLink } from "react-icons/gr";
import api from "../api/api.ts";

// -------------------------------------
// Types
// -------------------------------------
interface ProductService {
  category: string;
  description: string;
  timeline: string;
  delivery: string;
}

interface LocationState {
  quotationId: string;
  productServices?: ProductService[];
  category?: string;
  description?: string;
  timeline?: string;
  delivery?: string;
  [key: string]: unknown;
}

// -------------------------------------
// Component
// -------------------------------------
const ProductServices = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state || {}) as LocationState;

  const quotationId =
    state.quotationId || localStorage.getItem("quotationId") || "";

  if (!quotationId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white border-l-4 border-red-500 shadow-lg rounded-lg p-8 text-center">
          <p className="text-red-600 font-semibold mb-2">
            Missing quotation reference.
          </p>
          <p className="text-gray-600 mb-4">
            Please start from Page 1 and create a quotation.
          </p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
          >
            Go to Start
          </button>
        </div>
      </div>
    );
  }

  // -------------------------------------
  // Local states
  // -------------------------------------
  const [category, setCategory] = useState<string>(
    state.category || localStorage.getItem("category") || ""
  );
  const [description, setDescription] = useState<string>(
    state.description || localStorage.getItem("description") || ""
  );
  const [timeline, setTimeline] = useState<string>(
    state.timeline || localStorage.getItem("timeline") || ""
  );
  const [delivery, setDelivery] = useState<string>(
    state.delivery || localStorage.getItem("delivery") || "Standard Delivery"
  );

  // -------------------------------------
  // Persist values to localStorage
  // -------------------------------------
  useEffect(() => {
    localStorage.setItem("category", category);
    localStorage.setItem("description", description);
    localStorage.setItem("timeline", timeline);
    localStorage.setItem("delivery", delivery);
    localStorage.setItem("quotationId", quotationId);
  }, [category, description, timeline, delivery, quotationId]);

  // -------------------------------------
  // Restore previous values if coming back
  // -------------------------------------
  useEffect(() => {
    if (state.productServices && state.productServices.length > 0) {
      const ps = state.productServices[0];
      setCategory(ps.category ?? "");
      setDescription(ps.description ?? "");
      setTimeline(ps.timeline ?? "");
      setDelivery(ps.delivery ?? "Standard Delivery");
    }
  }, [state.productServices]);

  // -------------------------------------
  // Load ONLY the description from last quotation
  // -------------------------------------
  useEffect(() => {
    if (!category) return;

    // If user already typed something → don't overwrite
    if (state.description) return;

    const loadLastDescription = async () => {
      try {
        const res = await api.get(
          `/quotations/category/${category}/description`
        );

        if (res.data.found && !description.trim()) {
          setDescription(res.data.description);
        }
      } catch (err) {
        console.error("Failed to load previous description:", err);
      }
    };

    loadLastDescription();
  }, [category]);

  // -------------------------------------
  // Next Button
  // -------------------------------------
  const handleNext = async () => {
    if (!category.trim() || !description.trim()) {
      alert("Category and Description are required!");
      return;
    }

    const payload = {
      productServices: [
        {
          category: category.trim(),
          description: description.trim(),
          timeline: timeline.trim(),
          delivery,
        },
      ],
    };

    try {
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
      console.error("Failed to update product & services:", err);
      alert("Failed to update product & services. Please try again.");
    }
  };

  // -------------------------------------
  // JSX
  // -------------------------------------
  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <p className="uppercase tracking-widest text-sm">Page Three</p>
        <h1 className="text-3xl font-semibold mt-2">Products &amp; Services</h1>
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
              Product Category &amp; Description
            </h2>

            <div className="mb-6">
              <label className="block font-medium text-gray-700 mb-2">
                Product Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setDescription(""); // reset to allow auto-fill
                }}
                className="w-full border border-gray-300 rounded-md p-3 focus:ring focus:ring-slate-300 outline-none"
              >
                <option value="">Select a category</option>
                <option value="Software Solutions">Software Solutions</option>
                <option value="Hardware Equipment">Hardware Equipment</option>
                <option value="Consulting Services">Consulting Services</option>
                <option value="Maintenance & Support">
                  Maintenance &amp; Support
                </option>
                <option value="Training Programs">Training Programs</option>
                <option value="Custom Development">Custom Development</option>
                <option value="System Integration">System Integration</option>
                <option value="Cloud Services">Cloud Services</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Detailed Product/Service Description{" "}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide detailed description for the proposal..."
                className="w-full border border-gray-300 rounded-md p-3 h-36 resize-none focus:ring focus:ring-slate-300 outline-none"
              />
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700 flex-1">
            <h2 className="text-xl font-semibold mb-6 text-slate-700">
              Project &amp; Delivery Information
            </h2>

            <div className="grid gap-6">
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Project Timeline
                </label>
                <input
                  type="text"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="e.g., 4–6 weeks, 2–3 months"
                  className="w-full border border-gray-300 rounded-md p-3 focus:ring focus:ring-slate-300 outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Delivery Terms
                </label>
                <select
                  value={delivery}
                  onChange={(e) => setDelivery(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-3 focus:ring focus:ring-slate-300 outline-none"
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
          <button
            onClick={() =>
              navigate("/customer-details", {
                state: {
                  ...state,
                  category,
                  description,
                  timeline,
                  delivery,
                },
              })
            }
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800 transition"
          >
            <GrFormPreviousLink className="text-xl" />
            <span>Previous</span>
          </button>

          <button
            onClick={handleNext}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-teal-600 text-white rounded-md hover:bg-teal-700 shadow"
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
