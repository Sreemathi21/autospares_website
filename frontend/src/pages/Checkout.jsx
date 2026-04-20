import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { CartContext } from '../context/CartContext';
import api from '../services/api';
import { CheckCircle, ShieldCheck, CreditCard } from 'lucide-react';

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_dummy_key';
const isDummyKey = publishableKey === 'pk_test_dummy_key';
const stripePromise = isDummyKey ? null : loadStripe(publishableKey);

const CheckoutForm = ({ clientSecret, onPaymentSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout`,
      },
      redirect: 'if_required' 
    });

    if (error) {
      setError(error.message);
      setProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onPaymentSuccess(paymentIntent.id);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
        <PaymentElement />
      </div>
      {error && <div className="text-red-500 text-sm font-bold bg-red-50 p-3 rounded-lg border border-red-100">{error}</div>}
      <button 
        disabled={processing || !stripe || !elements} 
        className="w-full btn-primary py-4 text-xl shadow-[0_10px_30px_rgba(234,88,12,0.3)] hover:shadow-[0_10px_40px_rgba(234,88,12,0.5)] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3 active:scale-[0.98] transition-all"
      >
        {processing ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div> : (
          <><ShieldCheck size={24} /> Pay Securely</>
        )}
      </button>
    </form>
  );
};

// Simulated Payment for Development without actual Stripe Keys
const SimulatedPayment = ({ onPaymentSuccess }) => {
  const [processing, setProcessing] = useState(false);

  const handleSimulate = (e) => {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      onPaymentSuccess('sim_pay_' + Date.now());
    }, 1500);
  };

  return (
    <form onSubmit={handleSimulate} className="space-y-6 text-center">
      <div className="bg-slate-50 p-8 rounded-2xl border border-dashed border-slate-300">
        <CreditCard className="w-16 h-16 text-slate-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-dark mb-2">Simulated Checkout Environment</h3>
        <p className="text-slate-500">Since no real Stripe keys were provided in the configuration, you are in a testing simulation. Click below to bypass payment.</p>
      </div>
      <button 
        disabled={processing}
        className="w-full btn-primary py-4 text-xl flex justify-center items-center gap-3 shadow-lg hover:shadow-xl active:scale-95 transition-all"
      >
        {processing ? <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div> : (
          <><ShieldCheck size={24} /> Complete Simulated Demo Order</>
        )}
      </button>
    </form>
  );
};

const Checkout = () => {
  const { cart, getCartTotal, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [clientSecret, setClientSecret] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });
  const [step, setStep] = useState(1);
  const [orderComplete, setOrderComplete] = useState(false);

  useEffect(() => {
    if (cart.length === 0 && !orderComplete) {
      navigate('/cart');
    }
  }, [cart, navigate, orderComplete]);

  const handleDetailsSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/checkout/create-payment-intent', {
        items: cart.map(i => ({ id: i.product.id, quantity: i.quantity })),
        totalAmount: getCartTotal()
      });
      setClientSecret(res.data.clientSecret);
      setStep(2);
    } catch (err) {
      console.error(err);
      alert('Error initializing payment. Check backend connection.');
    }
  };

  const handlePaymentSuccess = async (paymentIntentId) => {
    try {
      const orderItems = cart.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      }));

      await api.post('/orders', {
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        customerAddress: formData.address,
        orderItems,
        totalAmount: getCartTotal(),
        stripePaymentId: paymentIntentId,
      });

      clearCart();
      setOrderComplete(true);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Order creation failed after payment');
    }
  };

  if (orderComplete) {
    return (
      <div className="container mx-auto px-4 py-32 text-center bg-slate-50 min-h-screen">
        <div className="w-40 h-40 bg-green-100 rounded-full flex justify-center items-center mx-auto mb-8 animate-[bounce_2s_infinite]">
          <CheckCircle className="w-20 h-20 text-green-500" />
        </div>
        <h2 className="text-5xl font-black text-dark mb-6 tracking-tight">Payment Successful!</h2>
        <p className="text-xl text-slate-500 mb-10 font-medium">Your order has been placed securely and is being processed.</p>
        <button onClick={() => navigate('/')} className="btn-primary py-4 px-12 text-xl font-bold shadow-[0_10px_30px_rgba(234,88,12,0.3)] hover:scale-105 transition-transform duration-300">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-5xl font-black text-dark mb-12 text-center tracking-tight">Secure Checkout</h1>
        
        <div className="bg-white rounded-[2rem] p-10 shadow-2xl border border-slate-200">
          <div className="flex mb-10 border-b border-slate-100 pb-6 justify-center gap-12 text-xl font-bold">
            <div className={`${step === 1 ? 'text-primary' : 'text-green-500'} flex items-center gap-3 transition-colors`}>
              <span className="w-10 h-10 rounded-full bg-current text-white flex justify-center items-center text-lg shadow-sm">1</span> 
              Shipping Details
            </div>
            <div className={`${step === 2 ? 'text-primary' : 'text-slate-300'} flex items-center gap-3 transition-colors`}>
              <span className="w-10 h-10 rounded-full bg-current text-white flex justify-center items-center text-lg shadow-sm">2</span> 
              Secure Payment
            </div>
          </div>

          {step === 1 ? (
            <form onSubmit={handleDetailsSubmit} className="space-y-6 max-w-xl mx-auto">
              <h2 className="text-2xl font-black text-dark mb-8">Shipping Information</h2>
              <div className="space-y-5">
                <input type="text" required placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none text-lg font-medium transition-all" />
                <input type="email" required placeholder="Email Address" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none text-lg font-medium transition-all" />
                <input type="tel" required placeholder="Phone Number" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none text-lg font-medium transition-all" />
                <textarea required placeholder="Full Shipping Address" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none text-lg font-medium h-32 transition-all resize-none" />
              </div>
              <button type="submit" className="w-full btn-primary py-5 text-xl font-bold shadow-[0_10px_30px_rgba(234,88,12,0.3)] mt-10 hover:shadow-lg active:scale-95 transition-all">Proceed to Payment</button>
            </form>
          ) : (
            <div className="max-w-xl mx-auto">
              <h2 className="text-2xl font-black text-dark mb-8 text-center flex items-center justify-center gap-2"><ShieldCheck className="text-primary"/> Store Checkout</h2>
              
              {clientSecret && !isDummyKey ? (
                <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
                  <CheckoutForm clientSecret={clientSecret} onPaymentSuccess={handlePaymentSuccess} />
                </Elements>
              ) : clientSecret === 'simulated_payment_intent_for_testing' ? (
                <SimulatedPayment onPaymentSuccess={handlePaymentSuccess} />
              ) : (
                <div className="text-center py-10">Initializing secure interface...</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
