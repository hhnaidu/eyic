import React from 'react';

interface ProfileCardProps {
  name?: string;
  phone?: string;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ name, phone }) => {
  return (
    <div className="p-4 border rounded-lg shadow-sm">
      <p><strong>Name:</strong> {name || 'N/A'}</p>
      <p><strong>Phone:</strong> {phone || 'N/A'}</p>
    </div>
  );
};

export default ProfileCard;
