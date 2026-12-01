import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import LandingPage from './pages/Landingpage';
import AuthPage from './pages/AuthPage';
import BusinessDashboard from './pages/BusinessDashboard';
import NgoDashboard from './pages/NgoDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Footer from './components/Footer';
import { Utensils } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#F8F9F4]">
        {/* Top Navbar */}
        <nav className="bg-[#F8F9F4]/95 backdrop-blur-xs sticky top-0 z-50 border-b border-slate-200/70 px-6 py-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold text-[#1B4332]">
              <span className="w-9 h-9 rounded-full bg-[#2E6F40] text-white flex items-center justify-center">
                <Utensils className="w-5 h-5" />
              </span>
              Save a Plate
            </Link>

            <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
              <Link to="/" className="text-[#1B4332] font-semibold">Home</Link>
              <a href="/#how-it-works" className="hover:text-[#1B4332]">How It Works</a>
              <a href="/#for-businesses" className="hover:text-[#1B4332]">For Businesses</a>
              <a href="/#for-ngos" className="hover:text-[#1B4332]">For NGOs</a>
              <a href="/#impact" className="hover:text-[#1B4332]">Impact</a>
              <a href="/#about" className="hover:text-[#1B4332]">About</a>
            </div>

            <div className="flex items-center gap-3 text-sm font-semibold">
              {!user ? (
                <>
                  <Link
                    to="/auth?mode=login"
                    className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/auth?mode=register"
                    className="px-4 py-2 rounded-xl bg-[#2E6F40] text-white hover:bg-[#235631] transition"
                  >
                    Get Started
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to={user.role === 'business' ? '/business' : user.role === 'ngo' ? '/ngo' : '/admin'}
                    className="px-3.5 py-2 rounded-xl bg-[#EEF3E7] text-[#1B4332] hover:bg-[#DCE6D0] transition"
                  >
                    Dashboard ({user.organization_name})
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage setUser={setUser} />} />
            <Route
              path="/business"
              element={user?.role === 'business' ? <BusinessDashboard /> : <Navigate to="/auth" />}
            />
            <Route
              path="/ngo"
              element={user?.role === 'ngo' ? <NgoDashboard /> : <Navigate to="/auth" />}
            />
            <Route
              path="/admin"
              element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/auth" />}
            />
            <Route path="*" element={<LandingPage />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}