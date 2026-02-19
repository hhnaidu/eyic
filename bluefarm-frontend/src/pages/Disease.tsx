import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import DiseaseCard from '../components/DiseaseCard';
import { useAuth } from '../context/AuthContext';

const Disease: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/');
  }, [user, navigate]);

  return (
    <div>
      <Navbar />
      <div className="p-4">
        <h2 className="text-2xl font-bold">Diseases</h2>
        <DiseaseCard name="Example Disease" description="Details about the disease." />
      </div>
    </div>
  );
};

export default Disease;
