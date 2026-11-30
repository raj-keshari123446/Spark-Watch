import React, { useState, useEffect } from 'react';
import { PageHeader, StatusBadge } from '../components/ui/Cards';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Layers, Plus, Search, Wind, Zap, CheckCircle2, Building2 } from 'lucide-react';

export default function FloorsAndRoomsPage() {
  const { isAdmin, isFacilityManager } = useAuth();
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState('All');
  const [showAddFloorModal, setShowAddFloorModal] = useState(false);
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [notification, setNotification] = useState(null);

  // Forms state
  const [floorForm, setFloorForm] = useState({
    building: '',
    floorNumber: 1,
    floorName: 'Floor 1',
    description: 'Standard Wing',
  });

  const [roomForm, setRoomForm] = useState({
    building: '',
    floor: '',
    roomNumber: '',
    roomType: 'Dormitory',
    capacity: 2,
    acUnits: 1,
    waterFixtures: 1,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [bRes, fRes, rRes] = await Promise.all([
        api.get('/buildings'),
        api.get('/floors'),
        api.get('/rooms'),
      ]);
      if (bRes.data?.success) setBuildings(bRes.data.data);
      if (fRes.data?.success) setFloors(fRes.data.data);
      if (rRes.data?.success) setRooms(rRes.data.data);

      if (bRes.data?.data?.length > 0) {
        setFloorForm((prev) => ({ ...prev, building: bRes.data.data[0]._id }));
        setRoomForm((prev) => ({ ...prev, building: bRes.data.data[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load floors/rooms data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleCreateFloor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/floors', {
        ...floorForm,
        floorNumber: Number(floorForm.floorNumber),
      });
      showToast('New floor registered successfully!');
      setShowAddFloorModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Floor creation failed');
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    try {
      await api.post('/rooms', {
        ...roomForm,
        capacity: Number(roomForm.capacity),
        acUnits: Number(roomForm.acUnits),
        waterFixtures: Number(roomForm.waterFixtures),
      });
      showToast('Room mapped to floor successfully!');
      setShowAddRoomModal(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Room creation failed');
    }
  };

  const filteredRooms = rooms.filter((r) => {
    const matchesSearch = r.roomNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBuilding = selectedBuilding === 'All' || r.building?._id === selectedBuilding || r.building?.name === selectedBuilding;
    return matchesSearch && matchesBuilding;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Floors & Rooms Sub-Metering"
        description="Room-level electrical loads, AC appliance counts, and washroom flow telemetry (MongoDB Connected)."
        actions={
          (isAdmin || isFacilityManager) && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAddFloorModal(true)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-4 w-4 text-emerald-600" />
                <span>Add Floor</span>
              </button>
              <button
                onClick={() => setShowAddRoomModal(true)}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Map New Room</span>
              </button>
            </div>
          )
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* Buildings & Floors Overview chips */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs">
          <span className="text-xs text-slate-400">Total Buildings</span>
          <p className="mt-1 text-2xl font-bold text-slate-900">{buildings.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs">
          <span className="text-xs text-slate-400">Total Configured Floors</span>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{floors.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs">
          <span className="text-xs text-slate-400">Total Sub-metered Rooms</span>
          <p className="mt-1 text-2xl font-bold text-teal-600">{rooms.length}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search room number, lab or office..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-xs sm:text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          <button
            onClick={() => setSelectedBuilding('All')}
            className={`rounded-xl px-3.5 py-1.5 font-semibold transition-all cursor-pointer ${
              selectedBuilding === 'All' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Buildings
          </button>
          {buildings.map((b) => (
            <button
              key={b._id}
              onClick={() => setSelectedBuilding(b._id)}
              className={`rounded-xl px-3.5 py-1.5 font-semibold transition-all cursor-pointer truncate max-w-44 ${
                selectedBuilding === b._id ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Room Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Room / Zone</th>
                <th className="px-6 py-3.5 font-semibold">Type</th>
                <th className="px-6 py-3.5 font-semibold">Building</th>
                <th className="px-6 py-3.5 font-semibold">Floor</th>
                <th className="px-6 py-3.5 font-semibold">Occupancy Capacity</th>
                <th className="px-6 py-3.5 font-semibold">HVAC / AC Units</th>
                <th className="px-6 py-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">Loading rooms...</td>
                </tr>
              ) : filteredRooms.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">No rooms mapped yet. Click "Map New Room" to add one.</td>
                </tr>
              ) : (
                filteredRooms.map((room) => (
                  <tr key={room._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">{room.roomNumber}</td>
                    <td className="px-6 py-4 font-medium text-slate-600">{room.roomType}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">{room.building?.name || 'Assigned'}</td>
                    <td className="px-6 py-4 font-medium text-slate-600">{room.floor?.floorName || 'Level'}</td>
                    <td className="px-6 py-4">{room.capacity} Persons</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                        <Wind className="h-3.5 w-3.5 text-teal-600" />
                        {room.acUnits} Units
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={room.status || 'Occupied'} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Floor Modal */}
      {showAddFloorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Add Floor to Building</h3>
            <p className="text-xs text-slate-500 mt-1">Configure floor level under campus building.</p>

            <form onSubmit={handleCreateFloor} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Select Building</label>
                <select
                  required
                  value={floorForm.building}
                  onChange={(e) => setFloorForm({ ...floorForm, building: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                >
                  {buildings.map((b) => (
                    <option key={b._id} value={b._id}>{b.name} ({b.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Floor Number</label>
                  <input
                    type="number"
                    required
                    value={floorForm.floorNumber}
                    onChange={(e) => setFloorForm({ ...floorForm, floorNumber: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Floor Label</label>
                  <input
                    type="text"
                    required
                    value={floorForm.floorName}
                    onChange={(e) => setFloorForm({ ...floorForm, floorName: e.target.value })}
                    placeholder="e.g. Floor 2 - East Wing"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddFloorModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Save Floor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Map New Room</h3>
            <p className="text-xs text-slate-500 mt-1">Assign room to building and floor for telemetry tracking.</p>

            <form onSubmit={handleCreateRoom} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Target Building</label>
                <select
                  required
                  value={roomForm.building}
                  onChange={(e) => setRoomForm({ ...roomForm, building: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                >
                  {buildings.map((b) => (
                    <option key={b._id} value={b._id}>{b.name} ({b.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700">Target Floor</label>
                <select
                  required
                  value={roomForm.floor}
                  onChange={(e) => setRoomForm({ ...roomForm, floor: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                >
                  <option value="">-- Select Floor --</option>
                  {floors.map((f) => (
                    <option key={f._id} value={f._id}>{f.floorName} ({f.building?.name || 'Building'})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Room Number / Title</label>
                  <input
                    type="text"
                    required
                    value={roomForm.roomNumber}
                    onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                    placeholder="e.g. Lab 204 or Dorm 301"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Room Type</label>
                  <select
                    value={roomForm.roomType}
                    onChange={(e) => setRoomForm({ ...roomForm, roomType: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  >
                    <option value="Dormitory">Dormitory</option>
                    <option value="Classroom">Classroom</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Office">Office</option>
                    <option value="Dining Hall">Dining Hall</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Occupant Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={roomForm.capacity}
                    onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">HVAC / AC Units</label>
                  <input
                    type="number"
                    min="0"
                    value={roomForm.acUnits}
                    onChange={(e) => setRoomForm({ ...roomForm, acUnits: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
