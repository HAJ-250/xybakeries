import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Plus, 
  Warehouse, 
  UserSquare2, 
  ChevronRight, 
  AlertTriangle, 
  RefreshCcw, 
  Edit 
} from 'lucide-react';
import CustomModal from '../components/CustomModal';

const InventoryDashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [restockQty, setRestockQty] = useState('');
  
  const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
  const [newMaterial, setNewMaterial] = useState({
    materialName: '',
    quantity: '',
    unit: 'kg',
    thresholdQuantity: '5.00',
    supplierId: ''
  });

  const [message, setMessage] = useState('');

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const invRes = await axios.get('/api/inventory');
      if (invRes.data.success) {
        setInventory(invRes.data.inventory);
      }
      const supRes = await axios.get('/api/inventory/suppliers');
      if (supRes.data.success) {
        setSuppliers(supRes.data.suppliers);
      }
    } catch (err) {
      console.error('[InventoryDashboard] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const openRestock = (material) => {
    setSelectedMaterial(material);
    setRestockQty(material.quantity.toString());
    setShowRestockModal(true);
  };

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMaterial) return;

    try {
      const res = await axios.put(`/api/inventory/${selectedMaterial.id}`, {
        quantity: parseFloat(restockQty)
      });
      if (res.data.success) {
        setMessage(`Successfully adjusted stock for ${selectedMaterial.materialName}`);
        setShowRestockModal(false);
        fetchInventory();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update stock.');
    }
  };

  const handleAddMaterialSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/inventory', {
        ...newMaterial,
        quantity: parseFloat(newMaterial.quantity || '0'),
        thresholdQuantity: parseFloat(newMaterial.thresholdQuantity || '5')
      });
      if (res.data.success) {
        setMessage(`Registered new raw material: ${newMaterial.materialName}`);
        setShowAddMaterialModal(false);
        setNewMaterial({ materialName: '', quantity: '', unit: 'kg', thresholdQuantity: '5.00', supplierId: '' });
        fetchInventory();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create item.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-bakery-500 border-t-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-bakery-800 dark:text-bakery-200">Syncing Ingredient Database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">Warehouse Inventory</h2>
          <p className="text-xs text-bakery-550 dark:text-bakery-400">Raw materials management and ingredient restock thresholds</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddMaterialModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-bakery-650 px-4 py-2.5 text-xs font-bold text-white hover:bg-bakery-700 transition-all shadow-md shadow-bakery-700/10"
          >
            <Plus size={16} />
            <span>Add ingridient</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-250 p-4 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-355 page-transition">
          {message}
        </div>
      )}

      {/* Stock list table */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-bakery-100 text-bakery-500 dark:border-bakery-900 dark:text-bakery-400">
                <th className="pb-3 font-semibold">Ingredient Name</th>
                <th className="pb-3 font-semibold text-center">Remaining Stock</th>
                <th className="pb-3 font-semibold text-center">Minimum Threshold</th>
                <th className="pb-3 font-semibold">Supplier Source</th>
                <th className="pb-3 font-semibold text-center">Status</th>
                <th className="pb-3 font-semibold text-right">Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
              {inventory.map((mat) => (
                <tr key={mat.id} className="text-bakery-900 dark:text-bakery-200">
                  <td className="py-4 font-bold flex items-center gap-2">
                    <Warehouse size={14} className="text-bakery-500" />
                    <span>{mat.materialName}</span>
                  </td>
                  <td className="py-4 text-center font-extrabold text-sm">
                    {parseFloat(mat.quantity).toFixed(2)} {mat.unit}
                  </td>
                  <td className="py-4 text-center text-bakery-500 font-medium">
                    {parseFloat(mat.thresholdQuantity).toFixed(2)} {mat.unit}
                  </td>
                  <td className="py-4 font-medium text-bakery-700 dark:text-bakery-300">
                    {mat.supplier?.name || 'Local Store'}
                  </td>
                  <td className="py-4 text-center">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      mat.status === 'In Stock'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                        : mat.status === 'Low'
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-450'
                    }`}>
                      {mat.status !== 'In Stock' && <AlertTriangle size={10} />}
                      <span>{mat.status}</span>
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      onClick={() => openRestock(mat)}
                      className="rounded-lg border border-bakery-200 bg-white px-2.5 py-1 text-[11px] font-bold text-bakery-800 hover:bg-bakery-50 dark:border-bakery-900 dark:bg-bakery-950/40 dark:text-bakery-200 transition-colors inline-flex items-center gap-1"
                    >
                      <RefreshCcw size={12} />
                      Adjust
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      <CustomModal 
        isOpen={showRestockModal} 
        onClose={() => setShowRestockModal(false)} 
        title={`Adjust Stock Level: ${selectedMaterial?.materialName}`}
      >
        {selectedMaterial && (
          <form onSubmit={handleRestockSubmit} className="space-y-4">
            <div>
              <p className="text-xs text-bakery-500">
                Update the physical count of this material. Decreasing quantity will notify managers if thresholds are breached.
              </p>
            </div>
            <div>
              <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">
                Quantity Count ({selectedMaterial.unit})
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={restockQty}
                onChange={(e) => setRestockQty(e.target.value)}
                placeholder="e.g. 150.00"
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700 transition-colors"
            >
              Update Inventory Count
            </button>
          </form>
        )}
      </CustomModal>

      {/* Add Raw Material Modal */}
      <CustomModal
        isOpen={showAddMaterialModal}
        onClose={() => setShowAddMaterialModal(false)}
        title="Add New Raw Material"
      >
        <form onSubmit={handleAddMaterialSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Material Name</label>
            <input
              type="text"
              required
              value={newMaterial.materialName}
              onChange={(e) => setNewMaterial({ ...newMaterial, materialName: e.target.value })}
              placeholder="e.g. Cardamom Seeds"
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Initial Quantity</label>
              <input
                type="number"
                step="0.01"
                required
                value={newMaterial.quantity}
                onChange={(e) => setNewMaterial({ ...newMaterial, quantity: e.target.value })}
                placeholder="e.g. 10.00"
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Unit Type</label>
              <select
                value={newMaterial.unit}
                onChange={(e) => setNewMaterial({ ...newMaterial, unit: e.target.value })}
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="L">L (Liter)</option>
                <option value="pcs">pcs (Pieces)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Alert Limit Threshold</label>
            <input
              type="number"
              step="0.01"
              required
              value={newMaterial.thresholdQuantity}
              onChange={(e) => setNewMaterial({ ...newMaterial, thresholdQuantity: e.target.value })}
              placeholder="e.g. 5.00"
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Associated Supplier</label>
            <select
              value={newMaterial.supplierId}
              onChange={(e) => setNewMaterial({ ...newMaterial, supplierId: e.target.value })}
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
            >
              <option value="">-- Select Supplier --</option>
              {suppliers.map(sup => (
                <option key={sup.id} value={sup.id}>{sup.name}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700 transition-colors"
          >
            Create & Log Ingredient
          </button>
        </form>
      </CustomModal>
    </div>
  );
};

export default InventoryDashboard;
