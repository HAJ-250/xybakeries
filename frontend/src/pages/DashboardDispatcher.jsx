import React, { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import AdminDashboard from './AdminDashboard';
import SalesDashboard from './SalesDashboard';
import InventoryDashboard from './InventoryDashboard';
import DeliveryDashboard from './DeliveryDashboard';
import CustomerDashboard from './CustomerDashboard';

const DashboardDispatcher = () => {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  switch (user.role) {
    case 'Admin':
      return <AdminDashboard />;
    case 'Sales Manager':
      return <SalesDashboard />;
    case 'Inventory Manager':
      return <InventoryDashboard />;
    case 'Delivery Staff':
      return <DeliveryDashboard />;
    case 'Customer':
      return <CustomerDashboard />;
    default:
      return (
        <div className="flex h-screen items-center justify-center">
          <p className="text-sm font-semibold text-red-600">Unknown role detected. Please log out.</p>
        </div>
      );
  }
};

export default DashboardDispatcher;
