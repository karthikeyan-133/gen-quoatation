import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {
  CustomerDetails,
  ProductServices,
  Quotation,
  FinancialInvestment,
  ExecutiveAssignment,
  Executives,
  QuotationDetails,
} from "./pages";
import AppLayout from "./components/layouts/appLayout";
import {
  CreateExecutive,
  FinalQuotationSummary,
  PDFLayoutBuilder,
  PDFTemplate,
  PDFViewer,
} from "./components";

function App() {
  // Global state for quotation
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
  });

  const [productService, setProductService] = useState({
    category: "",
    description: "",
    timeline: "",
    delivery: "Standard Delivery",
  });

  const [executive, setExecutive] = useState(null);

  const [financialSummary, setFinancialSummary] = useState({
    items: 0,
    subtotal: 0,
    tax: 0,
    total: 0,
  });

  const quotationData = {
    quotationNumber: "QT0002-2024",
    date: "2025-11-20",
    validUntil: "2025-12-20",
    status: "draft",
    customer,
    productService,
    executive,
    financialSummary,
    terms: {
      payment: "net30",
      warranty: "1 year",
      notes: "",
    },
  };

  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Quotation />} />
          <Route
            path="/customer-details"
            element={<CustomerDetails setCustomer={setCustomer} />}
          />
          <Route
            path="/products-services"
            element={<ProductServices setProductService={setProductService} />}
          />
          <Route
            path="/financial-investment"
            element={
              <FinancialInvestment setFinancialSummary={setFinancialSummary} />
            }
          />
          <Route
            path="/executive-assignment"
            element={<ExecutiveAssignment setExecutive={setExecutive} />}
          />
          <Route path="/create-executive" element={<CreateExecutive />} />
          <Route path="/executives" element={<Executives />} />
          <Route path="/executives" element={<Executives />} />
          <Route path="/quotation-details" element={<QuotationDetails />} />
          <Route path="/pdf-editor" element={<PDFLayoutBuilder />} />
          <Route path="/pdf-template" element={<PDFTemplate />} />

          <Route path="/pdf-viewer" element={<PDFViewer />} />
          <Route
            path="/final-quotation-summary"
            element={<FinalQuotationSummary {...quotationData} />}
          />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
