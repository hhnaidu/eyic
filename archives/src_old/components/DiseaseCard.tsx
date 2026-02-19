import React from 'react';

interface DiseaseCardProps {
  name: string;
  description?: string;
}

const DiseaseCard: React.FC<DiseaseCardProps> = ({ name, description }) => {
  return (
    <div className="p-3 border rounded-md mb-2">
      <h3 className="font-bold">{name}</h3>
      {description && <p>{description}</p>}
    </div>
  );
};

export default DiseaseCard;
