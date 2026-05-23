import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { SocketContext } from '../contexts/SocketContext';
import { Sun, Moon, Bell, LogOut, User as UserIcon, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { notifications, clearNotifications } = useContext(SocketContext);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('theme') === 'dark');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#ebdcd0] bg-[#faf8f5]/80 backdrop-blur-md dark:border-[#301c15] dark:bg-[#120a07]/80">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Title */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">THE</span>
          <h1 className="font-sans text-xl font-bold tracking-tight text-bakery-900 dark:text-bakery-100">
            XM Bakeries <span className="text-xs font-normal text-bakery-500 bg-bakery-100 dark:bg-bakery-950 px-2 py-0.5 rounded-full">Kigali ERP</span>
          </h1>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-4">
          {/* Dark Mode toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="rounded-full p-2 text-bakery-800 hover:bg-bakery-100 dark:text-bakery-200 dark:hover:bg-bakery-950 transition-colors"
            title="Toggle theme"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Notifications bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative rounded-full p-2 text-bakery-800 hover:bg-bakery-100 dark:text-bakery-200 dark:hover:bg-bakery-950 transition-colors"
            >
              <Bell size={20} />
              {notifications.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                  {notifications.length}
                </span>
              )}
            </button>

            {/* Dropdown panel */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-bakery-200 bg-white p-4 shadow-xl dark:border-bakery-900 dark:bg-[#180e0a] max-h-96 overflow-y-auto">
                <div className="mb-2 flex items-center justify-between border-b border-bakery-100 pb-2 dark:border-bakery-900">
                  <h3 className="font-semibold text-bakery-950 dark:text-white">Live Notifications</h3>
                  <button
                    onClick={clearNotifications}
                    className="text-xs text-bakery-600 hover:underline dark:text-bakery-400"
                  >
                    Clear All
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-bakery-500">No new notifications</p>
                ) : (
                  <div className="space-y-2">
                    {notifications.map((n, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg p-2.5 text-xs transition-colors ${
                          n.type === 'Stock'
                            ? 'bg-red-50 dark:bg-red-950/20 text-red-900 dark:text-red-300'
                            : 'bg-bakery-50 dark:bg-bakery-950/20 text-bakery-900 dark:text-bakery-300'
                        }`}
                      >
                        <p className="font-medium">{n.message}</p>
                        <span className="text-[9px] text-bakery-400">
                          {new Date(n.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User badge */}
          <div className="hidden items-center gap-2 md:flex">
            <div className="rounded-full bg-bakery-100 p-1.5 dark:bg-bakery-950">
              <UserIcon size={18} className="text-bakery-700 dark:text-bakery-300" />
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-bakery-950 dark:text-white">{user?.username}</p>
              <p className="text-[10px] text-bakery-500">{user?.role}</p>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={logout}
            className="flex items-center gap-1 rounded-lg border border-bakery-200 px-3 py-1.5 text-xs font-medium text-bakery-750 hover:bg-red-50 hover:text-red-700 dark:border-bakery-900 dark:text-bakery-300 dark:hover:bg-red-950/20 transition-colors"
            title="Log Out"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
