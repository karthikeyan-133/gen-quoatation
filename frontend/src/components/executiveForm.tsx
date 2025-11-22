// src/pages/CreateExecutive.tsx
import { useState } from "react";
import type React from "react"; // type-only import (verbatimModuleSyntax enabled)
import { useNavigate } from "react-router-dom";
import { Save } from "lucide-react";

// API (JS FILE → must import with .js extension)
import { createExecutive } from "../api/executiveApi.ts";

// Interface
interface Executive {
  name: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
}

// Dropdown data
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

const CreateExecutive: React.FC = () => {
  const navigate = useNavigate();

  const [executive, setExecutive] = useState<Executive>({
    name: "",
    designation: DESIGNATIONS[0],
    department: DEPARTMENTS[0],
    email: "",
    phone: "",
  });

  const handleChange = (field: keyof Executive, value: string) => {
    setExecutive((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!executive.name.trim()) {
      alert("Executive name is required");
      return;
    }

    try {
      await createExecutive(executive);

      alert("Executive created successfully!");
      navigate("/executives");
    } catch (error) {
      console.error(error);
      alert("Failed to create executive. Check backend.");
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col">
      {/* Header */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <h1 className="text-3xl font-semibold">Create Executive</h1>
        <p className="mt-2 opacity-80">Add new executive details</p>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto p-6 space-y-10">
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-lg rounded-lg p-8 space-y-6 border-l-4 border-teal-700"
        >
          {/* Name */}
          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={executive.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="w-full border border-gray-300 rounded-md p-3"
            />
          </div>

          {/* Designation / Department */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Designation *
              </label>
              <select
                value={executive.designation}
                onChange={(e) => handleChange("designation", e.target.value)}
                className="w-full border rounded-md p-3"
              >
                {DESIGNATIONS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Department *
              </label>
              <select
                value={executive.department}
                onChange={(e) => handleChange("department", e.target.value)}
                className="w-full border rounded-md p-3"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Email / Phone */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={executive.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className="w-full border rounded-md p-3"
              />
            </div>

            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="tel"
                value={executive.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="w-full border rounded-md p-3"
              />
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-800 transition font-semibold"
            >
              <Save size={18} />
              Save Executive
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateExecutive;
