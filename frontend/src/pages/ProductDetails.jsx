import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CartContext } from '../context/CartContext';
import { ArrowLeft, ShoppingCart, CheckCircle, AlertCircle } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useContext(CartContext);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if(product) {
      addToCart(product, quantity);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-32">
      <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!product) return <div className="text-center py-20 text-2xl font-bold text-dark">Product not found.</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors mb-8 font-bold">
        <ArrowLeft size={20} /> Back to Parts
      </button>

      <div className="bg-white rounded-[2rem] p-8 shadow-2xl border border-slate-100 flex flex-col md:flex-row gap-12">
        <div className="w-full md:w-1/2">
          <div className="rounded-[1.5rem] overflow-hidden bg-slate-100 aspect-square group shadow-inner relative">
            <img 
              src={product.imageUrl ? `http://localhost:5000${product.imageUrl}` : 'https://images.unsplash.com/photo-1595186835017-d77cb3725624?auto=format&fit=crop&q=80'} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
          </div>
        </div>
        
        <div className="w-full md:w-1/2 flex flex-col justify-center">
          <div className="mb-4">
            <span className="bg-gradient-to-r from-primary to-orange-400 text-white px-5 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-md">
              {product.category}
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-dark my-4 leading-tight tracking-tight">{product.name}</h1>
          <p className="text-slate-600 text-lg leading-relaxed mb-8 font-medium">{product.description}</p>
          
          <div className="flex items-end gap-6 mb-10 pb-8 border-b border-slate-200">
            <span className="text-6xl font-black text-dark tracking-tighter">${product.price.toFixed(2)}</span>
            <span className={`px-4 py-1.5 pb-2 rounded-full font-bold shadow-sm ${product.stock > 5 ? 'text-green-700 bg-green-100' : product.stock > 0 ? 'text-orange-700 bg-orange-100' : 'text-red-700 bg-red-100 border border-red-200'}`}>
              {product.stock > 0 ? `${product.stock} units available` : <span className="flex items-center gap-1"><AlertCircle size={16}/> Out of Stock</span>}
            </span>
          </div>

          <div className="flex items-center gap-6 mb-8">
            <div className="flex bg-slate-50 rounded-full border-2 border-slate-200 p-1 shadow-inner">
              <button 
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="w-14 h-14 flex items-center justify-center text-2xl font-bold bg-white text-slate-700 hover:text-primary rounded-full transition-all shadow-sm"
              >-</button>
              <input 
                type="number" 
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-16 text-center bg-transparent font-black text-2xl text-dark outline-none"
                min="1"
                max={product.stock}
              />
              <button 
                onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                className="w-14 h-14 flex items-center justify-center text-2xl font-bold bg-white text-slate-700 hover:text-primary rounded-full transition-all shadow-sm"
              >+</button>
            </div>
            
            <button 
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex-1 btn-primary py-5 text-xl font-bold shadow-[0_10px_30px_rgba(234,88,12,0.4)] hover:shadow-[0_15px_40px_rgba(234,88,12,0.6)] flex justify-center items-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed group active:scale-[0.98] transition-all"
            >
              <ShoppingCart className="w-7 h-7 group-hover:scale-110 transition-transform" />
              Add to Cart
            </button>
          </div>

          {showSuccess && (
            <div className="bg-green-50/80 backdrop-blur border border-green-200 text-green-700 px-6 py-4 rounded-2xl flex items-center gap-3 animate-[fade-in-up_0.3s_ease-out] font-bold shadow-lg">
              <CheckCircle className="w-6 h-6 text-green-500" />
              Successfully added {quantity} unit(s) to your cart!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
