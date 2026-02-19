import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import { INITIAL_SENSORS } from './constants';
import SensorCard from './components/SensorCard';
import { authService } from './services/auth';
import { sensorAPI } from './services/api';
import { SensorData, SensorLatestResponse } from './types';

const Market = lazy(() => import('./pages/Market'));
const Diagnosis = lazy(() => import('./pages/Diagnosis'));
const AdvisorPage = lazy(() => import('./pages/AdvisorPage'));
const Generator = lazy(() => import('./pages/Generator'));
const Auth = lazy(() => import('./pages/Auth'));

const LoadingScreen = () => (
  <div className="fixed inset-0 bg-[#f8fafc] flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-medium text-sm">Initializing BlueFarm Systems...</p>
    </div>
  </div>
);

const ProtectedRoute = ({ children, ready }: { children: React.ReactNode; ready: boolean }) => {
  const isAuth = authService.isAuthenticated();
  const location = useLocation();

  if (!ready) {
    return <LoadingScreen />;
  }

  if (!isAuth) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const Dashboard: React.FC = () => {
  const [liveSensors, setLiveSensors] = useState<SensorLatestResponse[]>([]);

  useEffect(() => {
    let mounted = true;

    const loadSensors = async () => {
      try {
        const data = await sensorAPI.getLatest();
        if (mounted) {
          setLiveSensors(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (mounted) {
          setLiveSensors([]);
        }
      }
    };

    loadSensors();
    return () => {
      mounted = false;
    };
  }, []);

  const mergedSensors = useMemo<SensorData[]>(() => {
    const byId = new Map(liveSensors.map((sensor) => [sensor.id, sensor]));
    return INITIAL_SENSORS.map((sensor) => {
      const live = byId.get(sensor.id);
      if (!live) return sensor;
      return {
        ...sensor,
        value: live.value,
        unit: live.unit || sensor.unit,
        trend: live.trend?.length ? live.trend : sensor.trend,
      };
    });
  }, [liveSensors]);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-teal-600 font-bold text-xs uppercase tracking-widest mb-1">Overview</p>
          <h2 className="text-3xl font-extrabold text-slate-800">Your Pond Ecosystem</h2>
        </div>
        <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-medium text-slate-600">Live Sync Enabled</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {mergedSensors.map((sensor) => (
          <SensorCard key={sensor.id} data={sensor} />
        ))}
      </div>

      <div className="bg-teal-600 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-teal-500/20">
        <div className="relative z-10 max-w-2xl">
          <h3 className="text-2xl font-bold mb-2">Weekly Insight</h3>
          <p className="text-teal-50 opacity-90 leading-relaxed mb-6">
            Dashboard now uses live backend data with farmer-scoped sensor history. Continue adding readings to improve the trend quality and weekly recommendations.
          </p>
        </div>
        <i className="fas fa-fish absolute -bottom-8 -right-8 text-[12rem] opacity-10 rotate-12"></i>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      if (!authService.isAuthenticated()) {
        if (mounted) setReady(true);
        return;
      }

      try {
        await authService.getCurrentUser();
      } catch (err) {
        authService.logout();
      } finally {
        if (mounted) setReady(true);
      }
    };

    bootstrap();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route
            path="/"
            element={
              <ProtectedRoute ready={ready}>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/market"
            element={
              <ProtectedRoute ready={ready}>
                <Layout>
                  <Market />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/diagnosis"
            element={
              <ProtectedRoute ready={ready}>
                <Layout>
                  <Diagnosis />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/advisor"
            element={
              <ProtectedRoute ready={ready}>
                <Layout>
                  <AdvisorPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/generator"
            element={
              <ProtectedRoute ready={ready}>
                <Layout>
                  <Generator />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
