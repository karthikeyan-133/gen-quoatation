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

  const [items, setItems] = useState<ItemRow[]>(() => {
    const stored = localStorage.getItem("financialItems");
    return stored ? JSON.parse(stored) : state.financialInvestment || [];
  });

  useEffect(() => {
    localStorage.setItem("financialItems", JSON.stringify(items));
    localStorage.setItem("quotationId", quotationId);
  }, [items, quotationId]);

  /* -----------------------------------------
     ADD / REMOVE ITEM
  ------------------------------------------*/
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { item: "", quantity: 1, rate: 0, tax: 0, total: 0 },
    ]);
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, index) => index !== idx));
  };

  /* -----------------------------------------
     UPDATE ITEM (RESPONSIVE LOGIC)
  ------------------------------------------*/
  const updateItem = (idx: number, field: string, value: any) => {
    const updated = [...items];
    const item = updated[idx];

    if (field === "item") {
      const selected = ITEMS.find((i) => i.name === value);
      item.item = value;
      item.rate = selected?.price || 0;
    }

    if (field === "quantity") {
      item.quantity = Number(value);
    }

    if (field === "rate") {
      item.rate = Number(value);
    }

    item.tax = Number((item.quantity * item.rate * 0.05).toFixed(2));
    item.total = item.quantity * item.rate + item.tax;

    setItems(updated);
  };

  /* -----------------------------------------
     SUMMARY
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

    try {
      await api.put(`/quotations/${quotationId}/financial`, {
        financialInvestment: items,
      });

      navigate("/executive-assignment", {
        state: { ...state, quotationId, financialInvestment: items },
      });
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to save financial items.");
    }
  };

  /* -----------------------------------------
     RENDER UI (100% Responsive)
  ------------------------------------------*/
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* HEADER */}
      <div className="bg-teal-600 text-white py-8 md:py-10 text-center shadow-md">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-wide">
          Financial Investment (AED)
        </h1>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-6xl mx-auto p-4 md:p-6 w-full flex-1 space-y-10">
        {/* TABLE WRAPPER */}
        <div className="bg-white shadow-lg rounded-lg p-4 md:p-6 border-l-4 border-teal-700">
          <button
            onClick={addItem}
            className="bg-teal-600 text-white px-4 py-2 md:px-5 md:py-2 rounded-md flex items-center gap-2 mb-5 hover:bg-teal-700"
          >
            <Plus size={18} /> Add New Item
          </button>

          {/* DESKTOP/TABLET TABLE */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="bg-teal-700 text-white text-sm">
                  <th className="px-4 py-2">S.No</th>
                  <th className="px-4 py-2">Description</th>
                  <th className="px-4 py-2">Qty</th>
                  <th className="px-4 py-2">Rate (AED)</th>
                  <th className="px-4 py-2">Tax (5%)</th>
                  <th className="px-4 py-2">Total</th>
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
                  items.map((it, idx) => (
                    <tr key={idx} className="text-center border-b text-sm">
                      <td className="py-3">{idx + 1}</td>

                      <td className="px-2 py-2">
                        <select
                          value={it.item}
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

                      <td className="px-2 py-2">
                        <input
                          type="number"
                          min={1}
                          value={it.quantity}
                          onChange={(e) =>
                            updateItem(idx, "quantity", e.target.value)
                          }
                          className="w-full border rounded-md p-2 text-center"
                        />
                      </td>

                      <td className="px-2 py-2">
                        <input
                          type="number"
                          min={0}
                          value={it.rate}
                          onChange={(e) =>
                            updateItem(idx, "rate", e.target.value)
                          }
                          className="w-full border rounded-md p-2 text-center"
                        />
                      </td>

                      <td className="text-teal-700 font-semibold">
                        AED {it.tax.toFixed(2)}
                      </td>

                      <td className="font-semibold">
                        AED {it.total.toFixed(2)}
                      </td>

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

          {/* MOBILE VIEW (Cards) */}
          <div className="md:hidden space-y-4">
            {items.length === 0 ? (
              <p className="text-center text-gray-500">No items added</p>
            ) : (
              items.map((it, idx) => (
                <div
                  key={idx}
                  className="border rounded-lg p-4 shadow-sm bg-gray-50"
                >
                  <div className="flex justify-between mb-2">
                    <h3 className="font-semibold text-teal-700">
                      Item {idx + 1}
                    </h3>
                    <button
                      onClick={() => removeItem(idx)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash size={18} />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label>Description</label>
                      <select
                        value={it.item}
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
                    </div>

                    <div>
                      <label>Quantity</label>
                      <input
                        type="number"
                        min={1}
                        value={it.quantity}
                        onChange={(e) =>
                          updateItem(idx, "quantity", e.target.value)
                        }
                        className="w-full border rounded-md p-2"
                      />
                    </div>

                    <div>
                      <label>Rate (AED)</label>
                      <input
                        type="number"
                        min={0}
                        value={it.rate}
                        onChange={(e) =>
                          updateItem(idx, "rate", e.target.value)
                        }
                        className="w-full border rounded-md p-2"
                      />
                    </div>

                    <p className="text-sm">
                      <strong>Tax:</strong> AED {it.tax.toFixed(2)}
                    </p>
                    <p className="font-semibold">
                      <strong>Total:</strong> AED {it.total.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* SUMMARY */}
        <div className="bg-white shadow-lg rounded-lg p-4 md:p-6">
          <div className="flex justify-between text-sm md:text-base">
            <span>Subtotal:</span>
            <span>AED {subtotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between text-red-600 text-sm md:text-base">
            <span>VAT (5%):</span>
            <span>AED {totalTax.toFixed(2)}</span>
          </div>

          <hr className="my-3" />

          <div className="flex justify-between text-lg md:text-xl font-bold">
            <span>Grand Total:</span>
            <span>AED {grandTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="max-w-6xl mx-auto px-4 py-2 flex flex-col sm:flex-row justify-between gap-4">
          <button
            onClick={() =>
              navigate("/products-services", {
                state: { ...state, quotationId, financialInvestment: items },
              })
            }
            className="px-6 py-3 bg-teal-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-teal-700"
          >
            <GrFormPreviousLink /> Previous
          </button>

          <button
            onClick={handleNext}
            className="px-6 py-3 bg-teal-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-teal-700"
          >
            Next <GrFormNextLink />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FinancialInvestment;
