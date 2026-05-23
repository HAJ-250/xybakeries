import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ClipboardList, Printer, ChevronRight, Filter } from 'lucide-react';

const OrdersList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/orders${statusFilter ? `?status=${statusFilter}` : ''}`);
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error('[OrdersList] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await axios.put(`/api/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        fetchOrders();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status.');
    }
  };

  const handlePaymentChange = async (orderId, newPaymentStatus) => {
    try {
      const res = await axios.put(`/api/orders/${orderId}/status`, { paymentStatus: newPaymentStatus });
      if (res.data.success) {
        fetchOrders();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update payment status.');
    }
  };

  const handlePrintInvoice = (orderId) => {
    window.open(`http://localhost:5000/api/orders/${orderId}/invoice`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-bakery-500 border-t-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-bakery-800 dark:text-bakery-200">Retrieving Order Book...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">Order Registry</h2>
          <p className="text-xs text-bakery-550 dark:text-bakery-400">Track online delivery steps, process payments, and export invoices</p>
        </div>

        {/* Status filtering */}
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-bakery-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-bakery-200 bg-white py-2 px-3 text-xs dark:border-bakery-900 dark:bg-[#180e0a] font-semibold text-bakery-800 dark:text-bakery-200"
          >
            <option value="">All Orders</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Baking">Baking</option>
            <option value="Ready">Ready</option>
            <option value="Out for delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Grid/Table */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-bakery-100 text-bakery-550 dark:border-bakery-900 dark:text-bakery-400">
                <th className="pb-3">Order Ref</th>
                <th className="pb-3">Customer Profile</th>
                <th className="pb-3">Ingredients/Items</th>
                <th className="pb-3 text-right">Total Price</th>
                <th className="pb-3 text-center">Payment Status</th>
                <th className="pb-3">Baking/Delivery Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
              {orders.map((ord) => (
                <tr key={ord.id} className="text-bakery-900 dark:text-bakery-200">
                  <td className="py-4 font-bold flex items-center gap-2">
                    <ClipboardList size={14} className="text-bakery-500" />
                    <span>#ORD-{ord.id}</span>
                  </td>
                  <td className="py-4">
                    <p className="font-bold text-bakery-950 dark:text-white">{ord.customer?.username || 'Guest POS'}</p>
                    <p className="text-[10px] text-bakery-500 truncate max-w-[120px]">{ord.deliveryAddress}</p>
                  </td>
                  <td className="py-4 max-w-xs truncate font-medium">
                    {ord.items?.map(i => `${i.product?.name} (x${i.quantity})`).join(', ')}
                  </td>
                  <td className="py-4 text-right font-extrabold text-bakery-950 dark:text-white">
                    {parseFloat(ord.totalAmount).toLocaleString()} RWF
                  </td>
                  <td className="py-4 text-center">
                    <select
                      value={ord.paymentStatus}
                      onChange={(e) => handlePaymentChange(ord.id, e.target.value)}
                      className={`rounded-lg px-2 py-1 text-[10px] font-bold border transition-colors ${
                        ord.paymentStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900'
                          : 'bg-red-50 text-red-700 border-red-200 dark:bg-rose-950/20 dark:text-rose-450 dark:border-rose-900'
                      }`}
                    >
                      <option value="Unpaid">Unpaid</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </td>
                  <td className="py-4">
                    <select
                      value={ord.status}
                      onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                      className="rounded-lg border border-bakery-200 bg-white py-1 px-2.5 text-[10px] font-bold dark:border-bakery-900 dark:bg-[#180e0a]"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Baking">Baking</option>
                      <option value="Ready">Ready</option>
                      <option value="Out for delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => handlePrintInvoice(ord.id)}
                      className="rounded-lg border border-bakery-200 bg-white p-1.5 text-bakery-650 hover:bg-bakery-50 dark:border-bakery-900 dark:bg-bakery-950/40 dark:text-bakery-200 transition-all"
                      title="Generate Invoice PDF"
                    >
                      <Printer size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-bakery-500 italic">No orders logged in the registry.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrdersList;
