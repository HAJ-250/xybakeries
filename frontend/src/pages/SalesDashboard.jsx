import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  CreditCard, 
  DollarSign, 
  Smartphone, 
  User, 
  Plus, 
  Minus, 
  Printer 
} from 'lucide-react';

const SalesDashboard = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Cart state
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderMessage, setOrderMessage] = useState({ type: '', text: '' });
  const [recentOrders, setRecentOrders] = useState([]);

  const fetchData = async () => {
    try {
      // Get categories
      const catRes = await axios.get('/api/products/categories');
      if (catRes.data.success) {
        setCategories(catRes.data.categories);
      }

      // Get products (no page limit to show in catalog)
      const prodRes = await axios.get(`/api/products?limit=100${selectedCategory ? `&categoryId=${selectedCategory}` : ''}`);
      if (prodRes.data.success) {
        setProducts(prodRes.data.products);
      }

      // Get recent orders
      const orderRes = await axios.get('/api/orders?limit=5');
      if (orderRes.data.success) {
        setRecentOrders(orderRes.data.orders.slice(0, 5));
      }
    } catch (err) {
      console.error('[SalesDashboard] Error loading resources:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCategory]);

  const handleSearchChange = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    try {
      const prodRes = await axios.get(`/api/products?limit=100&search=${val}${selectedCategory ? `&categoryId=${selectedCategory}` : ''}`);
      if (prodRes.data.success) {
        setProducts(prodRes.data.products);
      }
    } catch (err) {
      console.error('[SalesDashboard] Search error:', err);
    }
  };

  const addToCart = (product) => {
    if (product.stockQuantity <= 0) {
      alert(`"${product.name}" is out of stock!`);
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockQuantity) {
          alert(`Cannot add more. Only ${product.stockQuantity} items in stock.`);
          return prevCart;
        }
        return prevCart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, amount) => {
    setCart((prevCart) => {
      return prevCart.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + amount;
          if (newQty <= 0) return null;
          if (newQty > item.product.stockQuantity) {
            alert(`Only ${item.product.stockQuantity} items available in stock.`);
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(Boolean);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = cart.reduce((acc, item) => acc + (parseFloat(item.product.price) * item.quantity), 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setOrderMessage({ type: '', text: '' });

    const orderPayload = {
      items: cart.map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      })),
      paymentMethod,
      deliveryAddress: 'In-store POS checkout',
      notes: notes || 'POS Order'
    };

    try {
      const res = await axios.post('/api/orders', orderPayload);
      if (res.data.success) {
        setOrderMessage({ type: 'success', text: `Order #${res.data.order.id} placed successfully!` });
        clearCart();
        setNotes('');
        fetchData(); // refresh lists
      }
    } catch (err) {
      setOrderMessage({ type: 'error', text: err.response?.data?.message || 'Checkout failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintInvoice = (orderId) => {
    window.open(`http://localhost:5000/api/orders/${orderId}/invoice`, '_blank');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Catalog Section */}
      <div className="space-y-6 lg:col-span-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">POS Cashier Counter</h2>
            <p className="text-xs text-bakery-550 dark:text-bakery-400">In-store POS purchase logs and stock check</p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-bakery-500">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search products or SKU..."
              className="w-full rounded-xl border border-bakery-200 py-2 pl-9 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
            />
          </div>
        </div>

        {/* Category filtering tab */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === ''
                ? 'bg-bakery-600 text-white'
                : 'bg-white text-bakery-800 border border-[#ebdcd0] hover:bg-bakery-50 dark:bg-[#120a07] dark:text-bakery-205 dark:border-bakery-900'
            }`}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-bakery-600 text-white'
                  : 'bg-white text-bakery-800 border border-[#ebdcd0] hover:bg-bakery-50 dark:bg-[#120a07] dark:text-bakery-205 dark:border-bakery-900'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((prod) => (
            <div
              key={prod.id}
              onClick={() => addToCart(prod)}
              className={`group flex flex-col justify-between cursor-pointer rounded-2xl bg-white p-4 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07] hover:border-bakery-400 dark:hover:border-bakery-650 transition-all`}
            >
              <div className="relative h-32 w-full overflow-hidden rounded-xl bg-bakery-50 dark:bg-bakery-950/20">
                <img
                  src={prod.imageUrl}
                  alt={prod.name}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
                {prod.stockQuantity <= prod.thresholdQuantity && (
                  <span className={`absolute right-2 top-2 rounded-md px-1.5 py-0.5 text-[9px] font-bold text-white ${
                    prod.stockQuantity === 0 ? 'bg-red-650' : 'bg-amber-600'
                  }`}>
                    {prod.stockQuantity === 0 ? 'OUT' : `LOW: ${prod.stockQuantity}`}
                  </span>
                )}
              </div>
              <div className="mt-3">
                <h4 className="text-xs font-bold text-bakery-950 dark:text-white line-clamp-1">{prod.name}</h4>
                <p className="text-[10px] text-bakery-450 mt-0.5 font-medium">{prod.sku}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-bakery-700 dark:text-bakery-300">
                    {parseFloat(prod.price).toLocaleString()} RWF
                  </span>
                  <span className="text-[10px] text-bakery-500 font-medium">Stock: {prod.stockQuantity}</span>
                </div>
              </div>
            </div>
          ))}
          {products.length === 0 && (
            <div className="col-span-full py-12 text-center text-bakery-500 text-xs">
              No products found matching filters.
            </div>
          )}
        </div>

        {/* Recent orders table */}
        <div className="rounded-2xl bg-white p-5 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
          <h3 className="mb-4 text-xs font-bold text-bakery-900 dark:text-white uppercase tracking-wide">Recent POS transactions</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-bakery-100 text-bakery-500 dark:border-bakery-900 dark:text-bakery-400">
                  <th className="pb-2">Order ID</th>
                  <th className="pb-2">Customer</th>
                  <th className="pb-2 text-right">Amount</th>
                  <th className="pb-2 text-center">Status</th>
                  <th className="pb-2 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="text-bakery-800 dark:text-bakery-200">
                    <td className="py-2.5 font-medium">#ORD-{ord.id}</td>
                    <td className="py-2.5">{ord.customer?.username || 'Guest / Walk-in'}</td>
                    <td className="py-2.5 text-right font-semibold">{parseFloat(ord.totalAmount).toLocaleString()} RWF</td>
                    <td className="py-2.5 text-center">
                      <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold ${
                        ord.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => handlePrintInvoice(ord.id)}
                        className="rounded-lg p-1 text-bakery-600 hover:bg-bakery-100 dark:text-bakery-400 dark:hover:bg-bakery-950"
                        title="Download Invoice PDF"
                      >
                        <Printer size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Cart side panel (POS register) */}
      <div className="rounded-2xl bg-white p-6 shadow-md border border-bakery-200 dark:border-bakery-900 dark:bg-[#120a07] h-fit sticky top-24">
        <div className="mb-4 flex items-center justify-between border-b border-bakery-100 pb-3 dark:border-bakery-900">
          <h3 className="flex items-center gap-2 text-sm font-bold text-bakery-950 dark:text-white">
            <ShoppingCart size={18} />
            <span>Active Basket</span>
          </h3>
          <button
            onClick={clearCart}
            className="text-[10px] font-semibold text-rose-650 hover:underline flex items-center gap-1"
          >
            <Trash2 size={12} />
            Clear
          </button>
        </div>

        {orderMessage.text && (
          <div className={`mb-4 rounded-xl p-3 text-xs font-semibold ${
            orderMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
          }`}>
            {orderMessage.text}
          </div>
        )}

        {/* Cart items list */}
        <div className="max-h-64 overflow-y-auto space-y-3 mb-6">
          {cart.map((item) => (
            <div key={item.product.id} className="flex items-center justify-between text-xs py-1">
              <div className="flex-1 min-w-0 pr-2">
                <h4 className="font-semibold text-bakery-900 dark:text-white truncate">{item.product.name}</h4>
                <p className="text-[10px] text-bakery-500 font-medium">
                  {parseFloat(item.product.price).toLocaleString()} RWF
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => updateQuantity(item.product.id, -1)}
                  className="rounded-lg bg-bakery-100 p-1 text-bakery-800 hover:bg-bakery-200 dark:bg-bakery-950 dark:text-bakery-300"
                >
                  <Minus size={11} />
                </button>
                <span className="font-bold w-4 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.product.id, 1)}
                  className="rounded-lg bg-bakery-100 p-1 text-bakery-800 hover:bg-bakery-200 dark:bg-bakery-950 dark:text-bakery-300"
                >
                  <Plus size={11} />
                </button>
              </div>
            </div>
          ))}
          {cart.length === 0 && (
            <p className="py-12 text-center text-xs text-bakery-450 italic">Basket is currently empty.</p>
          )}
        </div>

        {/* Checkout config form */}
        <form onSubmit={handleCheckout} className="space-y-4 border-t border-bakery-100 pt-4 dark:border-bakery-900">
          <div>
            <label className="text-[10px] font-bold text-bakery-800 dark:text-bakery-300 uppercase tracking-wider">Payment Method</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                { name: 'Cash', icon: DollarSign },
                { name: 'Mobile Money', icon: Smartphone },
                { name: 'Card', icon: CreditCard }
              ].map((method) => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.name}
                    type="button"
                    onClick={() => setPaymentMethod(method.name)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-all ${
                      paymentMethod === method.name
                        ? 'border-bakery-600 bg-bakery-50 text-bakery-800 dark:bg-bakery-950/40 dark:text-white'
                        : 'border-bakery-200 bg-white text-bakery-700 hover:bg-bakery-50 dark:border-bakery-900 dark:bg-transparent dark:text-bakery-300'
                    }`}
                  >
                    <Icon size={14} />
                    <span className="text-[9px] font-bold whitespace-nowrap">{method.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-bakery-800 dark:text-bakery-300 uppercase tracking-wider">Customer / Order Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Walk-in client, slicing requested"
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2 px-3 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
            />
          </div>

          {/* Grand total summary */}
          <div className="bg-bakery-50 dark:bg-bakery-950/20 rounded-xl p-3 flex items-center justify-between text-xs font-bold border border-bakery-100 dark:border-bakery-900 mt-2">
            <span className="text-bakery-800 dark:text-bakery-300">Grand Total:</span>
            <span className="text-base text-bakery-950 dark:text-white">
              {cartTotal.toLocaleString()} RWF
            </span>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0 || submitting}
            className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Confirming Order...' : 'Confirm & Print Invoice'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SalesDashboard;
