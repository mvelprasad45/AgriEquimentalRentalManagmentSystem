import { Navigate, Route, Routes } from 'react-router-dom';
import FarmerDashboard from './pages/Farmer/FarmerDashboard';
import Overview from './pages/Farmer/sections/Overview';
import Profile from './pages/Farmer/sections/Profile';
import LandDetails from './pages/Farmer/sections/LandDetails';
import BrowseEquipment from './pages/Farmer/sections/BrowseEquipment';
import BookEquipment from './pages/Farmer/sections/BookEquipment';
import MyBookings from './pages/Farmer/sections/MyBookings';
import ToolRentals from './pages/Farmer/sections/ToolRentals';
import Bills from './pages/Farmer/sections/Bills';
import PaymentHistory from './pages/Farmer/sections/PaymentHistory';
import './App.css';

export default function App() {
  return (
    <Routes>
      <Route path="/farmer" element={<FarmerDashboard />}>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<Overview />} />
        <Route path="profile" element={<Profile />} />
        <Route path="land" element={<LandDetails />} />
        <Route path="equipment" element={<BrowseEquipment />} />
        <Route path="book" element={<BookEquipment />} />
        <Route path="bookings" element={<MyBookings />} />
        <Route path="tools" element={<ToolRentals />} />
        <Route path="bills" element={<Bills />} />
        <Route path="payments" element={<PaymentHistory />} />
      </Route>
      <Route path="*" element={<Navigate to="/farmer/overview" replace />} />
    </Routes>
  );
}
