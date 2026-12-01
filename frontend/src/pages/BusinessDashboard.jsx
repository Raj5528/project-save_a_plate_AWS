import { useEffect, useState } from 'react';
import api from '../api';
import { playSoothingChime } from '../utils/sound';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  HeartHandshake,
  BarChart3,
  Upload,
  Download,
  CheckCircle2,
  Clock,
  Sparkles,
  PackageCheck,
  Store,
} from 'lucide-react';

export default function BusinessDashboard() {
  const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const [activeTab, setActiveTab] = useState('donate');

  // --- DONATION STATE ---
  const [donations, setDonations] = useState([]);
  const [loadingDonations, setLoadingDonations] = useState(false);
  const [donationForm, setDonationForm] = useState({
    food_title: '',
    quantity_kg: '',
    expiry_time: 'Tonight, 10:30 PM',
    pickup_address: savedUser.address || '',
  });
  const [donationSuccess, setDonationSuccess] = useState('');

  // --- PREDICTION & COLD-START STATE ---
  const [kitchenSize, setKitchenSize] = useState(savedUser.kitchen_size || 'medium');
  const [forecast, setForecast] = useState([]);
  const [weeklyTotal, setWeeklyTotal] = useState(0);
  const [dataSource, setDataSource] = useState('baseline_template');
  const [uploadStatus, setUploadStatus] = useState('');
  const [loadingForecast, setLoadingForecast] = useState(false);

  const fetchDonations = async () => {
    setLoadingDonations(true);
    try {
      const res = await api.get('/donations');
      setDonations(res.data || []);
    } catch {
      // Handle quietly if empty
    } finally {
      setLoadingDonations(false);
    }
  };

  const fetchForecast = async (selectedScale = kitchenSize) => {
    setLoadingForecast(true);
    try {
      const next7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i + 1);
        const dayOfWeek = d.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        return {
          date: d.toISOString().split('T')[0],
          promo_active: isWeekend ? 1 : 0,
          temp_c: 26,
          is_rainy: 0,
          is_holiday: isWeekend ? 1 : 0,
          confirmed_bookings: isWeekend ? 28 : 14,
        };
      });

      const res = await api.post('/forecast/predict', {
        days: next7Days,
        kitchen_size: selectedScale,
      });

      setForecast(res.data.forecast || []);
      setWeeklyTotal(res.data.weekly_total_prep_kg || 0);
      setDataSource(res.data.data_source || 'baseline_template');
    } catch {
      // Handle quietly
    } finally {
      setLoadingForecast(false);
    }
  };

  useEffect(() => {
    fetchDonations();
    fetchForecast(kitchenSize);
  }, []);

  const handleCreateDonation = async (e) => {
    e.preventDefault();
    setDonationSuccess('');
    try {
      const qty = parseFloat(donationForm.quantity_kg);
      await api.post('/donations', {
        food_title: donationForm.food_title,
        quantity_kg: qty,
        expiry_time: donationForm.expiry_time,
        ...(donationForm.pickup_address ? { pickup_address: donationForm.pickup_address } : {}),
      });
      playSoothingChime();
      setDonationSuccess('Surplus food listed! Nearby verified NGOs can now claim this pickup.');
      setDonationForm({
        food_title: '',
        quantity_kg: '',
        expiry_time: 'Tonight, 10:30 PM',
        pickup_address: savedUser.address || '',
      });
      fetchDonations();
    } catch (err) {
      alert(err.response?.data?.error || 'Could not post donation. Please try again.');
    }
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setUploadStatus('Uploading your past kitchen records...');

    try {
      const res = await api.post('/forecast/upload-csv', formData);
      playSoothingChime();
      setUploadStatus(res.data.message);
      fetchForecast(kitchenSize);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.msg ||
        'Upload failed. Please check your file columns.';
      setUploadStatus(msg);
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadSample = async () => {
    try {
      const res = await api.get('/forecast/sample-csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'sample_30day_kitchen_history.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      alert('Could not download sample CSV. Ensure backend is running.');
    }
  };

  const tomorrowSurplus = forecast[0]?.predicted_leftover_kg || 6;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 text-slate-800">
      {/* Top Welcome & Mode Switcher Header */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E6F40] bg-[#EEF3E7] px-3 py-1 rounded-full">
            <Store className="w-3.5 h-3.5" /> Restaurant & Kitchen Portal
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1B4332]">
            Welcome, {savedUser.organization_name || 'Partner Kitchen'}
          </h1>
          <p className="text-sm text-slate-500">
            Share safe surplus meals with local NGOs or check simple daily cooking estimates.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-[#F8F9F4] p-2 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab('donate')}
            className={`px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
              activeTab === 'donate'
                ? 'bg-[#8C5319] text-white shadow-xs'
                : 'text-slate-600 hover:bg-white'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            Donate Surplus Food
          </button>

          <button
            onClick={() => setActiveTab('predict')}
            className={`px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 ${
              activeTab === 'predict'
                ? 'bg-[#2E6F40] text-white shadow-xs'
                : 'text-slate-600 hover:bg-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Predict & Prevent
          </button>
        </div>
      </div>

      {/* TAB 1: DONATE SURPLUS FOOD */}
      {activeTab === 'donate' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-[#F5EBE0]/60 border border-[#E6D5C3] rounded-3xl p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-[#3D2610]">
                  List Excess Food for NGO Pickup
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Takes less than 30 seconds. Verified NGOs nearby will see it immediately.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setDonationForm({
                    ...donationForm,
                    food_title: 'Fresh Veg Thali & Rice Boxes',
                    quantity_kg: String(tomorrowSurplus),
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-white text-[#8C5319] border border-[#DFC7AE] px-3 py-2 rounded-xl hover:bg-[#F5EBE0] transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Auto-fill AI Est. ({tomorrowSurplus} kg)
              </button>
            </div>

            {donationSuccess && (
              <div className="bg-white border border-emerald-300 text-[#1B4332] px-4 py-3 rounded-2xl text-sm font-medium mb-5 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#2E6F40] shrink-0" />
                {donationSuccess}
              </div>
            )}

            <form onSubmit={handleCreateDonation} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#3D2610] mb-1">
                  What food is available?
                </label>
                <input
                  required
                  placeholder="e.g., Dal Makhani, Jeera Rice & Rotis (Packed)"
                  className="w-full bg-white border border-[#DFC7AE] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#8C5319]"
                  value={donationForm.food_title}
                  onChange={(e) =>
                    setDonationForm({ ...donationForm, food_title: e.target.value })
                  }
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3D2610] mb-1">
                    Approx. Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    placeholder="e.g., 12"
                    className="w-full bg-white border border-[#DFC7AE] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#8C5319]"
                    value={donationForm.quantity_kg}
                    onChange={(e) =>
                      setDonationForm({ ...donationForm, quantity_kg: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3D2610] mb-1">
                    Best Before / Pickup By
                  </label>
                  <input
                    required
                    placeholder="e.g., Tonight, 10:30 PM"
                    className="w-full bg-white border border-[#DFC7AE] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#8C5319]"
                    value={donationForm.expiry_time}
                    onChange={(e) =>
                      setDonationForm({ ...donationForm, expiry_time: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3D2610] mb-1">
                  Pickup Address
                </label>
                <input
                  required
                  placeholder="Kitchen address for volunteer pickup"
                  className="w-full bg-white border border-[#DFC7AE] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#8C5319]"
                  value={donationForm.pickup_address}
                  onChange={(e) =>
                    setDonationForm({ ...donationForm, pickup_address: e.target.value })
                  }
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#8C5319] hover:bg-[#704112] text-white font-bold py-3.5 rounded-xl shadow-sm hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <HeartHandshake className="w-5 h-5" /> Publish Surplus Food for NGOs
              </button>
            </form>
          </div>
          
          <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl p-6 md:p-8 flex flex-col">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-extrabold text-[#1B4332] mb-1">
                  Your Recent Food Listings
                </h2>
                <p className="text-xs text-slate-500">
                  Live updates when an NGO claims and collects your surplus food.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchDonations}
                disabled={loadingDonations}
                className="text-xs font-bold text-[#2E6F40] hover:underline px-2.5 py-1.5 rounded-xl hover:bg-[#EEF3E7] transition shrink-0 cursor-pointer disabled:opacity-50"
              >
                {loadingDonations ? 'Refreshing...' : '↻ Refresh'}
              </button>
            </div>

            {donations.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#F8F9F4] rounded-2xl border border-dashed border-slate-300">
                <PackageCheck className="w-10 h-10 text-slate-400 mb-2" />
                <p className="text-sm font-bold text-slate-700">No surplus listings yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Whenever you have extra safe food, post it on the left and local NGOs will be notified.
                </p>
              </div>
            ) : (
              <div className="space-y-3 overflow-y-auto max-h-[460px] pr-1">
                {donations.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-[#F8F9F4] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-[#1B4332]">{d.food_title}</h3>
                        <p className="text-xs text-slate-500">
                          {d.quantity_kg} kg (~{Math.round(d.quantity_kg * 2.5)} meals) • By {d.expiry_time}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                          d.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : d.status === 'accepted'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {d.status === 'completed'
                          ? 'Completed ✓'
                          : d.status === 'accepted'
                          ? 'NGO Accepted'
                          : 'Waiting for NGO'}
                      </span>
                    </div>

                    {d.ngo_name && (
                      <p className="text-xs font-medium text-[#8C5319] flex items-center gap-1.5 pt-1 border-t border-slate-200/80">
                        <Clock className="w-3.5 h-3.5" /> Collector: {d.ngo_name}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PREDICT & PREVENT WASTE */}
      {activeTab === 'predict' && (
        <div className="space-y-8">
          <div className="bg-[#EEF3E7] border border-[#DCE6D0] rounded-3xl p-6 md:p-8 grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-2">
              <span className="inline-block bg-white text-[#2E6F40] text-xs font-bold px-3 py-1 rounded-full">
                {dataSource === 'restaurant_custom_data'
                  ? '✓ Using Your Uploaded Monthly Records'
                  : '✓ Instant Kitchen-Scale Mode Active'}
              </span>
              <h2 className="text-xl font-extrabold text-[#1B4332]">
                How Should We Estimate Your Daily Food?
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Don’t have a month of computer data yet? Just pick your kitchen size below. Have past Excel/CSV logs? Upload them anytime for custom predictions.
              </p>
            </div>

            <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-[#DCE6D0] space-y-2">
                <label className="block text-xs font-bold text-[#1B4332]">
                  Option 1: Quick Kitchen Size
                </label>
                <select
                  value={kitchenSize}
                  onChange={(e) => {
                    setKitchenSize(e.target.value);
                    fetchForecast(e.target.value);
                  }}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#2E6F40]"
                >
                  <option value="small">Small Eatery / Dhaba (~35 kg/day)</option>
                  <option value="medium">Medium Restaurant (~80 kg/day)</option>
                  <option value="large">Large Kitchen / Buffet (~180 kg/day)</option>
                </select>
                <p className="text-[11px] text-slate-500">
                  Works on Day 1 with zero spreadsheets.
                </p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-[#DCE6D0] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#1B4332]">
                    Option 2: Upload CSV / Excel
                  </label>
                  <button
                    type="button"
                    onClick={handleDownloadSample}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E6F40] hover:underline"
                  >
                    <Download className="w-3 h-3" /> Sample CSV
                  </button>
                </div>

                <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 bg-[#2E6F40] hover:bg-[#235631] text-white text-xs font-bold py-2 px-3 rounded-xl transition">
                  <Upload className="w-3.5 h-3.5" /> Upload Monthly File
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleCsvUpload}
                    className="hidden"
                  />
                </label>

                <p className="text-[11px] text-slate-500">
                  {uploadStatus || 'Accepts .csv or .xlsx kitchen logs.'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 md:p-8 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl font-extrabold text-[#1B4332]">
                  Next 7 Days: How Much Food to Cook
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Simple comparison between expected customer demand and safe recommended kitchen prep.
                </p>
              </div>

              <div className="bg-[#EEF3E7] px-4 py-2.5 rounded-2xl text-right">
                <p className="text-[11px] font-bold uppercase text-[#2E6F40]">
                  Recommended Weekly Prep
                </p>
                <p className="text-xl font-extrabold text-[#1B4332]">{weeklyTotal} kg</p>
              </div>
            </div>

            {loadingForecast ? (
              <div className="h-72 flex items-center justify-center text-sm text-slate-500">
                Calculating your 7-day kitchen guide...
              </div>
            ) : (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={forecast} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="day_name" tick={{ fontSize: 12, fill: '#334155' }} />
                    <YAxis unit=" kg" tick={{ fontSize: 12, fill: '#334155' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '14px',
                        border: '1px solid #CBD5E1',
                        fontSize: '13px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '10px' }} />
                    <Bar
                      dataKey="predicted_used_kg"
                      name="Expected Customer Demand (kg)"
                      fill="#2E6F40"
                      radius={[8, 8, 0, 0]}
                    />
                    <Bar
                      dataKey="recommended_prep_kg"
                      name="Safe Amount to Cook (kg)"
                      fill="#D8B892"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-6 pt-6 border-t border-slate-100">
              {forecast.map((day) => (
                <div
                  key={day.date}
                  className="bg-[#F8F9F4] rounded-2xl p-3.5 border border-slate-200/70 text-center"
                >
                  <p className="text-xs font-extrabold text-[#1B4332]">
                    {day.day_name.slice(0, 3)}
                  </p>
                  <p className="text-[11px] text-slate-400 mb-2">{day.date.slice(5)}</p>
                  <p className="text-sm font-extrabold text-[#2E6F40]">
                    Cook {day.recommended_prep_kg} kg
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Est. surplus: {day.predicted_leftover_kg} kg
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}