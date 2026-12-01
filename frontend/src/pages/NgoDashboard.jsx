import { useEffect, useState } from 'react';
import api from '../api';
import { playSoothingChime } from '../utils/sound';
import {
  Users,
  MapPin,
  Clock,
  CheckCircle2,
  PackageOpen,
  HeartHandshake,
  Utensils,
  ShieldCheck,
  Truck,
  AlertCircle,
} from 'lucide-react';

export default function NgoDashboard() {
  const [userProfile, setUserProfile] = useState(() =>
    JSON.parse(localStorage.getItem('user') || '{}')
  );
  const [activeTab, setActiveTab] = useState('available');
  const [availableFood, setAvailableFood] = useState([]);
  const [myPickups, setMyPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const [donationsRes, meRes] = await Promise.all([
        api.get('/donations'),
        api.get('/auth/me').catch((err) => { console.error('ME ERROR:', err.response?.status, err.response?.data); return null; }),
      ]);

      if (meRes?.data) {
        setUserProfile(meRes.data);
        localStorage.setItem('user', JSON.stringify(meRes.data));
      }

      const all = donationsRes.data || [];
      setAvailableFood(all.filter((d) => d.status === 'available'));
      setMyPickups(all.filter((d) => d.status !== 'available'));
    } catch {
      // Handle quietly
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleClaim = async (donationId, foodTitle) => {
    setBannerMsg('');
    setErrorMsg('');
    try {
      await api.patch(`/donations/${donationId}/accept`);
      playSoothingChime();
      setBannerMsg(
        `Pickup accepted for "${foodTitle}"! Head to "My Active & Past Pickups" to confirm delivery.`
      );
      fetchListings();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not accept this pickup.');
    }
  };

  const handleConfirmDelivery = async (donationId, foodTitle) => {
    setBannerMsg('');
    setErrorMsg('');
    try {
      await api.patch(`/donations/${donationId}/complete`);
      playSoothingChime();
      setBannerMsg(`Delivery confirmed for "${foodTitle}"! Impact stats updated.`);
      fetchListings();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not complete pickup.');
    }
  };

  const completedDeliveries = myPickups.filter((d) => d.status === 'completed');
  const totalKgRescued = round2(
    completedDeliveries.reduce((sum, d) => sum + (d.quantity_kg || 0), 0)
  );
  const totalMealsServed = Math.round(totalKgRescued * 2.5);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 text-slate-800">
      <div className="bg-[#F5EBE0] rounded-3xl p-6 md:p-8 border border-[#E6D5C3] shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8C5319] bg-white px-3 py-1 rounded-full">
              <Users className="w-3.5 h-3.5" /> NGO & Food Rescue Portal
            </span>

            {userProfile.is_verified ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6F40] bg-[#EEF3E7] px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Collector
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" /> Awaiting Admin Verification
              </span>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold text-[#3D2610]">
            Welcome, {userProfile.organization_name || 'Partner NGO'}
          </h1>
          <p className="text-sm text-slate-700">
            Browse real-time surplus meals posted by local restaurants and coordinate community pickups.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-white/90 p-4 rounded-2xl border border-[#DFC7AE] shrink-0">
          <div className="px-3">
            <p className="text-[11px] font-bold uppercase text-[#8C5319]">You Rescued</p>
            <p className="text-xl font-extrabold text-[#3D2610]">{totalKgRescued} kg</p>
          </div>
          <div className="px-3 border-l border-[#E6D5C3]">
            <p className="text-[11px] font-bold uppercase text-[#2E6F40]">Meals Served</p>
            <p className="text-xl font-extrabold text-[#1B4332]">{totalMealsServed}</p>
          </div>
        </div>
      </div>

      {!userProfile.is_verified && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-5 py-3.5 rounded-2xl text-sm font-medium flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-amber-600 shrink-0" />
          Your NGO registration is currently under review by the Save a Plate Admin. Once approved, click <strong>↻ Refresh Feed</strong> to unlock pickup claims.
        </div>
      )}

      {bannerMsg && (
        <div className="bg-[#EEF3E7] border border-[#BFD1B0] text-[#1B4332] px-5 py-3.5 rounded-2xl text-sm font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-[#2E6F40] shrink-0" />
          {bannerMsg}
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-5 py-3.5 rounded-2xl text-sm font-semibold flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
          <button
            onClick={() => setActiveTab('available')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-200 cursor-pointer ${
              activeTab === 'available'
                ? 'bg-[#8C5319] text-white shadow-xs'
                : 'text-slate-600 hover:bg-[#F8F9F4]'
            }`}
          >
            <Utensils className="w-4 h-4" />
            Available Surplus ({availableFood.length})
          </button>

          <button
            onClick={() => setActiveTab('pickups')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-200 cursor-pointer ${
              activeTab === 'pickups'
                ? 'bg-[#2E6F40] text-white shadow-xs'
                : 'text-slate-600 hover:bg-[#F8F9F4]'
            }`}
          >
            <Truck className="w-4 h-4" />
            My Active & Past Pickups ({myPickups.length})
          </button>
        </div>

        <button
          onClick={fetchListings}
          className="text-xs font-bold text-[#2E6F40] hover:underline px-3 py-2 cursor-pointer"
        >
          ↻ Refresh Feed
        </button>
      </div>

      {activeTab === 'available' && (
        <>
          {loading ? (
            <div className="bg-white rounded-3xl p-12 text-center text-sm text-slate-500 border border-slate-200">
              Checking local kitchens for available surplus food...
            </div>
          ) : availableFood.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-300 space-y-2">
              <PackageOpen className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-lg font-extrabold text-[#1B4332]">
                No Unclaimed Food Right Now
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                All current restaurant surplus has been claimed! Check back soon or refresh the feed.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableFood.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold bg-[#EEF3E7] text-[#2E6F40] px-2.5 py-1 rounded-full">
                        Fresh Surplus
                      </span>
                      <span className="text-xs font-extrabold text-[#8C5319] bg-[#F5EBE0] px-2.5 py-1 rounded-full">
                        {item.quantity_kg} kg • ~{Math.round(item.quantity_kg * 2.5)} meals
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-extrabold text-[#1B4332]">{item.food_title}</h3>
                      <p className="text-xs font-bold text-slate-600 mt-0.5">
                        From: {item.business_name}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                      <p className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#8C5319] shrink-0 mt-0.5" />
                        <span>{item.pickup_address || 'Local Partner Kitchen'}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#2E6F40] shrink-0" />
                        <span>Best Before: {item.expiry_time}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleClaim(item.id, item.food_title)}
                    className="mt-6 w-full bg-[#8C5319] hover:bg-[#704112] text-white font-bold py-3 rounded-xl text-sm shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <HeartHandshake className="w-4 h-4" /> Accept This Pickup
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'pickups' && (
        <div className="space-y-4">
          {myPickups.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-300 space-y-2">
              <Truck className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-lg font-extrabold text-[#1B4332]">No Pickups Claimed Yet</h3>
              <p className="text-sm text-slate-500">
                Switch to “Available Surplus” to accept your first food rescue pickup.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {myPickups.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">
                        {item.business_name}
                      </span>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full ${
                          item.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.status === 'completed' ? 'Completed ✓' : 'Pickup Accepted'}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-[#1B4332]">
                      {item.food_title} ({item.quantity_kg} kg)
                    </h3>

                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8C5319]" />
                      {item.pickup_address}
                    </p>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#2E6F40]" />
                      Best Before: {item.expiry_time}
                    </p>
                  </div>

                  {item.status === 'accepted' ? (
                    <button
                      onClick={() => handleConfirmDelivery(item.id, item.food_title)}
                      className="w-full bg-[#2E6F40] hover:bg-[#235631] text-white font-bold py-3 rounded-xl text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Confirm Food Picked Up & Distributed
                    </button>
                  ) : (
                    <div className="text-xs font-bold text-[#2E6F40] bg-[#EEF3E7] py-2.5 px-4 rounded-xl text-center">
                      Completed • ~{Math.round(item.quantity_kg * 2.5)} meals served to the community
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function round2(n) {
  return Math.round(n * 100) / 100;
}