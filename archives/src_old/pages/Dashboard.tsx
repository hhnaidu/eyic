import React from 'react';
import Navbar from '../components/Navbar';

const Dashboard: React.FC = () => {
  return (
    <div>
      <Navbar />
      <div className="p-4">
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p>Sensor data and charts will be displayed here.</p>
      </div>
    </div>
  );
};

export default Dashboard;
