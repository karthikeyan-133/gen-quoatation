import React from "react";
import { Document, Page, pdfjs } from "react-pdf";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.js?url";
import { useLocation } from "react-router-dom";

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

const PDFViewer = () => {
  const { state } = useLocation();
  const pdf = state?.fileUrl;

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-2xl font-bold mb-4">PDF Viewer</h1>

      <div className="bg-white shadow p-4">
        <Document file={pdf}>
          <Page pageNumber={1} width={600} />
        </Document>
      </div>
    </div>
  );
};

export default PDFViewer;
