import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Search, ShoppingCart } from 'lucide-react';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/products', { params: { search, category } });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, search]); // Re-fetch optimally when typing or switching.

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const categories = ['', 'Engine', 'Brakes', 'Suspension', 'Accessories', 'Exterior'];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <div className="bg-dark text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 mix-blend-overlay">
          <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80" alt="Cars" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-dark to-transparent opacity-80"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight">Premium Auto Parts</h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-10 max-w-2xl mx-auto font-light">Find the exact fit for your vehicle with our high-quality gear and accessories.</p>
          <form onSubmit={handleSearch} className="flex justify-center max-w-xl mx-auto relative text-dark">
            <input 
              type="text" 
              placeholder="Search parts by name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full py-4 pl-6 pr-16 rounded-full text-lg shadow-[0_10px_40px_rgba(0,0,0,0.5)] focus:outline-none focus:ring-4 focus:ring-primary/50 transition-shadow"
            />
            <button type="submit" className="absolute right-2 top-2 bottom-2 bg-primary text-white p-2 text-center rounded-full w-12 flex justify-center items-center hover:bg-orange-600 transition shadow-lg active:scale-95">
              <Search />
            </button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="flex gap-4 mb-10 overflow-x-auto pb-4 scrollbar-hide">
          {categories.map(c => (
            <button 
              key={c}
              onClick={() => setCategory(c)}
              className={`px-8 py-3 rounded-full whitespace-nowrap font-semibold transition-all ${
                category === c ? 'bg-primary text-white shadow-lg scale-105' : 'bg-white text-slate-600 shadow border border-slate-100 hover:bg-slate-50 hover:text-dark'
              }`}
            >
              {c || 'All Categories'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-32">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map(product => (
              <Link to={`/product/${product.id}`} key={product.id} className="group glass-panel rounded-3xl overflow-hidden hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 border border-slate-200">
                <div className="h-56 relative overflow-hidden bg-slate-200">
                  <div className="absolute inset-0 bg-gradient-to-t from-dark/60 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <img 
                    src={product.imageUrl ? `http://localhost:5000${product.imageUrl}` : 'https://images.unsplash.com/photo-1595186835017-d77cb3725624?auto=format&fit=crop&q=80'} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" 
                  />
                  <div className="absolute top-4 right-4 z-20">
                    <span className="bg-white/90 backdrop-blur text-dark text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                      {product.category}
                    </span>
                  </div>
                </div>
                <div className="p-6 bg-white relative">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex justify-center items-center absolute -top-5 right-6 shadow-sm border border-white">
                    <ShoppingCart className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-dark mb-3 line-clamp-1 group-hover:text-primary transition-colors">{product.name}</h3>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-2xl font-black text-dark">${product.price.toFixed(2)}</span>
                    <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${product.stock > 5 ? 'bg-green-100 text-green-700' : product.stock > 0 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                      {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
            {products.length === 0 && (
              <div className="col-span-full py-20 text-center flex flex-col items-center">
                <Search className="w-16 h-16 text-slate-300 mb-4" />
                <h3 className="text-2xl font-bold text-slate-700 mb-2">No Parts Found</h3>
                <p className="text-slate-500">We couldn't prioritize finding an auto part matching your criteria.</p>
                <button onClick={() => {setSearch(''); setCategory('');}} className="mt-6 text-primary font-bold hover:underline">
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
