import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ClipboardList, 
  Warehouse, 
  Truck, 
  BarChart3, 
  Users, 
  UserSquare2 
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  // Define navigation items based on user role
  const getNavLinks = () => {
    const role = user.role;
    
    if (role === 'Admin') {
      return [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Products', path: '/products', icon: ShoppingBag },
        { name: 'Inventory Raw', path: '/inventory', icon: Warehouse },
        { name: 'Deliveries Tracker', path: '/deliveries', icon: Truck },
        { name: 'Reports & Analytics', path: '/reports', icon: BarChart3 },
        { name: 'Customers list', path: '/customers', icon: Users },
      ];
    }
    
    if (role === 'Sales Manager') {
      return [
        { name: 'POS Counter', path: '/', icon: LayoutDashboard },
        { name: 'Products Catalog', path: '/products', icon: ShoppingBag },
        { name: 'Orders list', path: '/orders', icon: ClipboardList },
        { name: 'Sales Reports', path: '/reports', icon: BarChart3 },
      ];
    }
    
    if (role === 'Inventory Manager') {
      return [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Products', path: '/products', icon: ShoppingBag },
        { name: 'Inventory Raw', path: '/inventory', icon: Warehouse },
        { name: 'Suppliers list', path: '/suppliers', icon: UserSquare2 },
      ];
    }
    
    if (role === 'Delivery Staff') {
      return [
        { name: 'My Deliveries', path: '/', icon: Truck },
      ];
    }
    
    if (role === 'Customer') {
      return [
        { name: 'Bakery Shop', path: '/', icon: ShoppingBag },
        { name: 'My Orders', path: '/orders', icon: ClipboardList },
      ];
    }

    return [];
  };

  const links = getNavLinks();

  return (
    <aside className="fixed bottom-0 left-0 z-30 flex h-16 w-full border-t border-[#ebdcd0] bg-white px-2 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:w-64 md:flex-col md:border-r md:border-t-0 md:px-4 md:py-6 dark:border-[#301c15] dark:bg-[#120a07]">
      {/* Sidebar Navigation */}
      <nav className="flex w-full items-center justify-around md:flex-col md:items-stretch md:justify-start md:gap-2">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? 'bg-bakery-600 text-white shadow-md shadow-bakery-600/25'
                    : 'text-bakery-800 hover:bg-bakery-100 hover:text-bakery-950 dark:text-bakery-200 dark:hover:bg-bakery-950 dark:hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              <span className="hidden md:inline">{link.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
