import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotResetPassword from './pages/ForgotResetPassword';
import DashboardDispatcher from './pages/DashboardDispatcher';
import ProductManagement from './pages/ProductManagement';
import InventoryDashboard from './pages/InventoryDashboard';
import DeliveriesTracker from './pages/DeliveriesTracker';
import CustomersList from './pages/CustomersList';
import OrdersList from './pages/OrdersList';
import SuppliersList from './pages/SuppliersList';
import AdminDashboard from './pages/AdminDashboard';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotResetPassword />} />

            {/* Protected Routes (Requires Authentication) */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Home route dynamically routes based on user role */}
              <Route index element={<DashboardDispatcher />} />

              {/* Shared or Role-restricted Routes */}
              <Route
                path="products"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Sales Manager', 'Inventory Manager']}>
                    <ProductManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="inventory"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Inventory Manager']}>
                    <InventoryDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="deliveries"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <DeliveriesTracker />
                  </ProtectedRoute>
                }
              />
              <Route
                path="reports"
                element={
                  <ProtectedRoute allowedRoles={['Admin', 'Sales Manager']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="customers"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <CustomersList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="orders"
                element={
                  <ProtectedRoute allowedRoles={['Sales Manager', 'Customer']}>
                    <OrdersList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="suppliers"
                element={
                  <ProtectedRoute allowedRoles={['Inventory Manager']}>
                    <SuppliersList />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Fallback Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
