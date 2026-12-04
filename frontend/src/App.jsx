import React from "react";
import DashboardLayout from "./components/layout/DashboardLayout";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <DashboardLayout title="Operational Dashboard">
      <Dashboard />
    </DashboardLayout>
  );
}

export default App;
