import React, { useState } from 'react';
import { Check, ShieldCheck, CreditCard, Sparkles, Loader2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const PLANS = [
  {
    id: 'free',
    name: 'Free Plan',
    price: '$0',
    description: 'Perfect for exploring prompt generation capabilities.',
    limit: '10 prompts total',
    features: [
      'Generate image & video prompts',
      'Choose from Realistic & Cinematic styles',
      'Basic Gemini 2.5 Flash response times',
      'Standard community support',
    ],
    cta: 'Current Plan',
    popular: false,
    gradient: 'from-slate-700 to-slate-800',
  },
  {
    id: 'pro',
    name: 'Pro Plan',
    price: '$19',
    period: '/month',
    description: 'Best for creators, designers, and regular AI developers.',
    limit: 'Unlimited prompt generations',
    features: [
      'Unlimited prompt generations',
      'Full access to all styles & moods',
      'Access to Midjourney, DALL-E, Sora presets',
      'High-priority generation speed',
      '24/7 Priority email support',
    ],
    cta: 'Upgrade to Pro',
    popular: true,
    gradient: 'from-rose-500 to-orange-500',
  },
  {
    id: 'enterprise',
    name: 'Enterprise Plan',
    price: '$49',
    period: '/month',
    description: 'For teams and heavy production pipelines.',
    limit: 'Unlimited generation + API access',
    features: [
      'Unlimited prompt generations',
      'Access to raw prompt engineering API key',
      'Tailored custom instructions builder',
      'Ultra-fast generation speeds',
      'Dedicated 1-on-1 account support',
    ],
    cta: 'Go Enterprise',
    popular: false,
    gradient: 'from-violet-600 to-indigo-600',
  },
];

const Pricing = () => {
  const { user, token, updateUserPlan } = useAuth();
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  // Payment Form States
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handlePlanSelection = (plan) => {
    if (!user) {
      toast.error('Please log in or register to select a plan.');
      navigate('/login');
      return;
    }
    if (plan.id === user.plan) {
      toast.success('You are already subscribed to this plan.');
      return;
    }
    if (plan.id === 'free') {
      toast.error('Cannot downgrade to the Free Plan directly.');
      return;
    }
    setSelectedPlan(plan);
    setShowModal(true);
  };

  // Formatting helpers for inputs
  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    const formatted = value.substring(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    let formatted = value.substring(0, 4);
    if (formatted.length > 2) {
      formatted = `${formatted.substring(0, 2)}/${formatted.substring(2)}`;
    }
    setExpiry(formatted);
  };

  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 4);
    setCvv(value);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!cardNumber.trim() || !expiry.trim() || !cvv.trim() || !name.trim()) {
      toast.error('Please fill in all card details.');
      return;
    }

    setIsPaying(true);

    try {
      // Simulate modern payment gateway delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const response = await axios.post('/api/auth/upgrade-plan', {
        plan: selectedPlan.id,
        cardDetails: {
          number: cardNumber.replace(/\s/g, ''),
          expiry: expiry,
          cvv: cvv,
          name: name,
        },
      });

      setPaymentSuccess(true);
      updateUserPlan(selectedPlan.id);
      
      // Wait for success animation before navigating
      setTimeout(() => {
        toast.success(response.data.message || 'Upgrade successful!');
        setShowModal(false);
        setPaymentSuccess(false);
        setIsPaying(false);
        resetForm();
        navigate('/');
      }, 2000);

    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Payment processing failed. Try again.');
      setIsPaying(false);
    }
  };

  const resetForm = () => {
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setName('');
  };

  return (
    <div className="space-y-12 py-6 animate-fade-in max-w-6xl mx-auto">
      {/* Hero Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-semibold font-sans">
          <ShieldCheck className="h-3.5 w-3.5 text-rose-400" />
          <span>Flexible Plans for Everyone</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold font-display text-white tracking-tight leading-tight">
          Choose the Perfect Plan for <br />
          <span className="bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400 bg-clip-text text-transparent">
            Your Creative Work
          </span>
        </h1>
        <p className="text-slate-400 text-xs md:text-sm max-w-md mx-auto">
          Get high-fidelity generative prompts without limits. Upgrade or downgrade whenever you like.
        </p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PLANS.map((plan) => {
          const isCurrent = user?.plan === plan.id || (!user?.plan && plan.id === 'free');
          return (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-6 md:p-8 bg-slate-900/40 backdrop-blur-md border flex flex-col justify-between transition-all duration-300 ${
                plan.popular
                  ? 'border-rose-500 shadow-xl shadow-rose-500/5 ring-1 ring-rose-500/30'
                  : 'border-white/5 shadow-lg'
              } hover:border-white/15`}
            >
              {plan.popular && (
                <div className="absolute -top-3 right-6 bg-gradient-to-r from-rose-500 to-orange-500 text-white text-[10px] font-extrabold tracking-widest uppercase px-3 py-1 rounded-full shadow-md shadow-rose-500/20">
                  Most Popular
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center space-x-2">
                    {plan.id !== 'free' && <Sparkles className="h-4.5 w-4.5 text-orange-400" />}
                    <span>{plan.name}</span>
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed">{plan.description}</p>
                </div>

                <div className="flex items-baseline space-x-1">
                  <span className="text-4xl md:text-5xl font-extrabold text-white">{plan.price}</span>
                  {plan.period && <span className="text-slate-400 text-sm">{plan.period}</span>}
                </div>

                <div className="text-xs font-semibold text-rose-300 bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20 inline-block">
                  {plan.limit}
                </div>

                <ul className="space-y-3 pt-2">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start space-x-2 text-xs md:text-sm text-slate-300 font-sans">
                      <Check className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <button
                  onClick={() => handlePlanSelection(plan)}
                  disabled={isCurrent}
                  className={`w-full py-3 px-6 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
                    isCurrent
                      ? 'bg-slate-950/80 border border-white/5 text-slate-500 cursor-default'
                      : plan.popular
                      ? 'bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-white shadow-lg shadow-rose-500/10'
                      : 'bg-slate-950 border border-white/10 hover:border-white/20 text-white hover:bg-slate-900/60'
                  }`}
                >
                  {isCurrent ? plan.cta : plan.cta}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Credit Card Modal */}
      {showModal && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
            onClick={() => !isPaying && setShowModal(false)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl z-10 overflow-hidden animate-scale-up">
            
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-rose-500" />
                <span className="font-bold text-sm text-white uppercase tracking-wider">
                  Secure Payment Gateway
                </span>
              </div>
              <button
                disabled={isPaying}
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Dynamic visual representation of credit card */}
            <div className={`w-full aspect-[1.6/1] rounded-2xl bg-gradient-to-br ${selectedPlan.gradient} p-5 text-white flex flex-col justify-between shadow-xl mb-6 relative overflow-hidden`}>
              <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px] pointer-events-none" />
              <div className="flex justify-between items-start z-10">
                <div>
                  <h4 className="font-bold tracking-wide text-sm">{selectedPlan.name} Upgrade</h4>
                  <p className="text-[10px] text-white/70">PromptAI Subscription</p>
                </div>
                <div className="font-extrabold text-lg">{selectedPlan.price}</div>
              </div>

              {/* Card Number display */}
              <div className="text-lg md:text-xl font-mono tracking-widest text-center my-3 z-10">
                {cardNumber || '•••• •••• •••• ••••'}
              </div>

              <div className="flex justify-between items-end z-10">
                <div>
                  <p className="text-[8px] uppercase tracking-wider text-white/60 mb-0.5">Card Holder</p>
                  <p className="font-mono text-xs uppercase tracking-wide truncate max-w-[180px]">
                    {name || 'YOUR FULL NAME'}
                  </p>
                </div>
                <div>
                  <p className="text-[8px] uppercase tracking-wider text-white/60 mb-0.5">Expiry</p>
                  <p className="font-mono text-xs">{expiry || 'MM/YY'}</p>
                </div>
              </div>
            </div>

            {paymentSuccess ? (
              /* Success Animation */
              <div className="py-8 flex flex-col items-center justify-center space-y-4 animate-fade-in text-center">
                <div className="h-16 w-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center text-green-400 text-3xl font-bold animate-bounce shadow-lg shadow-green-500/20">
                  ✓
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Payment Successful!</h3>
                  <p className="text-slate-400 text-xs mt-1">
                    Your plan has been upgraded to {selectedPlan.name}.
                  </p>
                </div>
              </div>
            ) : (
              /* Payment Form */
              <form onSubmit={handlePayment} className="space-y-4">
                <div className="space-y-1">
                  <label htmlFor="cardName" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Cardholder Name
                  </label>
                  <input
                    id="cardName"
                    type="text"
                    required
                    disabled={isPaying}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full bg-slate-950 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all placeholder:text-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="cardNumber" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Card Number
                  </label>
                  <input
                    id="cardNumber"
                    type="text"
                    required
                    disabled={isPaying}
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="4111 2222 3333 4444"
                    className="w-full bg-slate-950 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all placeholder:text-slate-700 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="cardExpiry" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Expiry Date
                    </label>
                    <input
                      id="cardExpiry"
                      type="text"
                      required
                      disabled={isPaying}
                      value={expiry}
                      onChange={handleExpiryChange}
                      placeholder="MM/YY"
                      className="w-full bg-slate-950 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all placeholder:text-slate-700 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="cardCvv" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      CVV
                    </label>
                    <input
                      id="cardCvv"
                      type="password"
                      required
                      disabled={isPaying}
                      value={cvv}
                      onChange={handleCvvChange}
                      placeholder="123"
                      className="w-full bg-slate-950 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all placeholder:text-slate-700 font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isPaying}
                  className="w-full bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 disabled:opacity-50 text-white font-bold text-xs py-3 px-6 rounded-xl flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg shadow-rose-500/20 hover:shadow-rose-500/30 mt-6 cursor-pointer"
                >
                  {isPaying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>Pay {selectedPlan.price} & Upgrade</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Pricing;
