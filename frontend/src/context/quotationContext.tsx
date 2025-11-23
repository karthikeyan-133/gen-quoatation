import { createContext, useContext, useState, useEffect } from "react";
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
  const defaultDraft: QuotationDraft = {
    quotationNumber: "",
    quotationDate: new Date().toISOString().slice(0, 10),
    validUntil: "",
    status: "Draft",
  };

  const [draft, setDraft] = useState<QuotationDraft>(() => {
    const saved = localStorage.getItem("quotationDraft");
    return saved ? JSON.parse(saved) : defaultDraft;
  });

  useEffect(() => {
    const {
      quotationNumber,
      quotationId,
      customer,
      productServices,
      financialInvestment,
      terms,
      bankDetails,
      executives,
      pdfTemplate,
      ...safeFields
    } = draft;

    localStorage.setItem("quotationDraft", JSON.stringify(safeFields));
  }, [draft]);

  const resetDraft = () => {
    localStorage.clear();
    setDraft(defaultDraft);
  };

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
