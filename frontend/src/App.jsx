import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute, { dashboardForRole } from './components/ProtectedRoute';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Admin Module
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminOverview from './pages/Admin/sections/Overview';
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

// Farmer Module
import FarmerDashboard from './pages/Farmer/FarmerDashboard';
import FarmerOverview from './pages/Farmer/sections/Overview';
import FarmerProfile from './pages/Farmer/sections/Profile';
import LandDetails from './pages/Farmer/sections/LandDetails';
import BrowseEquipment from './pages/Farmer/sections/BrowseEquipment';
import BookEquipment from './pages/Farmer/sections/BookEquipment';
import MyBookings from './pages/Farmer/sections/MyBookings';
import ToolRentals from './pages/Farmer/sections/ToolRentals';
import Bills from './pages/Farmer/sections/Bills';
import PaymentHistory from './pages/Farmer/sections/PaymentHistory';

import OperatorDashboard from './pages/Operator/OperatorDashBoard';

function PublicRoute({ children }) {
  const { isAuthenticated, loading, role } = useAuth();
  if (loading) return <div className="auth-loading" role="status">Loading session…</div>;
  if (isAuthenticated) return <Navigate to={dashboardForRole(role)} replace />;
  return children;
}

function HomeRoute() {
  const { isAuthenticated, loading, role } = useAuth();
  if (loading) return <div className="auth-loading" role="status">Loading session…</div>;
  return <Navigate to={isAuthenticated ? dashboardForRole(role) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>}>
        <Route index element={<AdminOverview />} />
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

      <Route path="/farmer" element={<ProtectedRoute allowedRoles={['farmer']}><FarmerDashboard /></ProtectedRoute>}>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<FarmerOverview />} />
        <Route path="profile" element={<FarmerProfile />} />
        <Route path="land" element={<LandDetails />} />
        <Route path="equipment" element={<BrowseEquipment />} />
        <Route path="book" element={<BookEquipment />} />
        <Route path="bookings" element={<MyBookings />} />
        <Route path="tools" element={<ToolRentals />} />
        <Route path="bills" element={<Bills />} />
        <Route path="payments" element={<PaymentHistory />} />
      </Route>

      <Route path="/operator/*" element={<ProtectedRoute allowedRoles={['operator']}><OperatorDashboard /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
