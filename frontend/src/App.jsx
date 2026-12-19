import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './pages/Admin/AdminDashboard';
import Overview from './pages/Admin/sections/Overview';
import Bookings from './pages/Admin/sections/Bookings';
import Equipment from './pages/Admin/sections/Equipment';
import Scheduling from './pages/Admin/sections/Scheduling';
import Operators from './pages/Admin/sections/Operators';
import Farmers from './pages/Admin/sections/Farmers';
import Payments from './pages/Admin/sections/Payments';
import Maintenance from './pages/Admin/sections/Maintenance';
import Inventory from './pages/Admin/sections/Inventory';
import Diesel from './pages/Admin/sections/Diesel';
import Analytics from './pages/Admin/sections/Analytics';

function App() {
  return (
    <Routes>
      {/* Redirect root to Admin Dashboard */}
      <Route path="/" element={<Navigate to="/admin" replace />} />

      {/* Nested Admin Routes */}
      <Route path="/admin" element={<AdminDashboard />}>
        <Route index element={<Overview />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="equipment" element={<Equipment />} />
        <Route path="scheduling" element={<Scheduling />} />
        <Route path="operators" element={<Operators />} />
        <Route path="farmers" element={<Farmers />} />
        <Route path="payments" element={<Payments />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="diesel" element={<Diesel />} />
        <Route path="analytics" element={<Analytics />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export default App;
