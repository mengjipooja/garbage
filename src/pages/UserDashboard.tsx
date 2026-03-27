import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { PlusCircle, ClipboardList, Clock, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { Complaint } from '../types';

export default function UserDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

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

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    completed: complaints.filter(c => c.status === 'Completed').length,
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">User Dashboard</h1>
          <p className="text-neutral-500">Welcome back! Here's an overview of your reports.</p>
        </div>
        <Link to="/report" className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-100">
          <PlusCircle size={20} />
          Report New Garbage
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
              <ClipboardList size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-500">Total Reports</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-500">Pending</p>
              <p className="text-2xl font-bold">{stats.pending}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
              <CheckCircle size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-500">Resolved</p>
              <p className="text-2xl font-bold">{stats.completed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
          <h2 className="text-xl font-bold">Recent Reports</h2>
          <Link to="/status" className="text-emerald-600 text-sm font-bold hover:underline">View All</Link>
        </div>
        
        {loading ? (
          <div className="p-12 text-center text-neutral-500">Loading reports...</div>
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <div className="bg-neutral-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-neutral-300">
              <Trash2 size={40} />
            </div>
            <p className="text-neutral-500">You haven't reported any garbage yet.</p>
            <Link to="/report" className="text-emerald-600 font-bold hover:underline inline-block">Start your first report</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-neutral-50 text-neutral-500 text-xs uppercase tracking-widest font-bold">
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {complaints.slice(0, 5).map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-6 py-4">
                      <img 
                        src={complaint.image} 
                        alt="Garbage" 
                        className="w-12 h-12 rounded-lg object-cover border border-neutral-200"
                        referrerPolicy="no-referrer"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-neutral-900 line-clamp-1">{complaint.description || 'No description'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-neutral-500">{new Date(complaint.timestamp).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        complaint.status === 'Pending' ? 'bg-amber-50 text-amber-600' :
                        complaint.status === 'In Progress' ? 'bg-blue-50 text-blue-600' :
                        'bg-emerald-50 text-emerald-600'
                      }`}>
                        {complaint.status === 'Pending' && <AlertCircle size={12} />}
                        {complaint.status === 'In Progress' && <Clock size={12} />}
                        {complaint.status === 'Completed' && <CheckCircle size={12} />}
                        {complaint.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
