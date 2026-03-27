import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ClipboardList, Clock, CheckCircle, AlertCircle, 
  MapPin, Filter, BarChart3, Users, Trash2, 
  ChevronRight, ExternalLink, RefreshCcw, Calendar
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Complaint, Stats } from '../types';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'All' | 'Pending' | 'In Progress' | 'Completed'>('All');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [complaintsRes, statsRes] = await Promise.all([
        fetch('/api/complaints'),
        fetch('/api/stats')
      ]);
      
      const complaintsData = await complaintsRes.json();
      const statsData = await statsRes.json();
      
      setComplaints(complaintsData);
      setStats(statsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (res.ok) {
        fetchData();
        if (selectedComplaint?.id === id) {
          setSelectedComplaint(prev => prev ? { ...prev, status: newStatus as any } : null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredComplaints = filter === 'All' 
    ? complaints 
    : complaints.filter(c => c.status === filter);

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Admin Command Center</h1>
          <p className="text-neutral-500">Manage waste collection and monitor city-wide complaints.</p>
        </div>
        <button 
          onClick={fetchData}
          className="flex items-center gap-2 bg-white border border-neutral-200 px-4 py-2 rounded-xl text-sm font-bold hover:bg-neutral-50 transition-all"
        >
          <RefreshCcw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh Data
        </button>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Reports', value: stats.total, icon: <ClipboardList />, color: 'blue' },
            { label: 'Pending', value: stats.pending, icon: <AlertCircle />, color: 'amber' },
            { label: 'In Progress', value: stats.inProgress, icon: <Clock />, color: 'blue' },
            { label: 'Completed', value: stats.completed, icon: <CheckCircle />, color: 'emerald' },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-${stat.color}-50 text-${stat.color}-600`}>
                  {stat.icon}
                </div>
                <BarChart3 className="text-neutral-200" size={20} />
              </div>
              <p className="text-sm font-medium text-neutral-500">{stat.label}</p>
              <p className="text-3xl font-black text-neutral-900">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Map View */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden h-[500px] relative">
            <div className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur p-2 rounded-xl shadow-lg border border-neutral-100">
              <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest px-2 mb-1">Live Map View</p>
            </div>
            <MapContainer center={[19.0760, 72.8777]} zoom={12} className="h-full w-full">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {complaints.map(complaint => (
                <Marker 
                  key={complaint.id} 
                  position={[complaint.location.lat, complaint.location.lng]}
                  eventHandlers={{
                    click: () => setSelectedComplaint(complaint),
                  }}
                >
                  <Popup>
                    <div className="p-1">
                      <p className="font-bold text-sm mb-1">Report #{complaint.id.slice(-4)}</p>
                      <p className="text-xs text-neutral-500 mb-2">{complaint.status}</p>
                      <button 
                        onClick={() => setSelectedComplaint(complaint)}
                        className="text-emerald-600 text-xs font-bold hover:underline"
                      >
                        View Details
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {/* Complaints Table */}
          <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
              <h2 className="text-xl font-bold">All Complaints</h2>
              <div className="flex bg-neutral-50 p-1 rounded-lg border border-neutral-200">
                {['All', 'Pending', 'In Progress', 'Completed'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f as any)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                      filter === f 
                        ? 'bg-white text-emerald-600 shadow-sm border border-neutral-100' 
                        : 'text-neutral-500 hover:text-emerald-600'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-neutral-50 text-neutral-500 text-xs uppercase tracking-widest font-bold">
                    <th className="px-6 py-4">Reporter</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredComplaints.map((complaint) => (
                    <tr 
                      key={complaint.id} 
                      className={`hover:bg-neutral-50 transition-colors cursor-pointer ${selectedComplaint?.id === complaint.id ? 'bg-emerald-50/50' : ''}`}
                      onClick={() => setSelectedComplaint(complaint)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-neutral-100 w-8 h-8 rounded-full flex items-center justify-center text-neutral-500">
                            <Users size={14} />
                          </div>
                          <span className="text-sm font-medium text-neutral-900">{complaint.userName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          complaint.status === 'Pending' ? 'bg-amber-50 text-amber-600' :
                          complaint.status === 'In Progress' ? 'bg-blue-50 text-blue-600' :
                          'bg-emerald-50 text-emerald-600'
                        }`}>
                          {complaint.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-neutral-500">{new Date(complaint.timestamp).toLocaleDateString()}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ChevronRight size={16} className="text-neutral-300 inline" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Details Sidebar */}
        <div className="space-y-6">
          {selectedComplaint ? (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              key={selectedComplaint.id}
              className="bg-white rounded-3xl border border-neutral-100 shadow-lg overflow-hidden sticky top-24"
            >
              <div className="h-48 relative">
                <img 
                  src={selectedComplaint.image} 
                  alt="Garbage" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <button 
                  onClick={() => setSelectedComplaint(null)}
                  className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-lg font-bold mb-1">Report #{selectedComplaint.id.slice(-4)}</h3>
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <Calendar size={12} />
                    {new Date(selectedComplaint.timestamp).toLocaleString()}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Description</p>
                  <p className="text-sm text-neutral-700 bg-neutral-50 p-3 rounded-xl italic">
                    "{selectedComplaint.description || 'No description provided.'}"
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Location</p>
                  <div className="flex items-center justify-between bg-neutral-50 p-3 rounded-xl">
                    <div className="flex items-center gap-2 text-sm text-neutral-700">
                      <MapPin size={16} className="text-emerald-500" />
                      {selectedComplaint.location.lat.toFixed(6)}, {selectedComplaint.location.lng.toFixed(6)}
                    </div>
                    <a 
                      href={`https://www.google.com/maps?q=${selectedComplaint.location.lat},${selectedComplaint.location.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 hover:text-emerald-700"
                    >
                      <ExternalLink size={16} />
                    </a>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-neutral-100">
                  <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Update Status</p>
                  <div className="grid grid-cols-1 gap-2">
                    {['Pending', 'In Progress', 'Completed'].map((s) => (
                      <button
                        key={s}
                        onClick={() => updateStatus(selectedComplaint.id, s)}
                        className={`w-full py-3 rounded-xl text-sm font-bold transition-all border ${
                          selectedComplaint.status === s
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                            : 'bg-white text-neutral-600 border-neutral-200 hover:border-emerald-600 hover:text-emerald-600'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-neutral-50 border-2 border-dashed border-neutral-200 rounded-3xl p-12 text-center sticky top-24">
              <div className="bg-white w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-neutral-300 shadow-sm">
                <ClipboardList size={32} />
              </div>
              <p className="text-neutral-500 font-medium">Select a report from the map or table to view details and update status.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
