import React from 'react';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const navigate = useNavigate();

  const handleDemo = () => {
    // in a real app you would handle auth and then redirect
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-4">BlueFarm Login</h1>
      <button
        onClick={handleDemo}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg"
      >
        Continue to Dashboard (demo)
      </button>
    </div>
  );
};

export default Login;
