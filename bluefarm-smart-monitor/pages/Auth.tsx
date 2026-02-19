import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    state: '',
    region: '',
    primary_fish: 'Tilapia',
  });
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await authService.login(formData.phone, formData.password);
      } else {
        await authService.register({
          name: formData.name,
          phone: formData.phone,
          password: formData.password,
          state: formData.state,
          region: formData.region,
          primary_fish: formData.primary_fish,
        });
      }

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#f8fafc] z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <div className="max-w-md w-full animate-fadeIn">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-teal-500 rounded-2xl flex items-center justify-center text-white text-3xl shadow-xl shadow-teal-500/30 mx-auto mb-4">
            <i className="fas fa-water"></i>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800">BlueFarm</h1>
          <p className="text-slate-500 mt-2">Smart Aquaculture Management</p>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
          <div className="flex bg-slate-50 p-1 rounded-2xl mb-8">
            <button
              onClick={() => setIsLogin(true)}
              type="button"
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-400'}`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              type="button"
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-400'}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <>
                <input
                  required
                  type="text"
                  placeholder="Full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
                />
                <input
                  required
                  type="text"
                  placeholder="State"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
                />
                <input
                  required
                  type="text"
                  placeholder="Region"
                  value={formData.region}
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
                />
              </>
            )}

            <input
              required
              type="tel"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
            />

            <input
              required
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
            />

            {!isLogin && (
              <select
                value={formData.primary_fish}
                onChange={(e) => setFormData({ ...formData, primary_fish: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
              >
                <option>Tilapia</option>
                <option>Catfish</option>
                <option>Carp</option>
                <option>Shrimp</option>
              </select>
            )}

            {error && <p className="text-sm text-rose-600 font-medium">{error}</p>}

            <button
              disabled={loading}
              className="w-full bg-teal-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-teal-500/30 hover:bg-teal-600 transition-all disabled:opacity-70"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In to Dashboard' : 'Create Farmer Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Auth;
