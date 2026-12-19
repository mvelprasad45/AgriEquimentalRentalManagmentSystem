import React from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Tractor, ShieldCheck, HardHat, ArrowRight } from 'lucide-react';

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

import FarmerDashboard from './pages/Farmer/FarmerDashboard';
import OperatorDashboard from './pages/Operator/OperatorDashBoard';

function RoleSelectionHome() {
  const navigate = useNavigate();

  const roles = [
    {
      title: 'Farmer',
      description: 'Browse tractors & tools, request rentals by acre, and track bookings.',
      path: '/farmer',
      icon: Tractor,
    },
    {
      title: 'Admin',
      description: 'Approve bookings, assign fleet & crew, track diesel, maintenance & revenue.',
      path: '/admin',
      icon: ShieldCheck,
    },
    {
      title: 'Operator',
      description: 'View assigned field jobs, log engine hours, diesel & breakdowns.',
      path: '/operator',
      icon: HardHat,
    },
  ];

  return (
    <div className="role-home">
      <div className="role-home-window">
        <div className="role-home-header">
          <div className="role-badge-icon">
            <Tractor size={26} />
          </div>
          <h1>AgriRent — Equipment Rental System</h1>
          <p>Select your portal to continue</p>
        </div>

        <div className="role-cards-grid">
          {roles.map(({ title, description, path, icon: Icon }) => (
            <button
              key={path}
              type="button"
              className="role-card"
              onClick={() => navigate(path)}
            >
              <div className="role-card-icon">
                <Icon size={24} />
              </div>
              <h2>{title}</h2>
              <p>{description}</p>
              <span className="role-card-cta">
                Open {title} <ArrowRight size={15} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Home: Role Selection */}
      <Route path="/" element={<RoleSelectionHome />} />

      {/* Admin Module (nested routes) */}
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

      {/* Farmer Module */}
      <Route path="/farmer/*" element={<FarmerDashboard />} />

      {/* Operator Module */}
      <Route path="/operator/*" element={<OperatorDashboard />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
