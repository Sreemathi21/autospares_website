import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { Package, MapPin, Search, Calendar, CircleUserRound, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const UserProfile = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/myorders');
        setOrders(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'PAID': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'SHIPPED': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'DELIVERED': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16">
      <div className="container mx-auto px-4 max-w-5xl">
        
        {/* Profile Header */}
        <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-200 flex items-center gap-6 mb-12">
          <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex justify-center items-center">
             <CircleUserRound size={48} />
          </div>
          <div>
            <h1 className="text-4xl font-black text-dark tracking-tight">{user?.name}</h1>
            <p className="text-xl text-slate-500 font-medium mt-1">{user?.email}</p>
            <span className="inline-block mt-3 bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase border border-slate-200">Customer Account</span>
          </div>
        </div>

        <h2 className="text-3xl font-black text-dark mb-8 flex items-center gap-3">
          <Package className="text-primary"/> Order Tracking History
        </h2>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-slate-200">
             <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
             <h3 className="text-2xl font-bold text-dark mb-2">No orders found</h3>
             <p className="text-slate-500 mb-8 font-medium">You haven't placed any orders yet. Let's find you some premium auto parts!</p>
             <Link to="/home" className="btn-primary py-3 px-8 text-lg font-bold shadow-lg">Browse Store</Link>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 overflow-hidden relative">
                <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-slate-100 pb-6 mb-6 gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-500 mb-1 flex items-center gap-2"><Clock size={16}/> Order ID: <span className="text-dark">...{order.id.slice(-8)}</span></h3>
                    <p className="text-slate-500 flex items-center gap-2 font-medium">
                      <Calendar size={16}/> {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-3xl font-black text-dark mb-2">${order.totalAmount.toFixed(2)}</p>
                    <span className={`px-4 py-1.5 rounded-full text-sm font-black tracking-wider uppercase border shadow-sm ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="font-bold text-dark mb-4 text-lg">Items Purchased</h4>
                  <div className="space-y-4">
                    {order.orderItems.map(item => (
                      <div key={item.id} className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <div className="w-16 h-16 bg-white rounded-xl overflow-hidden shrink-0 border border-slate-200">
                          <img src={item.product?.imageUrl ? `http://localhost:5000${item.product.imageUrl}` : 'https://images.unsplash.com/photo-1595186835017-d77cb3725624?auto=format&fit=crop&q=80'} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-grow">
                          <p className="font-bold text-dark">{item.product?.name || 'Unknown Product'}</p>
                          <p className="text-sm font-bold text-primary">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-black text-dark text-lg">${item.price.toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex items-start gap-3">
                  <MapPin className="text-slate-400 mt-1 shrink-0" />
                  <div>
                    <p className="font-bold text-dark mb-1">Shipping Destination</p>
                    <p className="text-slate-600 font-medium text-sm whitespace-pre-wrap">{order.customerAddress}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
