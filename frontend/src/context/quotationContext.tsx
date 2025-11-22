// src/context/QuotationContext.tsx
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export interface QuotationDraft {
  quotationNumber: string;
  quotationDate: string;
  validUntil: string;
  status: string;
  quotationId?: string;
  customer?: any;
  productServices?: any[];
  financialInvestment?: any[];
  terms?: any;
  bankDetails?: any;
  executives?: any[];
  pdfTemplate?: any;
}

interface QuotationContextProps {
  draft: QuotationDraft;
  setDraft: React.Dispatch<React.SetStateAction<QuotationDraft>>;
  resetDraft: () => void;
}

const QuotationContext = createContext<QuotationContextProps | undefined>(
  undefined
);

export const QuotationProvider = ({ children }: { children: ReactNode }) => {
  const [draft, setDraft] = useState<QuotationDraft>({
    quotationNumber: "",
    quotationDate: new Date().toISOString().slice(0, 10),
    validUntil: "",
    status: "Draft",
  });

  const resetDraft = () =>
    setDraft({
      quotationNumber: "",
      quotationDate: new Date().toISOString().slice(0, 10),
      validUntil: "",
      status: "Draft",
    });

  return (
    <QuotationContext.Provider value={{ draft, setDraft, resetDraft }}>
      {children}
    </QuotationContext.Provider>
  );
};

export const useQuotationDraft = () => {
  const context = useContext(QuotationContext);
  if (!context)
    throw new Error("useQuotationDraft must be used inside QuotationProvider");
  return context;
};
