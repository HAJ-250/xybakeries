import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { 
  ShoppingBag, 
  ShoppingCart, 
  Trash2, 
  MapPin, 
  CreditCard, 
  ChevronRight, 
  Check, 
  Plus, 
  Minus, 
  Eye, 
  AlertCircle 
} from 'lucide-react';
import CustomModal from '../components/CustomModal';

const CustomerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Cart & Checkout Wizard
  const [cart, setCart] = useState([]);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1); // 1 = Review, 2 = Address, 3 = Payment Method
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderTrackingModal, setShowOrderTrackingModal] = useState(false);
  const [message, setMessage] = useState('');

  const fetchCatalogAndOrders = async () => {
    try {
      // Get categories
      const catRes = await axios.get('/api/products/categories');
      if (catRes.data.success) setCategories(catRes.data.categories);

      // Get products
      const prodRes = await axios.get(`/api/products?limit=100${selectedCategory ? `&categoryId=${selectedCategory}` : ''}`);
      if (prodRes.data.success) setProducts(prodRes.data.products);

      // Get customer orders
      const orderRes = await axios.get('/api/orders');
      if (orderRes.data.success) setOrders(orderRes.data.orders);
    } catch (err) {
      console.error('[CustomerDashboard] Error fetching resources:', err);
    }
  };

  useEffect(() => {
    fetchCatalogAndOrders();
  }, [selectedCategory]);

  const addToCart = (product) => {
    if (product.stockQuantity <= 0) {
      alert(`"${product.name}" is out of stock!`);
      return;
    }

    setCart((prev) => {
      const exists = prev.find(item => item.product.id === product.id);
      if (exists) {
        if (exists.quantity >= product.stockQuantity) {
          alert(`Cannot add more. Only ${product.stockQuantity} items in stock.`);
          return prev;
        }
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, amount) => {
    setCart((prev) => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const nQty = item.quantity + amount;
          if (nQty <= 0) return null;
          if (nQty > item.product.stockQuantity) {
            alert(`Only ${item.product.stockQuantity} items in stock.`);
            return item;
          }
          return { ...item, quantity: nQty };
        }
        return item;
      }).filter(Boolean);
    });
  };

  const cartTotal = cart.reduce((acc, item) => acc + (parseFloat(item.product.price) * item.quantity), 0);

  const startCheckout = () => {
    if (cart.length === 0) return;
    setCheckoutStep(1);
    setShowCheckoutModal(true);
  };

  const handleCheckoutSubmit = async () => {
    try {
      const orderPayload = {
        items: cart.map(item => ({ productId: item.product.id, quantity: item.quantity })),
        paymentMethod,
        deliveryAddress: deliveryAddress || 'Kigali Local Delivery',
        notes
      };

      const res = await axios.post('/api/orders', orderPayload);
      if (res.data.success) {
        setMessage(`Order #${res.data.order.id} placed successfully! Check progress status below.`);
        setCart([]);
        setDeliveryAddress('');
        setNotes('');
        setShowCheckoutModal(false);
        fetchCatalogAndOrders();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Checkout failed.');
    }
  };

  const openOrderTracking = (order) => {
    setSelectedOrder(order);
    setShowOrderTrackingModal(true);
  };

  // Timeline helper
  const getTimelineProgress = (status) => {
    const stages = ['Pending', 'Confirmed', 'Baking', 'Ready', 'Out for delivery', 'Delivered'];
    const idx = stages.indexOf(status);
    if (idx === -1) return 0;
    return Math.floor(((idx + 1) / stages.length) * 100);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-bakery-900 to-bakery-950 p-8 text-white shadow-xl flex flex-col justify-center min-h-[160px]">
        <div className="max-w-md space-y-2 z-10">
          <span className="text-3xl">🥖</span>
          <h2 className="text-xl font-extrabold tracking-tight md:text-2xl">XM Bakeries Kigali</h2>
          <p className="text-xs text-bakery-200">
            Freshly baked gourmet breads, mandazis, and pastries delivered straight to your door in Nyarugenge District.
          </p>
        </div>
        {/* Background visual asset overlay */}
        <div className="absolute right-0 top-0 h-full w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-bakery-400/20 to-transparent" />
      </div>

      {message && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-250 p-4 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-355 page-transition">
          {message}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Catalog */}
        <div className="space-y-6 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-lg font-bold text-bakery-950 dark:text-white">Our Bakery Catalog</h3>
            
            {/* Category selection */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedCategory('')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  selectedCategory === ''
                    ? 'bg-bakery-600 text-white'
                    : 'bg-white text-bakery-800 border border-[#ebdcd0] dark:bg-[#120a07] dark:text-bakery-300 dark:border-bakery-900'
                }`}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'bg-bakery-600 text-white'
                      : 'bg-white text-bakery-800 border border-[#ebdcd0] dark:bg-[#120a07] dark:text-bakery-300 dark:border-bakery-900'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Product Cards */}
          <div className="grid gap-4 sm:grid-cols-2">
            {products.map(prod => (
              <div 
                key={prod.id}
                className="rounded-2xl bg-white p-4 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07] flex gap-4 hover:shadow-md transition-shadow"
              >
                <img 
                  src={prod.imageUrl} 
                  alt={prod.name} 
                  className="h-24 w-24 object-cover rounded-xl bg-bakery-50 flex-shrink-0"
                />
                <div className="flex flex-col justify-between flex-grow text-xs">
                  <div>
                    <h4 className="font-bold text-bakery-950 dark:text-white line-clamp-1">{prod.name}</h4>
                    <p className="text-[10px] text-bakery-550 line-clamp-2 mt-1">{prod.description}</p>
                  </div>
                  <div className="mt-2 flex items-end justify-between">
                    <span className="font-extrabold text-bakery-700 dark:text-bakery-300">
                      {parseFloat(prod.price).toLocaleString()} RWF
                    </span>
                    <button
                      onClick={() => addToCart(prod)}
                      className="rounded-lg bg-bakery-600 hover:bg-bakery-700 text-white font-bold py-1 px-3"
                    >
                      Add +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Basket panel */}
        <div className="rounded-2xl bg-white p-5 shadow-sm border border-bakery-200 dark:border-bakery-900 dark:bg-[#120a07] h-fit">
          <h3 className="mb-4 text-xs font-bold text-bakery-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <ShoppingCart size={16} />
            <span>My Shopping Cart</span>
          </h3>

          <div className="divide-y divide-bakery-50 dark:divide-bakery-950/20 max-h-56 overflow-y-auto space-y-3 pb-3 mb-4">
            {cart.map(item => (
              <div key={item.product.id} className="flex items-center justify-between text-xs py-2">
                <div className="flex-1 pr-2 min-w-0">
                  <h4 className="font-bold truncate text-bakery-900 dark:text-white">{item.product.name}</h4>
                  <p className="text-[10px] text-bakery-500 font-medium">
                    {parseFloat(item.product.price).toLocaleString()} RWF
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => updateQuantity(item.product.id, -1)}
                    className="p-1 bg-bakery-50 hover:bg-bakery-100 rounded text-bakery-800 dark:bg-bakery-950 dark:text-bakery-300"
                  >
                    <Minus size={10} />
                  </button>
                  <span className="font-bold text-xs w-4 text-center">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.product.id, 1)}
                    className="p-1 bg-bakery-50 hover:bg-bakery-100 rounded text-bakery-800 dark:bg-bakery-950 dark:text-bakery-300"
                  >
                    <Plus size={10} />
                  </button>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <p className="py-8 text-center text-xs text-bakery-450 italic">Cart is empty.</p>
            )}
          </div>

          <div className="bg-bakery-50 dark:bg-bakery-950/20 border border-bakery-100 dark:border-bakery-900 rounded-xl p-3 flex items-center justify-between text-xs font-bold mb-4">
            <span className="text-bakery-800 dark:text-bakery-300">Total:</span>
            <span>{cartTotal.toLocaleString()} RWF</span>
          </div>

          <button
            onClick={startCheckout}
            disabled={cart.length === 0}
            className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700 transition-colors disabled:opacity-50"
          >
            Checkout Order
          </button>
        </div>
      </div>

      {/* Customer order list history */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
        <h3 className="mb-4 text-xs font-bold text-bakery-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
          <ShoppingBag size={15} />
          <span>My Orders & Live Tracking</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-bakery-100 text-bakery-550 dark:border-bakery-900 dark:text-bakery-400">
                <th className="pb-3">OrderNo</th>
                <th className="pb-3">Items sold</th>
                <th className="pb-3">Total Amount</th>
                <th className="pb-3 text-center">Status</th>
                <th className="pb-3 text-right">Track Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
              {orders.map(order => (
                <tr key={order.id} className="text-bakery-900 dark:text-bakery-200">
                  <td className="py-3.5 font-bold">#ORD-{order.id}</td>
                  <td className="py-3.5 max-w-xs truncate font-medium">
                    {order.items?.map(i => `${i.product?.name} (x${i.quantity})`).join(', ')}
                  </td>
                  <td className="py-3.5 font-extrabold">{parseFloat(order.totalAmount).toLocaleString()} RWF</td>
                  <td className="py-3.5 text-center">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                      order.status === 'Delivered'
                        ? 'bg-emerald-50 text-emerald-700'
                        : order.status === 'Cancelled'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => openOrderTracking(order)}
                      className="rounded-lg border border-bakery-200 bg-white px-2.5 py-1 text-[10px] font-bold text-bakery-800 hover:bg-bakery-50 dark:border-bakery-900 dark:bg-bakery-950/40 dark:text-bakery-200 inline-flex items-center gap-1"
                    >
                      <Eye size={12} />
                      Live Status
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-bakery-500 italic">
                    No any order placed  yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Checkout Wizard Modal */}
      <CustomModal isOpen={showCheckoutModal} onClose={() => setShowCheckoutModal(false)} title={`Checkout Wizard (Step ${checkoutStep} of 3)`}>
        {checkoutStep === 1 && (
          <div className="space-y-4 text-xs">
            <h4 className="font-bold text-bakery-950">Review Your Order</h4>
            <div className="space-y-2 border-b border-bakery-100 pb-3 max-h-40 overflow-y-auto">
              {cart.map(item => (
                <div key={item.product.id} className="flex justify-between font-medium">
                  <span>{item.product.name} (x{item.quantity})</span>
                  <span>{(parseFloat(item.product.price) * item.quantity).toLocaleString()} RWF</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-sm">
              <span>Grand Total:</span>
              <span>{cartTotal.toLocaleString()} RWF</span>
            </div>
            <button
              onClick={() => setCheckoutStep(2)}
              className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700 inline-flex items-center justify-center gap-1"
            >
              <span>Set Delivery location</span>
              <ChevronRight size={14} />
            </button>
          </div>
        )}

        {checkoutStep === 2 && (
          <div className="space-y-4 text-xs">
            <h4 className="font-bold text-bakery-950">Specify Delivery Location in Kigali</h4>
            <div>
              <label className="font-bold text-bakery-800">Address Coordinates</label>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="e.g. Kiyovu Sector, Nyarugenge, Kigali"
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
            <div>
              <label className="font-bold text-bakery-800">Special Instructions / Remarks</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Gate code #452, deliver to 2nd floor"
                className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-3 dark:border-bakery-900"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCheckoutStep(1)}
                className="w-1/3 rounded-xl border border-bakery-200 py-3 text-xs font-bold text-bakery-800"
              >
                Back
              </button>
              <button
                onClick={() => {
                  if (!deliveryAddress) {
                    alert('Please enter a delivery address');
                    return;
                  }
                  setCheckoutStep(3);
                }}
                className="w-2/3 rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white hover:bg-bakery-700"
              >
                Configure Payment
              </button>
            </div>
          </div>
        )}

        {checkoutStep === 3 && (
          <div className="space-y-4 text-xs">
            <h4 className="font-bold text-bakery-950">Choose Payment Method</h4>
            <div className="grid grid-cols-3 gap-2">
              {['Cash', 'Mobile Money', 'Card'].map(method => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`border rounded-xl p-3 text-center font-bold transition-all ${
                    paymentMethod === method
                      ? 'border-bakery-600 bg-bakery-550/10 text-bakery-800'
                      : 'border-bakery-200 text-bakery-600'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>

            <div className="bg-bakery-50 rounded-xl p-3 border border-bakery-100 flex flex-col gap-1">
              <p className="font-bold text-[10px] text-bakery-450 uppercase">Summary Info</p>
              <p>Address: <span className="font-bold">{deliveryAddress}</span></p>
              <p>Payment: <span className="font-bold">{paymentMethod}</span></p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCheckoutStep(2)}
                className="w-1/3 rounded-xl border border-bakery-200 py-3 text-xs font-bold text-bakery-800"
              >
                Back
              </button>
              <button
                onClick={handleCheckoutSubmit}
                className="w-2/3 rounded-xl bg-emerald-650 py-3 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Place Order ({cartTotal.toLocaleString()} RWF)
              </button>
            </div>
          </div>
        )}
      </CustomModal>

      {/* Live Order Status Tracking modal */}
      <CustomModal isOpen={showOrderTrackingModal} onClose={() => setShowOrderTrackingModal(false)} title={`Track Order: #ORD-${selectedOrder?.id}`}>
        {selectedOrder && (
          <div className="space-y-6 text-xs text-bakery-800">
            <div>
              <p className="font-semibold">Current State: <span className="font-extrabold text-bakery-700">{selectedOrder.status}</span></p>
              <p className="text-[10px] text-bakery-500 mt-1">Updates in real time through active WebSockets channels.</p>
            </div>

            {/* Tracking progress bar */}
            <div className="relative h-2 w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-bakery-500 transition-all duration-700"
                style={{ width: `${getTimelineProgress(selectedOrder.status)}%` }}
              />
            </div>

            {/* Timelines grid */}
            <div className="space-y-4 relative border-l border-bakery-200 dark:border-bakery-900 pl-4 py-1">
              {[
                { name: 'Pending', label: 'Order submitted to XM Bakeries system' },
                { name: 'Confirmed', label: 'Order reviewed and processed' },
                { name: 'Baking', label: 'Ingredients mixed and loaves baking in ovens' },
                { name: 'Ready', label: 'Order packaged and ready at Nyarugenge facility' },
                { name: 'Out for delivery', label: 'Delivery Staff dispatched on transit route' },
                { name: 'Delivered', label: 'Shipment handed over and payment confirmed' }
              ].map((stage, idx) => {
                const stages = ['Pending', 'Confirmed', 'Baking', 'Ready', 'Out for delivery', 'Delivered'];
                const currentIdx = stages.indexOf(selectedOrder.status);
                const isPassed = stages.indexOf(stage.name) <= currentIdx && selectedOrder.status !== 'Cancelled';
                
                return (
                  <div key={stage.name} className="relative flex gap-3">
                    <span className={`absolute -left-[21px] top-0 h-3 w-3 rounded-full border-2 ${
                      isPassed ? 'bg-bakery-600 border-bakery-650' : 'bg-white border-bakery-200'
                    }`} />
                    <div>
                      <p className={`font-bold ${isPassed ? 'text-bakery-950 dark:text-white' : 'text-bakery-450'}`}>{stage.name}</p>
                      <p className="text-[10px] text-bakery-500">{stage.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CustomModal>
    </div>
  );
};

export default CustomerDashboard;
