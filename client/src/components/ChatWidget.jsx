import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, X, Send, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ChatWidget = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'model',
      content: "Hello! I'm your PromptAI Assistant. Ask me anything about creating prompts for Midjourney, Stable Diffusion, Sora, or Runway!",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Automatically scroll chat to bottom when messages list updates
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // If user is not authenticated, do not show the chatbot widget
  if (!user) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Send message history (excluding system prompt helper)
      const chatHistory = [...messages, userMessage].map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await axios.post('/api/chat', { messages: chatHistory });
      
      setMessages((prev) => [
        ...prev,
        { role: 'model', content: response.data.reply },
      ]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content: 'Sorry, I encountered an error. Please try again in a moment.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="w-80 md:w-96 h-[450px] bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col mb-4 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-rose-500 to-orange-500 p-4 flex items-center justify-between text-white shadow-md">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-rose-200 fill-rose-200/10" />
              <div>
                <h3 className="text-sm font-bold tracking-wide">PromptAI Assistant</h3>
                <span className="text-[10px] text-rose-200 font-semibold flex items-center space-x-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Online & ready</span>
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm font-medium ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-tr-none'
                      : 'bg-slate-950/65 border border-white/5 text-slate-100 rounded-tl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-950/65 border border-white/5 rounded-2xl rounded-tl-none px-4 py-3 flex items-center space-x-1.5">
                  <Loader2 className="h-3.5 w-3.5 text-rose-400 animate-spin" />
                  <span className="text-[10px] text-slate-400 font-semibold">Typing...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-slate-950/80 border-t border-white/5 flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for prompt tips..."
              className="flex-1 bg-slate-900 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all placeholder:text-slate-600"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white p-2.5 rounded-xl transition-all shadow-md shadow-rose-600/10 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-white p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 border border-rose-500/30 group cursor-pointer"
      >
        {isOpen ? (
          <X className="h-6 w-6 animate-scale-up" />
        ) : (
          <MessageSquare className="h-6 w-6 group-hover:rotate-6 transition-transform" />
        )}
      </button>
    </div>
  );
};

export default ChatWidget;
