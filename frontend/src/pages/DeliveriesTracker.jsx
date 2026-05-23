import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, UserPlus, MapPin, Clock, CheckCircle, RefreshCw } from 'lucide-react';
import CustomModal from '../components/CustomModal';

const DeliveriesTracker = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Assignment Modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [estMinutes, setEstMinutes] = useState('45');
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      // Get all deliveries
      const delRes = await axios.get('/api/deliveries');
      if (delRes.data.success) setDeliveries(delRes.data.deliveries);

      // Get all orders (to look for unassigned orders that need delivery)
      const orderRes = await axios.get('/api/orders');
      if (orderRes.data.success) {
        // Filter orders that need delivery (not pickup) and don't have a delivery yet
        // In this prototype, we'll show all Pending/Confirmed orders that can be assigned
        const unassigned = orderRes.data.orders.filter(
          o => ['Pending', 'Confirmed', 'Ready'].includes(o.status) && 
               o.deliveryAddress !== 'In-store Pickup' && 
               o.deliveryAddress !== 'In-store POS checkout'
        );
        setOrders(unassigned);
      }

      // Get drivers list
      const driverRes = await axios.get('/api/deliveries/drivers');
      if (driverRes.data.success) {
        setDrivers(driverRes.data.drivers);
        if (driverRes.data.drivers.length > 0) {
          setSelectedDriverId(driverRes.data.drivers[0].id);
        }
      }
    } catch (err) {
      console.error('[DeliveriesTracker] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAssign = (order) => {
    setSelectedOrder(order);
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder || !selectedDriverId) return;

    try {
      const res = await axios.post('/api/deliveries/assign', {
        orderId: selectedOrder.id,
        driverId: parseInt(selectedDriverId, 10),
        estimatedDeliveryMinutes: parseInt(estMinutes, 10)
      });

      if (res.data.success) {
        setMessage(`Assigned driver to Order #${selectedOrder.id} successfully.`);
        setShowAssignModal(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-bakery-500 border-t-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-bakery-800 dark:text-bakery-200">Retrieving Dispatch Log...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">Shipment Dispatch & Tracking</h2>
        <p className="text-xs text-bakery-550 dark:text-bakery-400">Coordinate driver routes, schedule pickups, and monitor deliveries</p>
      </div>

      {message && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-250 p-4 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-355 page-transition">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Unassigned orders list */}
        <div className="rounded-2xl bg-white p-5 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07] lg:col-span-1">
          <h3 className="mb-4 text-xs font-bold text-bakery-900 dark:text-white uppercase tracking-wide">Needs Driver Assignment</h3>
          
          <div className="space-y-3 max-h-[calc(100vh-16rem)] overflow-y-auto pr-1">
            {orders.map(order => (
              <div 
                key={order.id}
                className="p-4 rounded-xl border border-bakery-100 bg-bakery-50/20 dark:border-bakery-950 dark:bg-bakery-950/10 space-y-3"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-bakery-950 dark:text-white">Order #ORD-{order.id}</span>
                  <span className="text-[10px] text-bakery-550 font-bold">{parseFloat(order.totalAmount).toLocaleString()} RWF</span>
                </div>
                <div className="text-[10px] space-y-1 text-bakery-700 dark:text-bakery-300">
                  <p className="truncate"><span className="font-bold">Addr:</span> {order.deliveryAddress}</p>
                  <p><span className="font-bold">Client:</span> {order.customer?.username || 'Guest'}</p>
                </div>
                <button
                  onClick={() => openAssign(order)}
                  className="w-full py-1.5 bg-bakery-600 hover:bg-bakery-700 text-white rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-colors"
                >
                  <UserPlus size={12} />
                  Assign Delivery Staff
                </button>
              </div>
            ))}
            {orders.length === 0 && (
              <p className="py-8 text-center text-xs text-bakery-450 italic">No orders currently pending driver assignments.</p>
            )}
          </div>
        </div>

        {/* Deliveries list */}
        <div className="rounded-2xl bg-white p-5 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07] lg:col-span-2">
          <h3 className="mb-4 text-xs font-bold text-bakery-900 dark:text-white uppercase tracking-wide">Active Delivery Shipments</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-bakery-100 text-bakery-500 dark:border-bakery-900 dark:text-bakery-400">
                  <th className="pb-2">Delivery ID</th>
                  <th className="pb-2">Customer / Addr</th>
                  <th className="pb-2">Assigned Driver</th>
                  <th className="pb-2">Est Arrival</th>
                  <th className="pb-2 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
                {deliveries.map(del => (
                  <tr key={del.id} className="text-bakery-800 dark:text-bakery-200">
                    <td className="py-3 font-bold flex items-center gap-2">
                      <Truck size={14} className="text-bakery-600" />
                      <span>#DEL-{del.id}</span>
                    </td>
                    <td className="py-3 max-w-[160px] truncate">
                      <p className="font-semibold text-bakery-900 dark:text-white">{del.order?.customer?.username || 'Walk-in'}</p>
                      <p className="text-[10px] text-bakery-500 truncate">{del.order?.deliveryAddress}</p>
                    </td>
                    <td className="py-3 font-medium">{del.driver?.username || 'Unassigned'}</td>
                    <td className="py-3 text-bakery-450">
                      {new Date(del.estimatedDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                        del.status === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-700'
                          : del.status === 'Failed'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {del.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {deliveries.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-bakery-500 italic">No shipments currently tracked in the system.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Assign Driver Modal */}
      <CustomModal isOpen={showAssignModal} onClose={() => setShowAssignModal(false)} title="Assign Delivery Driver">
        {selectedOrder && (
          <form onSubmit={handleAssignSubmit} className="space-y-4 text-xs">
            <div>
              <p className="font-semibold">Order: <span className="font-bold text-bakery-700">#ORD-{selectedOrder.id}</span></p>
              <p className="mt-1">Destination: <span className="font-bold text-bakery-800">{selectedOrder.deliveryAddress}</span></p>
            </div>

            <div>
              <label className="font-bold text-bakery-800">Select Available Driver (Delivery Staff)</label>
              <select
                value={selectedDriverId}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              >
                {drivers.map(drv => (
                  <option key={drv.id} value={drv.id}>{drv.username} ({drv.phone || 'No phone'})</option>
                ))}
                {drivers.length === 0 && (
                  <option value="">No drivers found in system</option>
                )}
              </select>
            </div>

            <div>
              <label className="font-bold text-bakery-800">Estimated Transit Time (Minutes)</label>
              <input
                type="number"
                required
                value={estMinutes}
                onChange={(e) => setEstMinutes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>

            <button
              type="submit"
              disabled={drivers.length === 0}
              className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700 transition-colors"
            >
              Assign and Notify Driver
            </button>
          </form>
        )}
      </CustomModal>
    </div>
  );
};

export default DeliveriesTracker;
