import React, { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  uploadTemplate,
  getTemplates,
  deleteTemplate,
} from "../api/templateApi";

interface TemplateFile {
  _id: string;
  name: string;
  fileUrl: string;
}

const PDFTemplate: React.FC = () => {
  const [templates, setTemplates] = useState<TemplateFile[]>([]);
  const [templateName, setTemplateName] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Load templates from backend
  const loadTemplates = async () => {
    try {
      const res = await getTemplates(); // { success, data }
      setTemplates(res.data || []); // use only data array
    } catch (error) {
      console.error("Error loading templates:", error);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  // Upload template
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!templateName.trim() || !file) {
      alert("Template name & PDF file required!");
      return;
    }

    const formData = new FormData();
    formData.append("name", templateName);
    formData.append("file", file);

    try {
      await uploadTemplate(formData);
      setTemplateName("");
      setFile(null);
      loadTemplates();
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload template");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this template?")) return;

    try {
      await deleteTemplate(id);
      loadTemplates();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-teal-600 text-white py-12 text-center shadow-md">
        <h1 className="text-3xl font-semibold mt-2">Upload PDF Template</h1>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-10">
        {/* Upload Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-lg rounded-lg p-6 space-y-6"
        >
          <input
            type="text"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="w-full border rounded-md p-3 mb-2"
            placeholder="Template Name"
          />

          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="w-full border rounded-md p-3"
          />

          <button
            type="submit"
            className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
          >
            Upload
          </button>
        </form>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8 justify-items-center">
          {templates.map((template) => {
            const pdfUrl = template.fileUrl.startsWith("http")
              ? template.fileUrl
              : `http://localhost:5000${template.fileUrl}`;

            return (
              <div
                key={template._id}
                className="bg-white shadow-lg rounded-xl border hover:shadow-xl transition cursor-pointer"
                style={{ width: 300 }}
                onClick={() => window.open(pdfUrl, "_blank")}
              >
                <div
                  className="w-full bg-gray-100 flex items-center justify-center rounded-t-xl overflow-hidden"
                  style={{ height: 250 }}
                >
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg"
                    alt="PDF"
                    className="w-16 h-16"
                  />
                </div>

                <div className="p-4 text-center">
                  <h3 className="font-semibold truncate">{template.name}</h3>
                </div>

                <div className="p-4 flex justify-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(template._id);
                    }}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PDFTemplate;
