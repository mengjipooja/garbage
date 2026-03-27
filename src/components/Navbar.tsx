import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Trash2, LayoutDashboard, PlusCircle, ClipboardList, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const [showAdminLinks, setShowAdminLinks] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        setShowAdminLinks(prev => !prev);
      } else if (e.key === 'Tab') {
        setShowAdminLinks(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <nav className="bg-white border-b border-neutral-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-emerald-600 font-bold text-xl">
          <Trash2 size={28} />
          <span>EcoClean</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-1 text-neutral-600 hover:text-emerald-600 transition-colors">
            <LayoutDashboard size={18} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <Link to="/report" className="flex items-center gap-1 text-neutral-600 hover:text-emerald-600 transition-colors">
            <PlusCircle size={18} />
            <span className="hidden sm:inline">Report</span>
          </Link>
          
          {showAdminLinks && (
            <>
              <Link to="/status" className="flex items-center gap-1 text-neutral-600 hover:text-emerald-600 transition-colors">
                <ClipboardList size={18} />
                <span className="hidden sm:inline">Reports</span>
              </Link>
              <Link to="/admin" className="flex items-center gap-1 text-neutral-600 hover:text-emerald-600 transition-colors">
                <ShieldCheck size={18} />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
