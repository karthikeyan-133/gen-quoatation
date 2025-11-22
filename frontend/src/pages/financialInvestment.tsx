import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/api.ts";

import { Plus, Trash } from "lucide-react";
import { GrFormPreviousLink, GrFormNextLink } from "react-icons/gr";

/* -----------------------------------------
   TYPES
------------------------------------------*/
interface QuotationState {
  quotationId: string;
  [key: string]: any;
}

interface ItemRow {
  item: string;
  quantity: number;
  rate: number;
  tax: number;
  total: number;
}

interface MasterItem {
  name: string;
  price: number;
}

/* -----------------------------------------
   MASTER ITEMS
------------------------------------------*/
const ITEMS: MasterItem[] = [
  { name: "Software License - Annual", price: 5000 },
  { name: "Software License - Perpetual", price: 12000 },
  { name: "Hardware Setup & Installation", price: 8000 },
  { name: "Consulting Hours - Senior", price: 2000 },
  { name: "Consulting Hours - Junior", price: 1000 },
  { name: "Training Session - Basic", price: 1500 },
  { name: "Training Session - Advanced", price: 3000 },
  { name: "Maintenance Contract - Annual", price: 6000 },
  { name: "Custom Development - Per Hour", price: 2500 },
  { name: "System Integration", price: 10000 },
  { name: "Cloud Services - Monthly", price: 2000 },
  { name: "Support Services - Annual", price: 4000 },
];

/* -----------------------------------------
   COMPONENT
------------------------------------------*/
const FinancialInvestment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state || {}) as QuotationState;

  const quotationId =
    state.quotationId || localStorage.getItem("quotationId") || "";

  if (!quotationId) {
    return (
      <div className="p-10 text-center text-red-700 font-semibold">
        Missing quotation reference.
      </div>
    );
  }

  // -----------------------------------------
  // Load items from localStorage or state
  // -----------------------------------------
  const [items, setItems] = useState<ItemRow[]>(() => {
    const stored = localStorage.getItem("financialItems");
    return stored ? JSON.parse(stored) : state.financialInvestment || [];
  });

  // Persist items to localStorage on change
  useEffect(() => {
    localStorage.setItem("financialItems", JSON.stringify(items));
    localStorage.setItem("quotationId", quotationId);
  }, [items, quotationId]);

  /* -----------------------------------------
     ADD ITEM
  ------------------------------------------*/
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { item: "", quantity: 1, rate: 0, tax: 0, total: 0 },
    ]);
  };

  /* -----------------------------------------
     REMOVE ITEM
  ------------------------------------------*/
  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, index) => index !== idx));
  };

  /* -----------------------------------------
     UPDATE ITEM FIELDS
  ------------------------------------------*/
  const updateItem = (idx: number, field: string, value: string | number) => {
    const updated = [...items];

    if (field === "item") {
      const selected = ITEMS.find((i) => i.name === value);
      updated[idx].item = String(value);
      updated[idx].rate = selected?.price || 0;
    } else if (field === "quantity") {
      updated[idx].quantity = Number(value);
    }

    updated[idx].tax = Number(
      (updated[idx].quantity * updated[idx].rate * 0.05).toFixed(2)
    );
    updated[idx].total =
      updated[idx].quantity * updated[idx].rate + updated[idx].tax;

    setItems(updated);
  };

  /* -----------------------------------------
     CALCULATIONS
  ------------------------------------------*/
  const subtotal = items.reduce((sum, i) => sum + i.quantity * i.rate, 0);
  const totalTax = items.reduce((sum, i) => sum + i.tax, 0);
  const grandTotal = subtotal + totalTax;

  /* -----------------------------------------
     NEXT HANDLER
  ------------------------------------------*/
const handleNext = async () => {
  if (items.length === 0) {
    alert("Add at least one item!");
    return;
  }

  const payload = {
    financialInvestment: items,
  };

  try {
    // ✔ FIXED: correct API endpoint
    const res = await api.put(`/quotations/financial/${quotationId}`, payload);

    console.log("Financial saved:", res.data);

    navigate("/executive-assignment", {
      state: {
        ...state,
        quotationId,
        financialInvestment: items,
      },
    });
  } catch (err) {
    console.error("Save error:", err);
    alert("Failed to save financial items.");
  }
};

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* HEADER */}
      <div className="bg-teal-600 text-white py-10 text-center shadow-md">
        <h1 className="text-3xl font-semibold tracking-wide">
          Financial Investment (AED)
        </h1>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-6xl mx-auto p-4 sm:p-6 w-full flex-1 space-y-10">
        <div className="bg-white shadow-lg rounded-lg p-4 sm:p-6 border-l-4 border-teal-700">
          <button
            onClick={addItem}
            className="bg-teal-600 text-white px-5 py-2 rounded-md flex items-center gap-2 mb-6 hover:bg-teal-700 duration-150"
          >
            <Plus size={18} /> Add New Item
          </button>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead>
                <tr className="bg-teal-700 text-white text-sm">
                  <th className="px-4 py-2">S.No</th>
                  <th className="px-4 py-2">Description</th>
                  <th className="px-4 py-2">Qty</th>
                  <th className="px-4 py-2">Rate (AED)</th>
                  <th className="px-4 py-2">Tax (5%)</th>
                  <th className="px-4 py-2">Total (AED)</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-gray-500">
                      No items added
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => (
                    <tr
                      key={idx}
                      className="text-center border-b hover:bg-gray-50 text-sm"
                    >
                      <td className="py-3">{idx + 1}</td>

                      {/* ITEM SELECT */}
                      <td className="px-2 py-2">
                        <select
                          value={item.item}
                          onChange={(e) =>
                            updateItem(idx, "item", e.target.value)
                          }
                          className="w-full border rounded-md p-2"
                        >
                          <option value="">Select Item</option>
                          {ITEMS.map((i) => (
                            <option key={i.name} value={i.name}>
                              {i.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* QUANTITY */}
                      <td className="px-2 py-2">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(idx, "quantity", e.target.value)
                          }
                          className="w-full border rounded-md p-2 text-center"
                        />
                      </td>

                      <td>AED {item.rate.toFixed(2)}</td>
                      <td>AED {item.tax.toFixed(2)}</td>
                      <td>AED {item.total.toFixed(2)}</td>

                      <td>
                        <button
                          onClick={() => removeItem(idx)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="bg-white shadow-lg rounded-lg p-4 sm:p-6">
          <p className="flex justify-between text-sm sm:text-base">
            <span>Subtotal:</span>
            <span>AED {subtotal.toFixed(2)}</span>
          </p>

          <p className="flex justify-between text-red-600 text-sm sm:text-base">
            <span>VAT (5%):</span>
            <span>AED {totalTax.toFixed(2)}</span>
          </p>

          <hr className="my-3" />

          <p className="flex justify-between text-lg sm:text-xl font-bold">
            <span>Grand Total:</span>
            <span>AED {grandTotal.toFixed(2)}</span>
          </p>
        </div>
      </div>

      {/* FOOTER BUTTONS */}
      <div className="max-w-6xl mx-auto p-6 flex flex-col sm:flex-row justify-between gap-4">
        <button
          onClick={() =>
            navigate("/products-services", {
              state: { ...state, quotationId, financialInvestment: items },
            })
          }
          className="px-8 py-3 bg-teal-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-teal-700 duration-150"
        >
          <GrFormPreviousLink /> Previous
        </button>

        <button
          onClick={handleNext}
          className="px-8 py-3 bg-teal-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-teal-700 duration-150"
        >
          Next <GrFormNextLink />
        </button>
      </div>
    </div>
  );
};

export default FinancialInvestment;
