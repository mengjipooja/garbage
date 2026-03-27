import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { Trash2, MapPin, Camera, ShieldCheck, ArrowRight, ClipboardList } from 'lucide-react';

export default function Home() {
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
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="flex flex-col lg:flex-row items-center gap-12 pt-10">
        <div className="flex-1 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-neutral-900 leading-tight">
              Keep Your City <span className="text-emerald-600">Clean</span> & Green.
            </h1>
          </motion.div>
          <motion.p 
            className="text-xl text-neutral-600 max-w-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Report public garbage dumps instantly. Help municipal authorities manage waste collection efficiently with real-time GPS tracking.
          </motion.p>
          <motion.div 
            className="flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Link to="/report" className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 transition-all flex items-center gap-2 group shadow-lg shadow-emerald-200">
              Report Garbage Now
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Link>
            
            {showAdminLinks && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex gap-4"
              >
                <Link to="/status" className="bg-white border-2 border-neutral-200 text-neutral-700 px-8 py-4 rounded-xl font-bold text-lg hover:border-emerald-600 hover:text-emerald-600 transition-all flex items-center gap-2">
                  <ClipboardList size={20} />
                  Reports
                </Link>
                <Link to="/admin" className="bg-white border-2 border-neutral-200 text-neutral-700 px-8 py-4 rounded-xl font-bold text-lg hover:border-emerald-600 hover:text-emerald-600 transition-all flex items-center gap-2">
                  <ShieldCheck size={20} />
                  Admin Panel
                </Link>
              </motion.div>
            )}
          </motion.div>
        </div>
        <motion.div 
          className="flex-1 relative"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
        >
          <div className="absolute -inset-4 bg-emerald-100 rounded-3xl blur-2xl opacity-50 -z-10 animate-pulse" />
          <img 
            src="https://picsum.photos/seed/cleanup/800/600" 
            alt="Clean City" 
            className="rounded-3xl shadow-2xl border-8 border-white object-cover aspect-video w-full"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="grid md:grid-cols-3 gap-8">
        {[
          {
            icon: <Camera className="text-emerald-600" size={32} />,
            title: "Snap & Upload",
            desc: "Take a photo of the garbage dump and upload it instantly from your mobile or desktop."
          },
          {
            icon: <MapPin className="text-emerald-600" size={32} />,
            title: "Auto Location",
            desc: "We automatically fetch your GPS coordinates to help authorities find the exact spot."
          },
          {
            icon: <ShieldCheck className="text-emerald-600" size={32} />,
            title: "Track Progress",
            desc: "Monitor the status of your complaint from 'Pending' to 'Completed' in real-time."
          }
        ].map((feature, i) => (
          <motion.div 
            key={i}
            className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="bg-emerald-50 w-16 h-16 rounded-xl flex items-center justify-center mb-6">
              {feature.icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
            <p className="text-neutral-600 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Stats Section */}
      <section className="bg-emerald-900 rounded-[3rem] p-12 lg:p-20 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-emerald-600 rounded-full blur-[100px] opacity-20" />
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="max-w-md">
            <h2 className="text-4xl font-bold mb-6">Making a real impact in our community.</h2>
            <p className="text-emerald-100 text-lg">Our system has helped resolve thousands of waste management issues across the city.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 w-full lg:w-auto">
            <div className="text-center">
              <div className="text-5xl font-black mb-2">5k+</div>
              <div className="text-emerald-300 uppercase tracking-widest text-xs font-bold">Reports Filed</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-black mb-2">98%</div>
              <div className="text-emerald-300 uppercase tracking-widest text-xs font-bold">Resolution Rate</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
