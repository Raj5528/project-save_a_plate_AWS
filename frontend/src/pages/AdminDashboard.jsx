import { useEffect, useState } from 'react';
import api from '../api';
import { playSoothingChime } from '../utils/sound';
import {
  ShieldCheck,
  Users,
  Store,
  CheckCircle2,
  Clock,
  Utensils,
  Award,
  Search,
  Trash2,
  AlertTriangle,
  X,
} from 'lucide-react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('partners'); // 'partners' | 'donations'
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [impact, setImpact] = useState({
    total_food_rescued_kg: 0,
    estimated_meals_provided: 0,
    co2_emissions_prevented_kg: 0,
    completed_pickups: 0,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusBanner, setStatusBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Custom Delete Confirmation Modal state
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name, role }
  const [deleting, setDeleting] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [impactRes, usersRes, donationsRes] = await Promise.all([
        api.get('/donations/impact'),
        api.get('/auth/users').catch(() => ({ data: [] })),
        api.get('/donations').catch(() => ({ data: [] })),
      ]);

      setImpact(impactRes.data || {});
      setUsers(usersRes.data || []);
      setDonations(donationsRes.data || []);
    } catch {
      // Handle quietly
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleVerify = async (userId, orgName) => {
    setStatusBanner('');
    setErrorBanner('');
    try {
      const res = await api.patch(`/auth/verify/${userId}`);
      playSoothingChime();
      setStatusBanner(
        res.data?.message || `Verification status updated for "${orgName}".`
      );
      fetchAdminData();
    } catch (err) {
      setErrorBanner(
        err.response?.data?.error || 'Could not update verification status.'
      );
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setStatusBanner('');
    setErrorBanner('');
    try {
      const res = await api.delete(`/auth/users/${deleteTarget.id}`);
      playSoothingChime();
      setStatusBanner(
        res.data?.message || `User "${deleteTarget.name}" deleted successfully.`
      );
      setDeleteTarget(null);
      fetchAdminData();
    } catch (err) {
      setErrorBanner(err.response?.data?.error || 'Could not delete user.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.organization_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 text-slate-800">
      {/* Top Admin Command Header */}
      <div className="bg-[#1B4332] text-white rounded-3xl p-6 md:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200 bg-white/10 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Platform Governance & Trust
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold">
            Save a Plate Admin Console
          </h1>
          <p className="text-sm text-emerald-100/80">
            Verify partner NGOs and kitchens, audit food safety pickups, and monitor community impact.
          </p>
        </div>

        {/* 4 Live Platform Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/15">
          <div className="px-2">
            <p className="text-[11px] text-emerald-200 uppercase font-bold">Food Rescued</p>
            <p className="text-xl font-extrabold text-white">
              {impact.total_food_rescued_kg || 0} kg
            </p>
          </div>
          <div className="px-2 border-l border-white/15">
            <p className="text-[11px] text-emerald-200 uppercase font-bold">Meals Served</p>
            <p className="text-xl font-extrabold text-white">
              {impact.estimated_meals_provided || 0}
            </p>
          </div>
          <div className="px-2 border-l border-white/15">
            <p className="text-[11px] text-emerald-200 uppercase font-bold">CO₂ Saved</p>
            <p className="text-xl font-extrabold text-white">
              {impact.co2_emissions_prevented_kg || 0} kg
            </p>
          </div>
          <div className="px-2 border-l border-white/15">
            <p className="text-[11px] text-emerald-200 uppercase font-bold">Pickups Done</p>
            <p className="text-xl font-extrabold text-white">
              {impact.completed_pickups || 0}
            </p>
          </div>
        </div>
      </div>

      {statusBanner && (
        <div className="bg-[#EEF3E7] border border-[#BFD1B0] text-[#1B4332] px-5 py-3.5 rounded-2xl text-sm font-semibold flex items-center justify-between gap-2.5">
          <span className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#2E6F40] shrink-0" />
            {statusBanner}
          </span>
          <button
            onClick={() => setStatusBanner('')}
            className="text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorBanner && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-5 py-3.5 rounded-2xl text-sm font-semibold flex items-center justify-between gap-2.5">
          <span className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            {errorBanner}
          </span>
          <button
            onClick={() => setErrorBanner('')}
            className="text-red-500 hover:text-red-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs + Search & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
          <button
            onClick={() => setActiveTab('partners')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-200 cursor-pointer ${
              activeTab === 'partners'
                ? 'bg-[#2E6F40] text-white shadow-xs'
                : 'text-slate-600 hover:bg-[#F8F9F4]'
            }`}
          >
            <Award className="w-4 h-4" />
            Partner Verification ({users.length})
          </button>

          <button
            onClick={() => setActiveTab('donations')}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all duration-200 cursor-pointer ${
              activeTab === 'donations'
                ? 'bg-[#8C5319] text-white shadow-xs'
                : 'text-slate-600 hover:bg-[#F8F9F4]'
            }`}
          >
            <Utensils className="w-4 h-4" />
            All Food Rescue Logs ({donations.length})
          </button>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'partners' && (
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search NGO, eatery, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#2E6F40]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={fetchAdminData}
            disabled={loading}
            className="text-xs font-bold text-[#2E6F40] hover:underline px-3 py-2 rounded-xl hover:bg-[#EEF3E7] transition shrink-0 cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : '↻ Refresh'}
          </button>
        </div>
      </div>

      {/* =====================================================================
          TAB 1: VERIFY RESTAURANTS & NGOs
         ===================================================================== */}
      {activeTab === 'partners' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading registered partners...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No matching partners found. Register a Restaurant or NGO account to see it listed here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9F4] border-b border-slate-200 text-xs font-extrabold uppercase text-slate-500">
                    <th className="py-4 px-6">Organization</th>
                    <th className="py-4 px-6">Role</th>
                    <th className="py-4 px-6">Contact & Address</th>
                    <th className="py-4 px-6">Trust Status</th>
                    <th className="py-4 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F8F9F4]/60 transition">
                      <td className="py-4 px-6">
                        <p className="font-bold text-[#1B4332]">{u.organization_name}</p>
                        <p className="text-xs text-slate-500">{u.name}</p>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                            u.role === 'ngo'
                              ? 'bg-[#F5EBE0] text-[#8C5319]'
                              : u.role === 'business'
                              ? 'bg-[#EEF3E7] text-[#2E6F40]'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {u.role === 'ngo' ? (
                            <Users className="w-3.5 h-3.5" />
                          ) : (
                            <Store className="w-3.5 h-3.5" />
                          )}
                          {u.role === 'ngo'
                            ? 'NGO Collector'
                            : u.role === 'business'
                            ? 'Restaurant / Kitchen'
                            : 'Admin'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-xs font-medium text-slate-700">{u.email}</p>
                        <p className="text-xs text-slate-500">{u.address || '—'}</p>
                      </td>
                      <td className="py-4 px-6">
                        {u.is_verified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6F40]">
                            <CheckCircle2 className="w-4 h-4" /> Verified Partner
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                            <Clock className="w-4 h-4" /> Pending Review
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {u.role !== 'admin' && (
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleVerify(u.id, u.organization_name)}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                u.is_verified
                                  ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  : 'bg-[#2E6F40] text-white hover:bg-[#235631]'
                              }`}
                            >
                              {u.is_verified ? 'Revoke Badge' : 'Approve & Verify'}
                            </button>

                            <button
                              onClick={() =>
                                setDeleteTarget({
                                  id: u.id,
                                  name: u.organization_name,
                                  role: u.role,
                                })
                              }
                              title="Delete User"
                              className="p-1.5 rounded-xl text-red-600 bg-red-50 hover:bg-red-100 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 2: PLATFORM-WIDE FOOD DONATION AUDIT LOG
         ===================================================================== */}
      {activeTab === 'donations' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
          {donations.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No food donations recorded on the platform yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9F4] border-b border-slate-200 text-xs font-extrabold uppercase text-slate-500">
                    <th className="py-4 px-6">Food Listing</th>
                    <th className="py-4 px-6">Donor Kitchen</th>
                    <th className="py-4 px-6">Quantity</th>
                    <th className="py-4 px-6">Claimed By NGO</th>
                    <th className="py-4 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {donations.map((d) => (
                    <tr key={d.id} className="hover:bg-[#F8F9F4]/60 transition">
                      <td className="py-4 px-6">
                        <p className="font-bold text-[#1B4332]">{d.food_title}</p>
                        <p className="text-xs text-slate-500">Best before: {d.expiry_time}</p>
                      </td>
                      <td className="py-4 px-6 text-xs font-semibold text-slate-700">
                        {d.business_name}
                      </td>
                      <td className="py-4 px-6 text-xs font-bold text-[#8C5319]">
                        {d.quantity_kg} kg (~{Math.round((d.quantity_kg || 0) * 2.5)} meals)
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-600">
                        {d.ngo_name || 'Unclaimed'}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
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
                            ? 'Accepted'
                            : 'Available'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          CUSTOM DELETE CONFIRMATION POPUP MODAL
         ===================================================================== */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 md:p-7 border border-slate-200 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <button
                onClick={() => !deleting && setDeleteTarget(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl font-extrabold text-[#1B4332]">
                Remove Partner Account?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Are you sure you want to permanently delete{' '}
                <span className="font-bold text-slate-900">“{deleteTarget.name}”</span>?{' '}
                {deleteTarget.role === 'business'
                  ? 'All surplus food listings created by this kitchen will also be removed.'
                  : 'Any unclaimed pickups assigned to this NGO will return to the available pool.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteUser}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-xs transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {deleting ? 'Deleting...' : 'Yes, Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}