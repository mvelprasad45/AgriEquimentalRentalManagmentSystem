import React from 'react';
import { Link } from 'react-router-dom';
import { Tractor, ArrowLeft } from 'lucide-react';

function FarmerDashboard() {
  return (
    <div className="role-home">
      <div className="role-home-window">
        <div className="role-home-header">
          <div className="role-badge-icon">
            <Tractor size={24} />
          </div>
          <h1>Farmer Portal</h1>
          <p>
            Farmer dashboard module is ready to be connected. Book tractors, harvesters,
            and small tools for your farm in acres.
          </p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to Role Selection
          </Link>
        </div>
      </div>
    </div>
  );
}

export default FarmerDashboard;
