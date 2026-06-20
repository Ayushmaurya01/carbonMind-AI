import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';

// Common Components
import Navbar from './components/Navbar';

// Page Views
import LandingPage from './pages/LandingPage';
import { Login, SignUp, ForgotPassword } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import Calculator from './pages/Calculator';
import Coach from './pages/Coach';
import Challenges from './pages/Challenges';
import WeeklyReport from './pages/WeeklyReport';
import Leaderboard from './pages/Leaderboard';
import Resources from './pages/Resources';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();
  
  if (loading) return null; // Let the auth context finish checking
  
  return currentUser ? children : <Navigate to="/login" replace />;
};

// Anonymous Only Route Wrapper (prevent logged-in users from visiting login/signup pages)
const AnonymousRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();
  
  if (loading) return null;
  
  return !currentUser ? children : <Navigate to="/dashboard" replace />;
};

function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="global-spinner-screen">
        <div className="global-spinner-ring"></div>
        <span className="global-spinner-lbl animate-pulse-slow">Setting up eco platform...</span>
        <style>{`
          .global-spinner-screen {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background: var(--bg-dark);
            color: var(--text-primary);
            gap: 20px;
          }
          .global-spinner-ring {
            width: 60px;
            height: 60px;
            border: 4px solid rgba(255,255,255,0.05);
            border-top: 4px solid var(--accent-emerald);
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          .global-spinner-lbl {
            font-size: 0.95rem;
            font-weight: 500;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <Router>
      <div className="app-layout">
        <Navbar />
        <main className="main-content-area" id="main-content">
          <Routes>
            {/* Public Page */}
            <Route path="/" element={<LandingPage />} />
            
            {/* Anonymous Only Pages */}
            <Route path="/login" element={<AnonymousRoute><Login /></AnonymousRoute>} />
            <Route path="/signup" element={<AnonymousRoute><SignUp /></AnonymousRoute>} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            
            {/* Protected Pages */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/calculator" element={<ProtectedRoute><Calculator /></ProtectedRoute>} />
            <Route path="/coach" element={<ProtectedRoute><Coach /></ProtectedRoute>} />
            <Route path="/challenges" element={<ProtectedRoute><Challenges /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
            <Route path="/weekly-report" element={<ProtectedRoute><WeeklyReport /></ProtectedRoute>} />
            <Route path="/resources" element={<ProtectedRoute><Resources /></ProtectedRoute>} />
            
            {/* Catch-all Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppDataProvider>
        <AppContent />
      </AppDataProvider>
    </AuthProvider>
  );
}
