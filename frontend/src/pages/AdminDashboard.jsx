import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Package, TrendingUp, AlertTriangle, ImagePlus, UserCircle, DollarSign, Edit, Trash2, CheckCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview'); // overview, products, orders

  // Product form state
  const [productForm, setProductForm] = useState({ name: '', description: '', price: '', stock: '', category: '' });
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, prodRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/products')
      ]);
      setStats(statsRes.data);
      setProducts(prodRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(productForm).forEach(key => formData.append(key, productForm[key]));
    if (image) formData.append('image', image);

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        alert('Product updated successfully!');
      } else {
        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        alert('Product created successfully!');
      }
      setProductForm({ name: '', description: '', price: '', stock: '', category: '' });
      setImage(null);
      setEditingId(null);
      fetchData();
    } catch (err) {
      alert('Error saving product');
    }
  };

  const handleEditInit = (p) => {
    setProductForm({ name: p.name, description: p.description, price: p.price, stock: p.stock, category: p.category });
    setEditingId(p.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this part?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchData();
    } catch (err) {
      alert('Cannot delete product, it may have associated orders.');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      fetchData();
    } catch (err) {
      alert('Error updating order status');
    }
  };

  if (loading && !stats) return <div className="flex justify-center py-32"><div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="bg-slate-50 min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Tabs */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <div className="mb-4 md:mb-0">
            <h1 className="text-3xl font-black text-dark flex items-center gap-3"><UserCircle className="text-primary w-8 h-8"/> Admin Portal</h1>
            <p className="text-slate-500 font-medium mt-1">Manage Store Inventory and Orders</p>
          </div>
          <div className="flex bg-slate-100 p-1.5 rounded-full border border-slate-200">
            <button onClick={() => setTab('overview')} className={`px-6 py-2 rounded-full font-bold text-sm transition-all ${tab === 'overview' ? 'bg-white text-dark shadow-sm' : 'text-slate-500 hover:text-dark'}`}>Overview</button>
            <button onClick={() => setTab('products')} className={`px-6 py-2 rounded-full font-bold text-sm transition-all ${tab === 'products' ? 'bg-white text-dark shadow-sm' : 'text-slate-500 hover:text-dark'}`}>Inventory Logs</button>
            <button onClick={() => setTab('orders')} className={`px-6 py-2 rounded-full font-bold text-sm transition-all ${tab === 'orders' ? 'bg-white text-dark shadow-sm' : 'text-slate-500 hover:text-dark'}`}>Manage Orders</button>
          </div>
        </div>

        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-5 hover:shadow-md transition-shadow">
                <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center shrink-0 border border-blue-100">
                  <Package size={28} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Products</p>
                  <h3 className="text-3xl font-black text-dark">{stats?.totalProducts || 0}</h3>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-5 hover:shadow-md transition-shadow">
                <div className="w-16 h-16 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center shrink-0 border border-green-100">
                  <TrendingUp size={28} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Orders</p>
                  <h3 className="text-3xl font-black text-dark">{stats?.totalOrders || 0}</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-5 hover:shadow-md transition-shadow">
                <div className="w-16 h-16 bg-purple-50 text-purple-500 rounded-2xl flex items-center justify-center shrink-0 border border-purple-100">
                  <DollarSign size={28} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Sales</p>
                  <h3 className="text-3xl font-black text-dark">${stats?.totalSales?.toFixed(2) || '0.00'}</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-red-50 flex items-center gap-5 hover:shadow-md transition-shadow">
                <div className="w-16 h-16 bg-red-100 text-red-500 rounded-2xl flex items-center justify-center shrink-0">
                  <AlertTriangle size={28} />
                </div>
                <div>
                  <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-1">Low Stock</p>
                  <h3 className="text-3xl font-black text-red-600">{stats?.lowStockProducts?.length || 0} items</h3>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
               <h2 className="text-2xl font-black text-dark mb-6 border-b border-slate-100 pb-4">Needs Attention (Low Stock)</h2>
               {stats?.lowStockProducts?.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {stats.lowStockProducts.map(p => (
                     <div key={p.id} className="flex justify-between items-center p-4 bg-orange-50 rounded-2xl border border-orange-100">
                       <div>
                         <p className="font-bold text-dark">{p.name}</p>
                         <p className="text-sm font-medium text-slate-500">Only {p.stock} units left!</p>
                       </div>
                       <button onClick={() => {setTab('products'); handleEditInit(p);}} className="text-primary font-bold hover:underline">Restock</button>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="text-slate-500 flex items-center gap-2"><CheckCircle className="text-green-500"/> All inventory is perfectly stocked!</div>
               )}
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-white rounded-3xl shadow-sm border border-slate-200 p-8 h-fit sticky top-24">
              <h2 className="text-2xl font-black text-dark mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
                <ImagePlus className="text-primary"/> {editingId ? 'Edit Product' : 'Add New Part'}
              </h2>
              <form onSubmit={handleSaveProduct} className="space-y-4">
                <input type="text" placeholder="Product Name" required value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary font-medium"/>
                <input type="text" placeholder="Category (e.g. Engine)" required value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary font-medium"/>
                <div className="flex gap-4">
                  <input type="number" step="0.01" placeholder="Price" required value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-1/2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary font-medium"/>
                  <input type="number" placeholder="Total Stock" required value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} className="w-1/2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary font-medium"/>
                </div>
                <textarea placeholder="Description" required value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary font-medium h-24 resize-none"></textarea>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Product Image {editingId && '(Optional to keep old)'}</label>
                  <input type="file" onChange={e => setImage(e.target.files[0])} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 transition-colors cursor-pointer"/>
                </div>
                {editingId && (
                  <button type="button" onClick={() => {setEditingId(null); setProductForm({ name: '', description: '', price: '', stock: '', category: '' })}} className="w-full text-center text-slate-500 hover:text-dark font-bold text-sm py-2">
                    Cancel Editing
                  </button>
                )}
                <button type="submit" className="w-full btn-primary py-3.5 text-lg font-bold shadow-[0_10px_20px_rgba(234,88,12,0.2)] hover:shadow-lg active:scale-95 transition-all">
                  {editingId ? 'Save Changes' : 'Upload Part'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <h2 className="text-2xl font-black text-dark mb-6 border-b border-slate-100 pb-4">Full Master Inventory</h2>
              <div className="space-y-4">
                {products.map(p => (
                  <div key={p.id} className="flex flex-col sm:flex-row justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-300 transition-colors gap-4">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="w-16 h-16 bg-white rounded-xl overflow-hidden shrink-0 border border-slate-200">
                        <img src={p.imageUrl ? `http://localhost:5000${p.imageUrl}` : 'https://images.unsplash.com/photo-1595186835017-d77cb3725624?auto=format&fit=crop&q=80'} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-dark leading-tight">{p.name}</p>
                        <p className="text-sm font-medium text-primary uppercase">{p.category} &bull; <span className="text-slate-500">${p.price.toFixed(2)}</span></p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-widest shadow-sm ${p.stock > 5 ? 'bg-green-100 text-green-700 border border-green-200' : p.stock > 0 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                        {p.stock} LEFT
                      </span>
                      <div className="flex items-center">
                        <button onClick={() => handleEditInit(p)} className="p-2 text-slate-400 hover:text-primary transition-colors"><Edit size={20}/></button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={20}/></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
             <h2 className="text-2xl font-black text-dark mb-6 border-b border-slate-100 pb-4 flex items-center gap-2"><Package className="text-primary"/> Order Management Queue</h2>
             <div className="overflow-x-auto">
               <table className="w-full text-left">
                 <thead>
                   <tr className="text-slate-500 text-xs font-bold uppercase tracking-widest border-b border-slate-200">
                     <th className="pb-4 px-4">Order Details</th>
                     <th className="pb-4 px-4">Destination</th>
                     <th className="pb-4 px-4">Monetary Amount</th>
                     <th className="pb-4 px-4">Fulfillment Status</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                   {stats?.recentOrders?.map(order => (
                     <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                       <td className="py-5 px-4 font-bold text-dark">
                         {order.customerName}<br/>
                         <span className="text-xs text-slate-500 tracking-wider font-medium">#{order.id.slice(-8)}</span>
                       </td>
                       <td className="py-5 px-4 text-sm font-medium text-slate-600 max-w-[200px] truncate">{order.customerAddress}</td>
                       <td className="py-5 px-4 font-black text-primary">${order.totalAmount.toFixed(2)}</td>
                       <td className="py-5 px-4">
                         <select 
                           value={order.status} 
                           onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                           className="bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-widest rounded-full px-3 py-1.5 focus:ring-2 focus:ring-primary outline-none cursor-pointer hover:bg-slate-200 transition-colors"
                         >
                           <option value="PENDING">PENDING</option>
                           <option value="PAID">PAID</option>
                           <option value="SHIPPED">SHIPPED</option>
                           <option value="DELIVERED">DELIVERED</option>
                         </select>
                       </td>
                     </tr>
                   ))}
                   {(!stats?.recentOrders || stats.recentOrders.length === 0) && (
                     <tr><td colSpan="4" className="text-center py-12 text-slate-500 text-lg font-medium">No order history available.</td></tr>
                   )}
                 </tbody>
               </table>
             </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
