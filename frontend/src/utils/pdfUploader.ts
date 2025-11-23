// src/utils/pdfUploader.ts
import { uploadGeneratedPdf } from "../api/quotationApi";

export async function uploadGeneratedPdfToServer(
  quotationId: string,
  bytes: Uint8Array,
  fileName: string
) {
  const safeName = fileName?.trim() || "Quotation";

  // Force-convert Uint8Array → REAL ArrayBuffer (avoids SAB error)
  const safeBuffer = new Uint8Array(bytes).buffer;

  const blob = new Blob([safeBuffer], {
    type: "application/pdf",
  });

  const file = new File([blob], `${safeName}.pdf`, {
    type: "application/pdf",
  });

  return uploadGeneratedPdf(quotationId, file);
}
