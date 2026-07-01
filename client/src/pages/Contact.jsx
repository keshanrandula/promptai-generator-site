import React, { useState } from 'react';
import { Mail, MessageSquare, Send, Globe, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) {
      toast.error('Please enter all fields');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      toast.success('Your message has been sent successfully!');
      setName('');
      setEmail('');
      setMessage('');
      setIsSubmitting(false);
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-6 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold font-display text-white tracking-tight leading-tight">
          Contact <span className="bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400 bg-clip-text text-transparent">Us</span>
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-lg mx-auto font-medium">
          Have questions, suggestions, or custom business inquiries? Get in touch with our support team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Contact Info */}
        <div className="bg-slate-900/20 border border-white/5 p-6 md:p-8 rounded-2xl space-y-6">
          <h2 className="text-xl font-bold text-white mb-2">Get in Touch</h2>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-slate-350">
              <Mail className="h-5 w-5 text-rose-400" />
              <span className="text-sm">support@promptai.dev</span>
            </div>
            
            <div className="flex items-center space-x-3 text-slate-350">
              <Globe className="h-5 w-5 text-rose-400" />
              <span className="text-sm">www.promptai.dev</span>
            </div>

            <div className="flex items-center space-x-3 text-slate-350">
              <MessageSquare className="h-5 w-5 text-rose-400" />
              <span className="text-sm">Live chat available for premium users</span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5">
            <p className="text-xs text-slate-500 leading-relaxed">
              Our response timeframe is typically within 24 hours. Feel free to reach out with any issues regarding API configuration or account setups.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <form onSubmit={handleSubmit} className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
              Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-slate-950/60 border border-white/5 focus:border-violet-500/60 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-violet-500/30 transition-all placeholder:text-slate-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-slate-950/60 border border-white/5 focus:border-violet-500/60 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-violet-500/30 transition-all placeholder:text-slate-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
              Message
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what we can help you with..."
              className="w-full bg-slate-950/60 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 resize-none transition-all placeholder:text-slate-600"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full relative group overflow-hidden bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 disabled:opacity-50 text-white font-bold text-sm py-3.5 px-6 rounded-xl flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg shadow-rose-500/20 hover:shadow-rose-500/30"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send className="h-4.5 w-4.5" />
                <span>Send Message</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
