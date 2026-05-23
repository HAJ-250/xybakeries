import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserSquare2, Plus, Mail, Phone, MapPin } from 'lucide-react';
import CustomModal from '../components/CustomModal';

const SuppliersList = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: ''
  });
  const [message, setMessage] = useState('');

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/inventory/suppliers');
      if (res.data.success) {
        setSuppliers(res.data.suppliers);
      }
    } catch (err) {
      console.error('[SuppliersList] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/inventory/suppliers', formData);
      if (res.data.success) {
        setMessage(`Supplier "${formData.name}" registered successfully.`);
        setShowModal(false);
        setFormData({ name: '', contactPerson: '', email: '', phone: '', address: '' });
        fetchSuppliers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to register supplier.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-bakery-500 border-t-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-bakery-800 dark:text-bakery-200">Retrieving Suppliers...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">Material Suppliers</h2>
          <p className="text-xs text-bakery-550 dark:text-bakery-400">Manage external supply chain routes and contact channels</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-bakery-650 px-4 py-2.5 text-xs font-bold text-white hover:bg-bakery-700 transition-all shadow-md shadow-bakery-700/10"
        >
          <Plus size={16} />
          <span>Register Supplier</span>
        </button>
      </div>

      {message && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-250 p-4 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-355 page-transition">
          {message}
        </div>
      )}

      {/* Suppliers Table grid */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-bakery-100 text-bakery-550 dark:border-bakery-900 dark:text-bakery-400">
                <th className="pb-3">Supplier Name</th>
                <th className="pb-3">Contact Person</th>
                <th className="pb-3">Email Address</th>
                <th className="pb-3">Phone</th>
                <th className="pb-3">Address Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
              {suppliers.map((sup) => (
                <tr key={sup.id} className="text-bakery-900 dark:text-bakery-200">
                  <td className="py-4 font-bold flex items-center gap-2">
                    <UserSquare2 size={15} className="text-bakery-600" />
                    <span>{sup.name}</span>
                  </td>
                  <td className="py-4 font-semibold">{sup.contactPerson || 'N/A'}</td>
                  <td className="py-4 font-medium">{sup.email || 'N/A'}</td>
                  <td className="py-4 font-semibold text-bakery-700 dark:text-bakery-300">{sup.phone || 'N/A'}</td>
                  <td className="py-4 truncate max-w-[200px]">{sup.address || 'Kigali'}</td>
                </tr>
              ))}
              {suppliers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-bakery-500 italic">No registered suppliers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Supplier Modal */}
      <CustomModal isOpen={showModal} onClose={() => setShowModal(false)} title="Register Supplier File">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-bakery-800">Supplier Company Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Nyarugenge Sugar Millers"
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
            />
          </div>

          <div>
            <label className="font-bold text-bakery-800">Contact Person Name</label>
            <input
              type="text"
              value={formData.contactPerson}
              onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              placeholder="e.g. Keza Aline"
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-bakery-800">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="sales@company.rw"
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
            <div>
              <label className="font-bold text-bakery-800">Phone Contact</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+250 788 000 000"
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-bakery-800">Address / Location Details</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Sector, District, Province"
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700 transition-colors"
          >
            Register Supplier
          </button>
        </form>
      </CustomModal>
    </div>
  );
};

export default SuppliersList;
