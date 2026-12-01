import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api';
import { playSoothingChime } from '../utils/sound';
import { Store, Users, CheckCircle2, ArrowRight, Utensils } from 'lucide-react';

export default function AuthPage({ setUser }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(searchParams.get('mode') !== 'login');
  const [form, setForm] = useState({
    role: searchParams.get('role') || 'business',
    name: '',
    organization_name: '',
    email: '',
    password: '',
    address: '',
    kitchen_size: 'medium',
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync mode/role if user clicks navbar links while already on /auth
  useEffect(() => {
    const mode = searchParams.get('mode');
    const role = searchParams.get('role');
    if (mode === 'login') setIsRegister(false);
    if (mode === 'register') setIsRegister(true);
    if (role === 'business' || role === 'ngo') {
      setForm((prev) => ({ ...prev, role }));
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isRegister) {
        await api.post('/auth/register', form);
        playSoothingChime();
        setSuccessMsg('Account created! Please sign in with your email and password.');
        setIsRegister(false);
      } else {
        const res = await api.post('/auth/login', {
          email: form.email,
          password: form.password,
        });

        // Save user info + chosen kitchen size locally for immediate Cold-Start scaling
        const loggedUser = {
          ...res.data.user,
          kitchen_size: form.kitchen_size,
        };
        localStorage.setItem('token', res.data.access_token);
        localStorage.setItem('user', JSON.stringify(loggedUser));
        setUser(loggedUser);
        playSoothingChime();

        const role = loggedUser.role;
        navigate(role === 'business' ? '/business' : role === 'ngo' ? '/ngo' : '/admin');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#F8F9F4] flex items-center justify-center px-4 py-12">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden grid lg:grid-cols-12">
        {/* Left Warm Community Panel */}
        <div className="lg:col-span-5 bg-[#243B2E] text-white p-8 md:p-10 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-emerald-200 font-bold text-sm">
              <Utensils className="w-4 h-4" /> Save a Plate Community
            </div>
            <h2 className="text-3xl font-extrabold leading-tight">
              {isRegister
                ? 'Join a Network That Values Every Meal.'
                : 'Welcome Back to Save a Plate.'}
            </h2>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              {form.role === 'ngo'
                ? 'Connect with local restaurants and kitchens to rescue fresh surplus meals and serve your community.'
                : 'Plan daily kitchen prep effortlessly and share surplus meals with verified local NGOs instead of trashing them.'}
            </p>
          </div>

          <div className="space-y-3 pt-8 border-t border-white/10 text-xs text-emerald-100/90">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              Free & simple for local eateries, cafés, and NGOs
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              No complex POS required—start by kitchen size or CSV
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              Verified food rescue pickups with live tracking
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 md:p-10">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-extrabold text-[#1B4332]">
              {isRegister ? 'Create Your Account' : 'Sign In'}
            </h1>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setSuccessMsg('');
              }}
              className="text-xs font-bold text-[#2E6F40] hover:underline"
            >
              {isRegister ? 'Already have an account? Log In' : 'Need an account? Sign Up'}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-5">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-[#EEF3E7] border border-[#BFD1B0] text-[#1B4332] px-4 py-3 rounded-xl text-sm mb-5 font-medium">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Visual Role Switcher (Only on Register) */}
            {isRegister && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  I am joining as a...
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, role: 'business' })}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all duration-200 flex items-center gap-3 ${
                      form.role === 'business'
                        ? 'border-[#2E6F40] bg-[#EEF3E7] text-[#1B4332]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <Store className="w-5 h-5 shrink-0 text-[#2E6F40]" />
                    <div>
                      <p className="text-sm font-bold">Restaurant / Eatery</p>
                      <p className="text-[11px] opacity-80">Predict & donate food</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, role: 'ngo' })}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all duration-200 flex items-center gap-3 ${
                      form.role === 'ngo'
                        ? 'border-[#8C5319] bg-[#F5EBE0] text-[#3D2610]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <Users className="w-5 h-5 shrink-0 text-[#8C5319]" />
                    <div>
                      <p className="text-sm font-bold">NGO / Food Rescue</p>
                      <p className="text-[11px] opacity-80">Collect & distribute</p>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {isRegister && (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Your Name
                    </label>
                    <input
                      required
                      placeholder="e.g., Aarav Sharma"
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2E6F40]"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {form.role === 'ngo' ? 'NGO / Organization Name' : 'Restaurant / Kitchen Name'}
                    </label>
                    <input
                      required
                      placeholder={form.role === 'ngo' ? 'e.g., Robin Hood Army Chapter' : 'e.g., Spice Garden Kitchen'}
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2E6F40]"
                      value={form.organization_name}
                      onChange={(e) => setForm({ ...form, organization_name: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {form.role === 'ngo' ? 'Base Area / Office Address' : 'Pickup Address (for NGO Volunteers)'}
                  </label>
                  <input
                    required
                    placeholder="e.g., Sarabha Nagar Main Market, Ludhiana"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2E6F40]"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>

                {/* Inclusive Cold-Start Kitchen Size Selector for Restaurants */}
                {form.role === 'business' && (
                  <div className="bg-[#F8F9F4] p-3.5 rounded-2xl border border-slate-200">
                    <label className="block text-xs font-bold text-[#1B4332] mb-1">
                      Typical Daily Kitchen Scale (No spreadsheet needed to start!)
                    </label>
                    <select
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-[#2E6F40]"
                      value={form.kitchen_size}
                      onChange={(e) => setForm({ ...form, kitchen_size: e.target.value })}
                    >
                      <option value="small">Small Eatery / Dhaba / Café (~30–40 kg/day)</option>
                      <option value="medium">Medium Restaurant (~75–90 kg/day)</option>
                      <option value="large">Large Kitchen / Banquet (~160–200 kg/day)</option>
                    </select>
                  </div>
                )}
              </>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2E6F40]"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2E6F40]"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full mt-2 py-3.5 rounded-xl font-bold text-white shadow-sm hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 ${
                isRegister && form.role === 'ngo'
                  ? 'bg-[#8C5319] hover:bg-[#704112]'
                  : 'bg-[#2E6F40] hover:bg-[#235631]'
              }`}
            >
              {loading
                ? 'Please wait...'
                : isRegister
                ? 'Create Account'
                : 'Sign In to Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}