import React, { useState, useEffect } from "react";
import { GrFormPreviousLink } from "react-icons/gr";
import { Trash2, Edit3, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

// API functions
import {
  getExecutives,
  createExecutive,
  updateExecutive,
  deleteExecutive,
} from "../api/executiveApi";

// Executive Interface
interface Executive {
  _id?: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
}

const DESIGNATIONS = [
  "CEO",
  "CFO",
  "CTO",
  "COO",
  "CMO",
  "Senior Sales Manager",
  "Business Development Executive",
  "Technical Sales Consultant",
];

const DEPARTMENTS = [
  "Sales Department",
  "Business Development",
  "Technical Sales",
  "Finance",
  "Marketing",
  "Operations",
  "HR",
];

const Executives: React.FC = () => {
  const navigate = useNavigate();

  const [executives, setExecutives] = useState<Executive[]>([]);
  const [loading, setLoading] = useState(true);

  const [executiveForm, setExecutiveForm] = useState<Executive>({
    name: "",
    designation: DESIGNATIONS[0],
    department: DEPARTMENTS[0],
    email: "",
    phone: "",
  });

  const [editingId, setEditingId] = useState<string | null>(null);

  // ------------------------------------------
  // Fetch Executives
  // ------------------------------------------
  const loadExecutives = async () => {
    try {
      setLoading(true);
      const res = await getExecutives();
      setExecutives(res.data);
    } catch (error) {
      console.error("Failed to load executives", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExecutives();
  }, []);

  // ------------------------------------------
  // Handle Form Changes
  // ------------------------------------------
  const handleChange = (field: keyof Executive, value: string) => {
    setExecutiveForm({ ...executiveForm, [field]: value });
  };

  // ------------------------------------------
  // Create / Update Executive
  // ------------------------------------------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!executiveForm.name.trim()) {
      alert("Executive name is required!");
      return;
    }

    try {
      if (editingId) {
        await updateExecutive(editingId, executiveForm);
        alert("Executive updated successfully!");
      } else {
        await createExecutive(executiveForm);
        alert("Executive created successfully!");
      }

      setExecutiveForm({
        name: "",
        designation: DESIGNATIONS[0],
        department: DEPARTMENTS[0],
        email: "",
        phone: "",
      });

      setEditingId(null);
      loadExecutives();
    } catch (err) {
      console.error(err);
      alert("Failed to save executive");
    }
  };

  // ------------------------------------------
  // Edit Executive
  // ------------------------------------------
  const handleEdit = (exec: Executive) => {
    setExecutiveForm(exec);
    setEditingId(exec._id!);
  };

  // ------------------------------------------
  // Delete Executive
  // ------------------------------------------
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this executive?"))
      return;

    try {
      await deleteExecutive(id);
      alert("Executive deleted");
      loadExecutives();
    } catch (error) {
      console.error(error);
      alert("Failed to delete executive");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <h1 className="text-3xl font-semibold">Manage Executives</h1>
        <p className="mt-2 opacity-80">
          Add, edit, or remove company executives
        </p>
      </div>

      <div className="max-w-6xl mx-auto p-6 flex-1 space-y-10">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-lg rounded-lg p-8 space-y-6 border-l-4 border-teal-700"
        >
          <h2 className="text-xl font-semibold text-slate-700">
            {editingId ? "Edit Executive" : "Add New Executive"}
          </h2>

          {/* Name */}
          <div>
            <label className="block mb-2 font-medium text-gray-700">
              Full Name *
            </label>
            <input
              type="text"
              value={executiveForm.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className="w-full border rounded-md p-3 focus:ring focus:ring-teal-300"
            />
          </div>

          {/* Designation & Department */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium mb-2">Designation *</label>
              <select
                value={executiveForm.designation}
                onChange={(e) => handleChange("designation", e.target.value)}
                className="w-full border rounded-md p-3"
              >
                {DESIGNATIONS.map((d, idx) => (
                  <option key={idx}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-2">Department *</label>
              <select
                value={executiveForm.department}
                onChange={(e) => handleChange("department", e.target.value)}
                className="w-full border rounded-md p-3"
              >
                {DEPARTMENTS.map((d, idx) => (
                  <option key={idx}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-medium">Email</label>
              <input
                type="email"
                value={executiveForm.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className="w-full border rounded-md p-3"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">Phone</label>
              <input
                type="tel"
                value={executiveForm.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="w-full border rounded-md p-3"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-between items-center">
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setExecutiveForm({
                    name: "",
                    designation: DESIGNATIONS[0],
                    department: DEPARTMENTS[0],
                    email: "",
                    phone: "",
                  });
                }}
                className="px-6 py-3 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition"
              >
                Cancel
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800 transition"
            >
              <Save size={18} />
              {editingId ? "Update Executive" : "Save Executive"}
            </button>
          </div>
        </form>

        {/* Executive List */}
        <div className="bg-white shadow-lg rounded-lg p-8 border-l-4 border-teal-700">
          <h2 className="text-xl font-semibold mb-6 text-slate-700">
            Executives List
          </h2>

          {loading ? (
            <p>Loading...</p>
          ) : executives.length === 0 ? (
            <p>No executives found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {executives.map((exec) => (
                <div
                  key={exec._id}
                  className="border rounded-lg p-5 bg-gray-50 shadow-sm hover:shadow-lg transition"
                >
                  <h3 className="font-semibold text-lg">{exec.name}</h3>
                  <p className="text-gray-500">{exec.designation}</p>
                  <p className="text-sm text-gray-700">{exec.email}</p>
                  <p className="text-sm text-gray-700">{exec.phone}</p>
                  <p className="text-sm text-gray-700">{exec.department}</p>

                  <div className="flex gap-4 mt-4">
                    <button
                      onClick={() => handleEdit(exec)}
                      className="flex items-center gap-1 text-teal-700 hover:text-teal-900"
                    >
                      <Edit3 size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(exec._id!)}
                      className="flex items-center gap-1 text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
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
    </div>
  );
};

export default Executives;
