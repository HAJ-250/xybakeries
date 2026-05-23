import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  MapPin, 
  Phone, 
  User, 
  Clock, 
  Map, 
  Navigation, 
  CheckCircle2, 
  AlertOctagon, 
  RefreshCw 
} from 'lucide-react';

const DeliveryDashboard = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDelivery, setActiveDelivery] = useState(null);

  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/deliveries');
      if (res.data.success) {
        setDeliveries(res.data.deliveries);
        if (res.data.deliveries.length > 0) {
          // Set first active or assigned delivery
          const active = res.data.deliveries.find(d => ['Assigned', 'Picked Up', 'In Transit'].includes(d.status)) || res.data.deliveries[0];
          setActiveDelivery(active);
        }
      }
    } catch (err) {
      console.error('[DeliveryDashboard] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleStatusUpdate = async (deliveryId, newStatus) => {
    try {
      const res = await axios.put(`/api/deliveries/${deliveryId}/status`, { status: newStatus });
      if (res.data.success) {
        fetchDeliveries();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update delivery status.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-bakery-500 border-t-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-bakery-800 dark:text-bakery-200">Loading Assigned Deliveries...</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* List of Shipments */}
      <div className="space-y-4 lg:col-span-1">
        <h2 className="text-xl font-extrabold tracking-tight text-bakery-950 dark:text-white">Assigned Routes</h2>
        <p className="text-xs text-bakery-550 -mt-2 mb-4">Select a route to configure transit logs or simulate tracking</p>
        
        <div className="space-y-3 max-h-[calc(100vh-14rem)] overflow-y-auto pr-1">
          {deliveries.map((del) => (
            <div
              key={del.id}
              onClick={() => setActiveDelivery(del)}
              className={`p-4 rounded-2xl cursor-pointer border transition-all text-xs ${
                activeDelivery?.id === del.id
                  ? 'border-bakery-500 bg-bakery-50/50 dark:border-bakery-500 dark:bg-bakery-950/20'
                  : 'border-bakery-200 bg-white hover:border-bakery-300 dark:border-bakery-900 dark:bg-[#120a07]'
              }`}
            >
              <div className="flex items-center justify-between font-bold text-bakery-900 dark:text-white">
                <span>Route #DEL-{del.id}</span>
                <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                  del.status === 'Delivered'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                    : del.status === 'Failed'
                    ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                }`}>
                  {del.status}
                </span>
              </div>
              <div className="mt-2 space-y-1 text-bakery-700 dark:text-bakery-350">
                <p className="flex items-center gap-1.5 truncate">
                  <MapPin size={12} className="text-bakery-550" />
                  <span>{del.order?.deliveryAddress}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock size={12} className="text-bakery-550" />
                  <span>Est: {new Date(del.estimatedDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </p>
              </div>
            </div>
          ))}
          {deliveries.length === 0 && (
            <p className="py-12 text-center text-xs text-bakery-500 italic bg-white dark:bg-[#120a07] border border-bakery-200 dark:border-bakery-900 rounded-2xl">
              No deliveries currently assigned to you. Please check back later or contact your manager for route assignments.
            </p>
          )}
        </div>
      </div>

      {/* Selected Shipment Details & Route Simulator */}
      <div className="space-y-6 lg:col-span-2">
        {activeDelivery ? (
          <div className="space-y-6">
            {/* Route Control Panel */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-bakery-100 pb-4 dark:border-bakery-900 gap-3">
                <div>
                  <h3 className="text-sm font-bold text-bakery-900 dark:text-white uppercase tracking-wider">
                    Route #DEL-{activeDelivery.id} Details
                  </h3>
                  <p className="text-[11px] text-bakery-500 mt-1">Customer Order Reference: #ORD-{activeDelivery.orderId}</p>
                </div>

                {/* Status transitions buttons */}
                {['Delivered', 'Failed'].includes(activeDelivery.status) ? (
                  <span className="text-xs font-semibold text-bakery-500 italic">Route Archived</span>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {activeDelivery.status === 'Assigned' && (
                      <button
                        onClick={() => handleStatusUpdate(activeDelivery.id, 'Picked Up')}
                        className="rounded-xl bg-bakery-600 px-4 py-2 text-xs font-bold text-white hover:bg-bakery-700"
                      >
                        Log Pick Up
                      </button>
                    )}
                    {['Assigned', 'Picked Up'].includes(activeDelivery.status) && (
                      <button
                        onClick={() => handleStatusUpdate(activeDelivery.id, 'In Transit')}
                        className="rounded-xl bg-bakery-650 px-4 py-2 text-xs font-bold text-white hover:bg-bakery-700"
                      >
                      Transit
                      </button>
                    )}
                    {activeDelivery.status === 'In Transit' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(activeDelivery.id, 'Delivered')}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 inline-flex items-center gap-1"
                        >
                          <CheckCircle2 size={13} />
                          Delivered items
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(activeDelivery.id, 'Failed')}
                          className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 inline-flex items-center gap-1"
                        >
                          <AlertOctagon size={13} />
                          Failed
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Recipient card details */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2 text-xs">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-bakery-550" />
                    <div>
                      <p className="text-[10px] text-bakery-450 uppercase font-bold tracking-wider">Recipient Name</p>
                      <p className="font-bold text-bakery-900 dark:text-white">{activeDelivery.order?.customer?.username || 'POS Customer'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone size={16} className="text-bakery-550" />
                    <div>
                      <p className="text-[10px] text-bakery-450 uppercase font-bold tracking-wider">Contact Number</p>
                      <p className="font-bold text-bakery-900 dark:text-white">{activeDelivery.order?.customer?.phone || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-bakery-550" />
                    <div>
                      <p className="text-[10px] text-bakery-450 uppercase font-bold tracking-wider">Drop-off Address</p>
                      <p className="font-bold text-bakery-900 dark:text-white truncate max-w-xs">{activeDelivery.order?.deliveryAddress}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-bakery-550" />
                    <div>
                      <p className="text-[10px] text-bakery-450 uppercase font-bold tracking-wider">Estimated Drop-off</p>
                      <p className="font-bold text-bakery-900 dark:text-white">
                        {new Date(activeDelivery.estimatedDeliveryTime).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Live Route Map */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
              <h4 className="mb-4 text-xs font-bold text-bakery-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Map size={16} />
                <span>Nyarugenge at misekigoroye</span>
              </h4>

              <div className="relative h-64 w-full rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 overflow-hidden flex flex-col justify-end p-4">
                {/* Visual simulator drawing */}
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <div className="relative w-full h-full max-w-md border-2 border-dashed border-bakery-200 dark:border-bakery-900/50 rounded-xl flex items-center justify-between px-8">
                    {/* Bakery node */}
                    <div className="flex flex-col items-center gap-1 z-10">
                      <div className="h-10 w-10 rounded-full bg-bakery-600 text-white flex items-center justify-center font-bold text-base shadow-lg">
                        🏪
                      </div>
                      <span className="text-[9px] font-bold text-bakery-800 dark:text-bakery-300">XM Bakery (Kiyovu)</span>
                    </div>

                    {/* Progress tracking line */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-bakery-500 transition-all duration-1000"
                        style={{
                          width: activeDelivery.status === 'Assigned' ? '0%' :
                                 activeDelivery.status === 'Picked Up' ? '25%' :
                                 activeDelivery.status === 'In Transit' ? '65%' : '100%'
                        }}
                      />
                    </div>

                    {/* Dynamic vehicle tracker */}
                    <div 
                      className="absolute left-[16%] top-[34%] transition-all duration-1000 z-10"
                      style={{
                        left: activeDelivery.status === 'Assigned' ? '16%' :
                              activeDelivery.status === 'Picked Up' ? '28%' :
                              activeDelivery.status === 'In Transit' ? '56%' : '75%'
                      }}
                    >
                      <Navigation size={18} className="text-bakery-650 rotate-90 animate-bounce" />
                    </div>

                    {/* Destination node */}
                    <div className="flex flex-col items-center gap-1 z-10">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-base shadow-lg transition-colors ${
                        activeDelivery.status === 'Delivered' ? 'bg-emerald-650 text-white' : 'bg-slate-300 text-slate-800'
                      }`}>
                        {activeDelivery.status === 'Delivered' ? '✅' : '🏠'}
                      </div>
                      <span className="text-[9px] font-bold text-bakery-800 dark:text-bakery-300 truncate max-w-[80px]">
                        {activeDelivery.order?.customer?.username || 'Client'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Kigali locations indicators */}
                <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 dark:text-slate-500 z-10 bg-white/70 dark:bg-black/60 p-2 rounded-lg backdrop-blur-sm">
                  <span>Start: Kiyovu Center</span>
                  <span>Checkpoint: Nyarugenge Market</span>
                  <span>Destination: {activeDelivery.order?.deliveryAddress || 'Client Residence'}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-bakery-200 bg-white p-12 text-center text-bakery-500 dark:border-bakery-900 dark:bg-[#120a07]">
            <p className="text-xs">Select an active route delivery from the left sidebar panel.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
