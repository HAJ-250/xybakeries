import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { Plus, Edit, Trash2, ShieldAlert } from 'lucide-react';
import CustomModal from '../components/CustomModal';

const ProductManagement = () => {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null); // null if creating new
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    sku: '',
    stockQuantity: '0',
    thresholdQuantity: '10',
    categoryId: '',
    imageUrl: '',
    expiryDate: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const prodRes = await axios.get('/api/products?limit=100');
      if (prodRes.data.success) setProducts(prodRes.data.products);
      
      const catRes = await axios.get('/api/products/categories');
      if (catRes.data.success) {
        setCategories(catRes.data.categories);
        if (catRes.data.categories.length > 0 && !formData.categoryId) {
          setFormData(prev => ({ ...prev, categoryId: catRes.data.categories[0].id }));
        }
      }
    } catch (err) {
      console.error('[ProductManagement] Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      stockQuantity: '20',
      thresholdQuantity: '5',
      categoryId: categories[0]?.id || '',
      imageUrl: '',
      expiryDate: ''
    });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      sku: product.sku,
      stockQuantity: product.stockQuantity.toString(),
      thresholdQuantity: product.thresholdQuantity.toString(),
      categoryId: product.categoryId,
      imageUrl: product.imageUrl || '',
      expiryDate: product.expiryDate ? product.expiryDate.split('T')[0] : ''
    });
    setShowModal(true);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await axios.delete(`/api/products/${productId}`);
      if (res.data.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        stockQuantity: parseInt(formData.stockQuantity, 10),
        thresholdQuantity: parseInt(formData.thresholdQuantity, 10)
      };

      let res;
      if (editProduct) {
        res = await axios.put(`/api/products/${editProduct.id}`, payload);
      } else {
        res = await axios.post('/api/products', payload);
      }

      if (res.data.success) {
        setShowModal(false);
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Submission failed.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-bakery-500 border-t-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-bakery-800 dark:text-bakery-200">Loading Product Catalog...</p>
      </div>
    );
  }

  const isStaffWriter = ['Admin', 'Inventory Manager'].includes(user?.role);

  return (
    <div className="space-y-6">
      {/* Upper header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">Product Catalog</h2>
          <p className="text-xs text-bakery-550 dark:text-bakery-400">Configure catalog prices, quantities, and image assets</p>
        </div>

        {isStaffWriter && (
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-bakery-650 px-4 py-2.5 text-xs font-bold text-white hover:bg-bakery-700 transition-all shadow-md shadow-bakery-700/10"
          >
            <Plus size={16} />
            <span>Create Product</span>
          </button>
        )}
      </div>

      {/* Products table list */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-bakery-100 text-bakery-550 dark:border-bakery-900 dark:text-bakery-400">
                <th className="pb-3">Product Name</th>
                <th className="pb-3">SKU</th>
                <th className="pb-3">Category</th>
                <th className="pb-3 text-right">Price</th>
                <th className="pb-3 text-center">Remaining Stock</th>
                {isStaffWriter && <th className="pb-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
              {products.map((prod) => (
                <tr key={prod.id} className="text-bakery-900 dark:text-bakery-200">
                  <td className="py-4 flex items-center gap-3">
                    <img 
                      src={prod.imageUrl} 
                      alt={prod.name} 
                      className="h-10 w-10 object-cover rounded-lg bg-bakery-50 flex-shrink-0"
                    />
                    <span className="font-bold">{prod.name}</span>
                  </td>
                  <td className="py-4 font-mono font-medium text-bakery-600">{prod.sku}</td>
                  <td className="py-4 font-semibold">{prod.category?.name}</td>
                  <td className="py-4 text-right font-extrabold">{parseFloat(prod.price).toLocaleString()} RWF</td>
                  <td className="py-4 text-center">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      prod.stockQuantity <= prod.thresholdQuantity
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                    }`}>
                      {prod.stockQuantity} Remaining
                    </span>
                  </td>
                  {isStaffWriter && (
                    <td className="py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="rounded-lg p-1 text-bakery-600 hover:bg-bakery-100 dark:text-bakery-450 dark:hover:bg-bakery-950"
                        >
                          <Edit size={16} />
                        </button>
                        {user.role === 'Admin' && (
                          <button
                            onClick={() => handleDelete(prod.id)}
                            className="rounded-lg p-1 text-rose-650 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/20"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit product modal */}
      <CustomModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editProduct ? 'Edit Catalog Product' : 'Create New Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-bakery-800">Product Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Cardamom Bun"
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
            />
          </div>

          <div>
            <label className="font-bold text-bakery-800">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide a small catalog description..."
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2 px-3 dark:border-bakery-900 h-16 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-bakery-800">Price (RWF)</label>
              <input
                type="number"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="e.g. 1500"
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
            <div>
              <label className="font-bold text-bakery-800">PRODUCT Code</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="SKU-CODE"
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-bakery-800">Initial Stock</label>
              <input
                type="number"
                required
                value={formData.stockQuantity}
                onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
            <div>
              <label className="font-bold text-bakery-800">Low Alert Threshold</label>
              <input
                type="number"
                required
                value={formData.thresholdQuantity}
                onChange={(e) => setFormData({ ...formData, thresholdQuantity: e.target.value })}
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-bakery-800">Category Tag</label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-bakery-800">Expiry Date</label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-bakery-800">Cloudinary Image URL</label>
            <input
              type="text"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700 transition-colors"
          >
            {editProduct ? 'Save Changes' : 'Create Product'}
          </button>
        </form>
      </CustomModal>
    </div>
  );
};

export default ProductManagement;
