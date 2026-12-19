import { Navigate, Route, Routes } from 'react-router-dom';
import OperatorDashboard from './pages/Operator/OperatorDashBoard';

export default function App() {
  return <Routes><Route path="/operator/*" element={<OperatorDashboard />} /><Route path="*" element={<Navigate to="/operator" replace />} /></Routes>;
}
