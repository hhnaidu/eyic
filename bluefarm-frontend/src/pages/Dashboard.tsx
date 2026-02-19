import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  return (
    <div>
      <Navbar />
      <div className="p-4">
        <h2 className="text-2xl font-bold">Dashboard</h2>
        {user && <p>Welcome, {user.name}</p>}
        <p>Sensor data and charts will be displayed here.</p>
      </div>
    </div>
  );
};

export default Dashboard;
