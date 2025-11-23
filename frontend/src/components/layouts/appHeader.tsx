import { NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useQuotationDraft } from "../../context/quotationContext.tsx"; // ✅ ADD THIS

export default function AppHeader() {
  const [open, setOpen] = useState(false);

  const { resetDraft } = useQuotationDraft(); // ✅ Access resetDraft

  const linkClasses = (isActive: boolean) =>
    `hover:text-gray-300 ${isActive ? "text-teal-300 font-semibold" : ""}`;

  const handleNewQuotation = () => {
    localStorage.clear(); // ✅ clear everything
    resetDraft(); // ✅ reset context state
  };

  return (
    <header className="bg-teal-700 text-white shadow">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <NavLink
          to="/"
          onClick={handleNewQuotation} // ✅ clear data when clicking title
          className="text-xl md:text-2xl font-semibold tracking-wide"
        >
          Quotation Generator
        </NavLink>

        {/* DESKTOP MENU */}
        <nav className="hidden md:flex space-x-8 text-sm font-medium">
          <NavLink
            to="/"
            className={({ isActive }) => linkClasses(isActive)}
            onClick={handleNewQuotation} // ✅ clear when clicking Create Quotation
          >
            New Quotation
          </NavLink>

          <NavLink
            to="/executives"
            className={({ isActive }) => linkClasses(isActive)}
          >
            Create Executives
          </NavLink>

          <NavLink
            to="/pdf-template"
            className={({ isActive }) => linkClasses(isActive)}
          >
            PDF Template
          </NavLink>

          <NavLink
            to="/quotation-details"
            className={({ isActive }) => linkClasses(isActive)}
          >
            All Quotations
          </NavLink>
        </nav>

        {/* MOBILE MENU TOGGLE */}
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      {open && (
        <div className="md:hidden bg-teal-800 text-white px-6 pb-4 space-y-3">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `block py-2 border-b border-teal-600 ${
                isActive ? "text-teal-300 font-semibold" : ""
              }`
            }
            onClick={() => {
              handleNewQuotation(); // ✅ clear on mobile
              setOpen(false);
            }}
          >
            New Quotation
          </NavLink>

          <NavLink
            to="/executives"
            className={({ isActive }) =>
              `block py-2 border-b border-teal-600 ${
                isActive ? "text-teal-300 font-semibold" : ""
              }`
            }
            onClick={() => setOpen(false)}
          >
            Create Executives
          </NavLink>

          <NavLink
            to="/pdf-template"
            className={({ isActive }) =>
              `block py-2 border-b border-teal-600 ${
                isActive ? "text-teal-300 font-semibold" : ""
              }`
            }
            onClick={() => setOpen(false)}
          >
            PDF Template
          </NavLink>

          <NavLink
            to="/quotation-details"
            className={({ isActive }) =>
              `block py-2 ${isActive ? "text-teal-300 font-semibold" : ""}`
            }
            onClick={() => setOpen(false)}
          >
            All Quotations
          </NavLink>
        </div>
      )}
    </header>
  );
}
