import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Clock, CheckCircle, AlertCircle, MapPin, Calendar, User } from 'lucide-react';
import { Complaint } from '../types';

export default function ComplaintStatus() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'All' | 'Pending' | 'In Progress' | 'Completed'>('All');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await fetch('/api/complaints');
      const data = await res.json();
      setComplaints(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredComplaints = filter === 'All' 
    ? complaints 
    : complaints.filter(c => c.status === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">My Reports</h1>
          <p className="text-neutral-500">Track the status of your submitted garbage reports.</p>
        </div>
        
        <div className="flex bg-white p-1 rounded-xl border border-neutral-200 shadow-sm">
          {['All', 'Pending', 'In Progress', 'Completed'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                filter === f 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'text-neutral-500 hover:text-emerald-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white h-80 rounded-3xl animate-pulse border border-neutral-100" />
          ))}
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="bg-white p-20 rounded-3xl border border-neutral-100 text-center space-y-4">
          <div className="bg-neutral-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto text-neutral-300">
            <Calendar size={48} />
          </div>
          <h3 className="text-xl font-bold">No reports found</h3>
          <p className="text-neutral-500">Try changing your filter or report a new issue.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredComplaints.map((complaint) => (
            <motion.div 
              key={complaint.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
            >
              <div className="relative h-48">
                <img 
                  src={complaint.image} 
                  alt="Garbage" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1 ${
                  complaint.status === 'Pending' ? 'bg-amber-500 text-white' :
                  complaint.status === 'In Progress' ? 'bg-blue-500 text-white' :
                  'bg-emerald-500 text-white'
                }`}>
                  {complaint.status === 'Pending' && <AlertCircle size={12} />}
                  {complaint.status === 'In Progress' && <Clock size={12} />}
                  {complaint.status === 'Completed' && <CheckCircle size={12} />}
                  {complaint.status}
                </div>
              </div>
              
              <div className="p-6 space-y-4 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 uppercase tracking-widest">
                  <Calendar size={14} />
                  {new Date(complaint.timestamp).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </div>
                
                <p className="text-neutral-700 text-sm line-clamp-3 flex-1">
                  {complaint.description || 'No description provided.'}
                </p>
                
                <div className="pt-4 border-t border-neutral-50 flex items-center justify-between text-xs font-medium text-neutral-500">
                  <div className="flex items-center gap-1">
                    <MapPin size={14} className="text-emerald-500" />
                    {complaint.location.lat.toFixed(4)}, {complaint.location.lng.toFixed(4)}
                  </div>
                  <div className="flex items-center gap-1">
                    <User size={14} className="text-emerald-500" />
                    ID: #{complaint.id.slice(-4)}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
