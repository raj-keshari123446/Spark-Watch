import React, { useState, useEffect } from 'react';
import { PageHeader, StatusBadge } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Building2, Plus, Users, Zap, Droplets, Search, Edit2, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function BuildingsPage() {
  const { user, isAdmin, isFacilityManager } = useAuth();
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState(null);
  const [notification, setNotification] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: 'Academic',
    street: 'Main Campus',
    city: 'Campus City',
    postalCode: '560001',
    totalFloors: 4,
    totalRooms: 40,
    occupancyCapacity: 300,
    inChargePerson: 'Estate In-Charge',
    efficiencyRating: 'A',
    status: 'Active',
  });

  const fetchBuildings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/buildings');
      if (res.data?.success) {
        setBuildings(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching buildings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuildings();
  }, []);

  const openAddModal = () => {
    setEditingBuilding(null);
    setFormData({
      name: '',
      code: `BLD-${Math.floor(10 + Math.random() * 90)}`,
      category: 'Academic',
      street: 'North Campus',
      city: 'Campus City',
      postalCode: '560001',
      totalFloors: 4,
      totalRooms: 30,
      occupancyCapacity: 250,
      inChargePerson: user?.name || 'Estate In-Charge',
      efficiencyRating: 'A',
      status: 'Active',
    });
    setShowModal(true);
  };

  const openEditModal = (bld) => {
    setEditingBuilding(bld);
    setFormData({
      name: bld.name,
      code: bld.code,
      category: bld.category,
      street: bld.address?.street || 'Main Campus',
      city: bld.address?.city || 'Campus City',
      postalCode: bld.address?.postalCode || '560001',
      totalFloors: bld.details?.totalFloors || 1,
      totalRooms: bld.details?.totalRooms || 0,
      occupancyCapacity: bld.details?.occupancyCapacity || 0,
      inChargePerson: bld.details?.inChargePerson || 'In-Charge',
      efficiencyRating: bld.efficiencyRating || 'A',
      status: bld.status || 'Active',
    });
    setShowModal(true);
  };

  const handleSaveBuilding = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        category: formData.category,
        address: {
          street: formData.street,
          city: formData.city,
          postalCode: formData.postalCode,
        },
        details: {
          totalFloors: Number(formData.totalFloors),
          totalRooms: Number(formData.totalRooms),
          occupancyCapacity: Number(formData.occupancyCapacity),
          inChargePerson: formData.inChargePerson,
        },
        efficiencyRating: formData.efficiencyRating,
        status: formData.status,
      };

      if (editingBuilding) {
        await api.put(`/buildings/${editingBuilding._id}`, payload);
        showToast('Building updated successfully!');
      } else {
        await api.post('/buildings', payload);
        showToast('New building created successfully!');
      }

      setShowModal(false);
      fetchBuildings();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Operation failed');
    }
  };

  const handleDeleteBuilding = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This will safely remove associated floors and rooms.`)) {
      return;
    }
    try {
      await api.delete(`/buildings/${id}`);
      showToast(`Building "${name}" deleted safely.`);
      fetchBuildings();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Delete failed');
    }
  };

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const filteredBuildings = buildings.filter((b) => {
    const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) || b.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || b.category?.toLowerCase() === selectedType.toLowerCase();
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Buildings & Facilities"
        description="Comprehensive directory of academic blocks, student hostels, dining messes and administrative zones (MongoDB Connected)."
        actions={
          isAdmin && (
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Building</span>
            </button>
          )
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by building name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          {['All', 'Academic', 'Hostel', 'Dining', 'Utility'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                selectedType === type
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Building Grid Cards */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent" />
        </div>
      ) : filteredBuildings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 text-xs">
          No buildings found matching criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredBuildings.map((building) => (
            <div
              key={building._id}
              className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-xs transition-all hover:border-emerald-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{building.name}</h3>
                    <span className="font-mono text-xs text-slate-400 font-semibold">{building.code} • {building.category}</span>
                  </div>
                </div>
                <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                  {building.efficiencyRating}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-50/80 p-3 text-center">
                <div>
                  <span className="text-[11px] text-slate-400">Floors</span>
                  <p className="text-sm font-bold text-slate-800">{building.details?.totalFloors || 0}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400">Rooms</span>
                  <p className="text-sm font-bold text-slate-800">{building.details?.totalRooms || 0}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400">Capacity</span>
                  <p className="text-sm font-bold text-slate-800">{building.details?.occupancyCapacity || 0}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-400 truncate max-w-44">In-Charge: {building.details?.inChargePerson}</span>
                <StatusBadge status={building.status} />
              </div>

              {isAdmin && (
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    onClick={() => openEditModal(building)}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteBuilding(building._id, building.name)}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Building Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900">
              {editingBuilding ? 'Edit Building' : 'Register New Campus Building'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Configure facility details and capacity for sub-meter grouping.</p>

            <form onSubmit={handleSaveBuilding} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Building Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. CV Raman Physics Complex"
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Building Code</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g. BLD-05"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Hostel">Hostel</option>
                    <option value="Dining">Dining</option>
                    <option value="Utility">Utility</option>
                    <option value="Administrative">Administrative</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Total Floors</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.totalFloors}
                    onChange={(e) => setFormData({ ...formData, totalFloors: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Total Rooms</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.totalRooms}
                    onChange={(e) => setFormData({ ...formData, totalRooms: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Occupancy</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.occupancyCapacity}
                    onChange={(e) => setFormData({ ...formData, occupancyCapacity: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Officer In-Charge</label>
                  <input
                    type="text"
                    value={formData.inChargePerson}
                    onChange={(e) => setFormData({ ...formData, inChargePerson: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Efficiency Rating</label>
                  <select
                    value={formData.efficiencyRating}
                    onChange={(e) => setFormData({ ...formData, efficiencyRating: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  >
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  {editingBuilding ? 'Update Building' : 'Save Building'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
