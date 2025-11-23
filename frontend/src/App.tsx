// src/App.tsx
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
  PDFLayoutBuilder,
  PDFTemplate,
  PDFViewer,
} from "./components";

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Quotation />} />
          <Route path="/customer-details" element={<CustomerDetails />} />
          <Route path="/products-services" element={<ProductServices />} />
          <Route
            path="/financial-investment"
            element={<FinancialInvestment />}
          />
          <Route
            path="/executive-assignment"
            element={<ExecutiveAssignment />}
          />
          <Route path="/create-executive" element={<CreateExecutive />} />
          <Route path="/executives" element={<Executives />} />
          <Route path="/quotation-details" element={<QuotationDetails />} />

          <Route path="/pdf-editor" element={<PDFLayoutBuilder />} />
          <Route path="/pdf-template" element={<PDFTemplate />} />
          <Route path="/pdf-viewer" element={<PDFViewer />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
