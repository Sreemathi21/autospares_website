import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogIn, LogOut, Settings, LayoutDashboard } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { cart } = useContext(CartContext);
  const { user, logout } = useContext(AuthContext);

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isAuthPage = location.pathname === '/' || location.pathname === '/register' || location.pathname === '/login';
  const isAdminPage = location.pathname.startsWith('/admin');
  const hideNavOptions = isAuthPage || isAdminPage;

  return (
    <nav className="bg-dark text-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/home" className="text-2xl font-bold flex items-center gap-2 text-primary hover:text-white transition-colors duration-300">
          <Settings className="w-8 h-8 animate-[spin_10s_linear_infinite]" />
          <span>AutoGear</span>
        </Link>

        <div className="flex items-center gap-6">
          {!hideNavOptions && (
            <>
              <Link to="/home" className="hover:text-primary transition-colors font-medium">Home</Link>
              <Link to="/cart" className="relative hover:text-primary transition-colors flex items-center p-2">
                <ShoppingCart className="w-6 h-6" />
                {cartItemsCount > 0 && (
                  <span className="absolute top-0 right-0 bg-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            </>
          )}
          
          {user ? (
            <div className="flex items-center gap-4 border-l border-slate-700 pl-4">
              {user.role === 'ADMIN' ? (
                <Link to="/admin" className="flex items-center gap-1 hover:text-primary transition-colors font-medium">
                  <LayoutDashboard className="w-5 h-5" />
                  <span className="hidden sm:inline">Admin Dashboard</span>
                </Link>
              ) : (
                <Link to="/profile" className="flex items-center gap-1 hover:text-primary transition-colors font-medium">
                  <span className="hidden sm:inline">Hi, {user.name}</span>
                </Link>
              )}
              <button 
                onClick={handleLogout}
                className="flex items-center gap-1 hover:text-red-400 transition-colors font-medium"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link to="/" className="flex items-center gap-1 bg-primary px-4 py-2 text-white rounded-full font-medium transition-all hover:bg-orange-700 hover:shadow-[0_0_15px_rgba(234,88,12,0.5)] active:scale-95 ml-2">
              <LogIn className="w-4 h-4" />
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
