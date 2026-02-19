import React from 'react';
import Navbar from '../components/Navbar';
import ProfileCard from '../components/ProfileCard';

const Profile: React.FC = () => {
  return (
    <div>
      <Navbar />
      <div className="p-4">
        <h2 className="text-2xl font-bold">Profile</h2>
        <ProfileCard name="Demo Farmer" phone="+911234567890" />
      </div>
    </div>
  );
};

export default Profile;
