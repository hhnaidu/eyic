import React from 'react';
import Navbar from '../components/Navbar';
import DiseaseCard from '../components/DiseaseCard';

const Disease: React.FC = () => {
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
