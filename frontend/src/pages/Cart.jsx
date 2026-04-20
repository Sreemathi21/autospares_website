import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useContext(CartContext);
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="w-40 h-40 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner relative">
          <div className="absolute inset-0 bg-primary/5 rounded-full blur-xl"></div>
          <ShoppingBag className="w-20 h-20 text-slate-300 relative z-10" />
        </div>
        <h2 className="text-5xl font-black text-dark mb-6 tracking-tight">Your cart is empty</h2>
        <p className="text-slate-500 text-xl mb-12 max-w-md mx-auto font-medium">Looks like you haven't added any premium parts to your cart yet.</p>
        <Link to="/" className="btn-primary py-4 px-12 text-xl font-bold shadow-xl shadow-primary/30 inline-flex items-center gap-3 active:scale-95">
          Start Shopping <ArrowRight size={24} />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-16">
      <div className="container mx-auto px-4 max-w-7xl">
        <h1 className="text-5xl font-black text-dark mb-12 tracking-tight">Shopping Cart</h1>
        
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="w-full lg:w-2/3 space-y-6">
            {cart.map((item) => (
              <div key={item.product.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center gap-8 hover:shadow-lg transition-shadow duration-300">
                <div className="w-40 h-40 bg-slate-100 rounded-[1.5rem] overflow-hidden shrink-0 shadow-inner">
                  <img 
                    src={item.product.imageUrl ? `http://localhost:5000${item.product.imageUrl}` : 'https://images.unsplash.com/photo-1595186835017-d77cb3725624?auto=format&fit=crop&q=80'} 
                    alt={item.product.name} 
                    className="w-full h-full object-cover" 
                  />
                </div>
                
                <div className="flex-grow flex flex-col justify-center text-center sm:text-left">
                  <span className="text-xs font-black text-primary uppercase tracking-widest mb-2 bg-primary/10 w-fit px-3 py-1 rounded-full">{item.product.category}</span>
                  <Link to={`/product/${item.product.id}`} className="text-2xl font-bold text-dark hover:text-primary transition-colors line-clamp-1 mb-2">
                    {item.product.name}
                  </Link>
                  <p className="text-3xl font-black text-slate-800">${item.product.price.toFixed(2)}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex bg-slate-50 rounded-full border border-slate-200 p-1 shadow-inner">
                    <button 
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-12 h-12 flex flex-col items-center justify-center text-xl font-bold hover:bg-white rounded-full transition-colors bg-white shadow-sm"
                    >-</button>
                    <span className="w-12 flex items-center justify-center font-black text-xl text-dark">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.product.id, Math.min(item.product.stock, item.quantity + 1))}
                      className="w-12 h-12 flex items-center justify-center text-xl font-bold hover:bg-white rounded-full transition-colors bg-white shadow-sm"
                    >+</button>
                  </div>
                  
                  <button 
                    onClick={() => removeFromCart(item.product.id)}
                    className="w-14 h-14 bg-red-50 text-red-500 flex items-center justify-center rounded-full hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100"
                    title="Remove item"
                  >
                    <Trash2 size={24} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="w-full lg:w-1/3">
            <div className="bg-white rounded-[2rem] p-10 shadow-2xl border border-slate-200 sticky top-32">
              <h3 className="text-3xl font-black text-dark mb-8 border-b border-slate-100 pb-6">Order Summary</h3>
              
              <div className="space-y-6 mb-10 text-lg font-medium">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-dark">${getCartTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="text-green-600 font-bold bg-green-50 px-3 py-1 rounded-full text-sm">Free Delivery</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax (Included)</span>
                  <span className="font-bold text-dark">${(0).toFixed(2)}</span>
                </div>
                <div className="border-t-2 border-slate-100 pt-6 mt-6 flex justify-between items-end">
                  <span className="font-bold text-slate-800 text-xl">Total</span>
                  <span className="text-5xl font-black text-primary tracking-tighter">${getCartTotal().toFixed(2)}</span>
                </div>
              </div>
              
              <button 
                onClick={() => navigate('/checkout')}
                className="w-full btn-primary py-5 text-xl font-bold shadow-[0_10px_30px_rgba(234,88,12,0.3)] hover:shadow-[0_15px_40px_rgba(234,88,12,0.5)] active:scale-[0.98] transition-all flex justify-center items-center gap-2"
              >
                Proceed to Checkout <ArrowRight size={24} className="animate-pulse" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
