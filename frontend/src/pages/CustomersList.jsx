import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Eye, Mail, Phone, Calendar } from 'lucide-react';
import CustomModal from '../components/CustomModal';

const CustomersList = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Detail Modal
  const [selectedCust, setSelectedCust] = useState(null);
  const [custOrders, setCustOrders] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/customers');
      if (res.data.success) {
        setCustomers(res.data.customers);
      }
    } catch (err) {
      console.error('[CustomersList] Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openDetails = async (cust) => {
    setSelectedCust(cust);
    setShowModal(true);
    try {
      const res = await axios.get(`/api/customers/${cust.id}`);
      if (res.data.success) {
        setCustOrders(res.data.orders);
      }
    } catch (err) {
      console.error('[CustomersList] Error fetching customer orders:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-bakery-500 border-t-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-bakery-800 dark:text-bakery-200">Retrieving Customer Registry...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">Customer Database</h2>
        <p className="text-xs text-bakery-550 dark:text-bakery-400">Manage client directory, review sales history, and phone contacts</p>
      </div>

      {/* Customer registry table */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-bakery-100 text-bakery-550 dark:border-bakery-900 dark:text-bakery-400">
                <th className="pb-3">Username</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Phone</th>
                <th className="pb-3">Location</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
              {customers.map((cust) => (
                <tr key={cust.id} className="text-bakery-900 dark:text-bakery-200">
                  <td className="py-4 font-bold flex items-center gap-2">
                    <Users size={14} className="text-bakery-500" />
                    <span>{cust.username}</span>
                  </td>
                  <td className="py-4 font-medium">{cust.email}</td>
                  <td className="py-4 font-semibold">{cust.phone || 'N/A'}</td>
                  <td className="py-4 truncate max-w-[200px]">{cust.address || 'Kigali'}</td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => openDetails(cust)}
                      className="rounded-lg border border-bakery-200 bg-white px-2.5 py-1 text-[11px] font-bold text-bakery-800 hover:bg-bakery-50 dark:border-bakery-900 dark:bg-bakery-950/40 dark:text-bakery-200 transition-colors inline-flex items-center gap-1"
                    >
                      <Eye size={12} />
                      Sales History
                    </button>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-bakery-500 italic">No registered customers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Sales History Modal */}
      <CustomModal isOpen={showModal} onClose={() => setShowModal(false)} title={`Customer File: ${selectedCust?.username}`}>
        {selectedCust && (
          <div className="space-y-6 text-xs text-bakery-800">
            {/* Account Card details */}
            <div className="rounded-2xl border border-bakery-100 bg-bakery-50/20 dark:border-bakery-950 dark:bg-bakery-950/10 p-4 space-y-2">
              <p className="flex items-center gap-1.5"><Mail size={12} className="text-bakery-500" /> <span className="font-bold">Email:</span> {selectedCust.email}</p>
              <p className="flex items-center gap-1.5"><Phone size={12} className="text-bakery-500" /> <span className="font-bold">Phone:</span> {selectedCust.phone || 'N/A'}</p>
              <p className="flex items-center gap-1.5"><Calendar size={12} className="text-bakery-500" /> <span className="font-bold">Member Since:</span> {new Date(selectedCust.createdAt).toLocaleDateString()}</p>
            </div>

            {/* Sales Table list */}
            <div>
              <h4 className="font-bold text-bakery-950 mb-3">Recent Purchase Logs</h4>
              <div className="max-h-52 overflow-y-auto space-y-2.5">
                {custOrders.map(ord => (
                  <div key={ord.id} className="p-3 border border-bakery-100 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold">Order #ORD-{ord.id}</p>
                      <p className="text-[10px] text-bakery-450 mt-0.5">{new Date(ord.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold">{parseFloat(ord.totalAmount).toLocaleString()} RWF</p>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                        ord.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>{ord.status}</span>
                    </div>
                  </div>
                ))}
                {custOrders.length === 0 && (
                  <p className="py-4 text-center italic text-bakery-450">No orders recorded for this customer.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </CustomModal>
    </div>
  );
};

export default CustomersList;
