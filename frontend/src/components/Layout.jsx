import React, { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { SocketContext } from '../contexts/SocketContext';
import { AlertTriangle, Info } from 'lucide-react';

const Layout = () => {
  const { liveAlert } = useContext(SocketContext);

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f5] dark:bg-[#0c0604] transition-colors duration-200">
      <Navbar />
      
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />
        
        <main className="flex-1 px-4 py-6 md:px-8 w-full max-w-7xl mx-auto mb-20 md:mb-0">
          {/* Slide-in Alert Warning Banner */}
          {liveAlert && (
            <div className={`mb-6 flex items-center gap-3 rounded-xl border p-4 text-xs font-semibold shadow-sm page-transition ${
              liveAlert.type === 'Stock'
                ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-950 dark:bg-red-950/20 dark:text-red-300'
                : 'border-bakery-200 bg-bakery-50 text-bakery-900 dark:border-bakery-900 dark:bg-bakery-950/20 dark:text-bakery-300'
            }`}>
              {liveAlert.type === 'Stock' ? (
                <AlertTriangle size={18} className="text-red-650 animate-pulse dark:text-red-400" />
              ) : (
                <Info size={18} className="text-bakery-700 dark:text-bakery-450" />
              )}
              <p className="flex-1">{liveAlert.message}</p>
            </div>
          )}
          
          <div className="page-transition">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
