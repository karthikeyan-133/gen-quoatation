import React from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { useLocation } from "react-router-dom";
import workerSrc from "./pdf-worker.js";

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;


const PDFViewer: React.FC = () => {
  const { state } = useLocation();
  const pdf = state?.fileUrl;

  if (!pdf) {
    return (
      <div className="min-h-screen p-6 bg-gray-100 flex items-center justify-center">
        <p className="text-red-600 text-lg font-semibold">
          No PDF file provided.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-2xl font-bold mb-4">PDF Viewer</h1>

      <div className="bg-white shadow p-4 rounded-lg overflow-auto">
        <Document
          file={pdf}
          onLoadError={(err) => console.error("PDF load error:", err)}
        >
          <Page pageNumber={1} width={800} />
        </Document>
      </div>
    </div>
  );
};

export default PDFViewer;
