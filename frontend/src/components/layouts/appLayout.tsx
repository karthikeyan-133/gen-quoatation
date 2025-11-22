// AppLayout.tsx
import React from "react";
import type { ReactNode } from "react";
import AppHeader from "./appHeader";

interface AppLayoutProps {
  children: ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <AppHeader />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-6">
        {children}
      </main>
    </div>
  );
};

export default AppLayout;
