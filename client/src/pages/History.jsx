import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Copy, Check, Folder, AlertCircle, Calendar, ArrowRight, ChevronDown, ChevronUp, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const History = () => {
  const [history, setHistory] = useState([]);
  const [filterTab, setFilterTab] = useState('all'); // all, favorites
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIds, setExpandedIds] = useState({});

  const fetchHistory = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/prompts/history');
      setHistory(response.data);
    } catch (err) {
      console.error(err);
      setError('Could not fetch prompt history. Make sure server is running.');
      toast.error('Failed to load prompt history.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      const response = await axios.patch(`/api/prompts/${id}/favorite`);
      setHistory((prev) => prev.map((item) => (item._id === id ? response.data : item)));
      if (response.data.isFavorite) {
        toast.success('Added to favorites!');
      } else {
        toast.success('Removed from favorites.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update favorite status.');
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Prompt copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy prompt.');
    }
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-8 py-6 animate-fade-in">
        <div className="space-y-3">
          <div className="h-8 w-48 rounded-lg animate-shimmer" />
          <div className="h-4 w-96 rounded-lg animate-shimmer" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <div className="h-5 w-20 rounded-md animate-shimmer" />
                <div className="h-3.5 w-24 rounded-md animate-shimmer" />
              </div>
              <div className="space-y-2">
                <div className="h-3 w-16 rounded-md animate-shimmer" />
                <div className="h-4 w-full rounded-md animate-shimmer" />
              </div>
              <div className="space-y-2 pt-2 border-t border-white/5">
                <div className="h-3 w-24 rounded-md animate-shimmer" />
                <div className="h-16 w-full rounded-xl animate-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const displayedHistory = filterTab === 'favorites'
    ? history.filter((item) => item.isFavorite)
    : history;

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-6 animate-fade-in">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold font-display text-white tracking-tight">
          Prompt History
        </h1>
        <p className="text-slate-400 text-sm max-w-lg font-medium">
          A history of all the image and video prompts you've generated.
        </p>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-500/20 text-red-200 px-4 py-3 rounded-xl text-sm flex items-center justify-center space-x-2">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs for All vs Favorites */}
      {history.length > 0 && (
        <div className="flex bg-slate-900/40 p-1 rounded-xl border border-white/5 w-fit">
          <button
            onClick={() => setFilterTab('all')}
            className={`px-4 py-2 rounded-lg font-bold text-xs transition-all duration-300 cursor-pointer ${
              filterTab === 'all'
                ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Prompts ({history.length})
          </button>
          <button
            onClick={() => setFilterTab('favorites')}
            className={`px-4 py-2 rounded-lg font-bold text-xs transition-all duration-300 cursor-pointer ${
              filterTab === 'favorites'
                ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Favorites ({history.filter((item) => item.isFavorite).length})
          </button>
        </div>
      )}

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-slate-900/25 border border-white/5 rounded-2xl p-8">
          <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 border border-white/5">
            <Folder className="h-8 w-8 text-rose-400 stroke-[1.5]" />
            <div className="absolute inset-0 bg-rose-500/10 blur-xl rounded-full" />
          </div>
          <div className="space-y-2 max-w-sm">
            <h3 className="text-lg font-bold text-white">No history yet</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              You haven't generated any prompts. Go to the generator page to start creating.
            </p>
          </div>
          <Link
            to="/"
            className="flex items-center space-x-2 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-white font-bold text-sm py-3 px-8 rounded-xl shadow-lg shadow-rose-500/15 hover:shadow-rose-500/25 transition-all duration-300"
          >
            <span>Start Generating</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : displayedHistory.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-slate-900/25 border border-white/5 rounded-2xl p-8 animate-fade-in">
          <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-slate-900 border border-white/5">
            <Heart className="h-6 w-6 text-slate-600 stroke-[1.5]" />
          </div>
          <div className="space-y-1 max-w-sm">
            <h3 className="text-base font-bold text-white">No favorites yet</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Click the favorite heart icon on any prompt to bookmark it here for quick access.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedHistory.map((item) => {
            const isExpanded = !!expandedIds[item._id];
            const needsTruncation = item.generatedPrompt && item.generatedPrompt.length > 150;
            const displayPrompt = isExpanded 
              ? item.generatedPrompt 
              : (needsTruncation ? `${item.generatedPrompt.substring(0, 150)}...` : item.generatedPrompt);

            return (
              <div
                key={item._id}
                className="bg-slate-900/40 backdrop-blur-md border border-white/5 hover:border-white/10 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-4 group animate-fade-in"
              >
                <div className="space-y-3">
                  {/* Badge & Meta */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase ${
                        item.type === 'image'
                          ? 'bg-rose-600/20 text-rose-300 border border-rose-500/30'
                          : 'bg-orange-600/20 text-orange-300 border border-orange-500/30'
                      }`}
                    >
                      {item.type === 'image' ? '🖼️ Image' : '🎬 Video'}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold flex items-center space-x-1">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(item.createdAt)}</span>
                    </span>
                  </div>

                  {/* User Input */}
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mb-1">
                      User Request
                    </h4>
                    <p className="text-slate-300 text-xs font-semibold line-clamp-2">
                      {item.userInput}
                    </p>
                  </div>

                  {/* Generated Prompt */}
                  <div className="pt-2 border-t border-white/5">
                    <h4 className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mb-1">
                      Generated Prompt
                    </h4>
                    <div className="bg-slate-950/50 rounded-xl p-3 border border-white/5">
                      <p className="text-slate-100 text-xs leading-relaxed italic font-medium">
                        "{displayPrompt}"
                      </p>
                      {needsTruncation && (
                        <button
                          onClick={() => toggleExpand(item._id)}
                          className="mt-2 text-rose-400 hover:text-rose-300 text-[10px] font-bold flex items-center space-x-0.5 transition-colors focus:outline-none"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3.5 w-3.5" />
                              <span>Show Less</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3.5 w-3.5" />
                              <span>Read Full Prompt</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-white/5 flex justify-between items-center">
                  <button
                    onClick={() => handleToggleFavorite(item._id)}
                    className={`flex items-center space-x-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      item.isFavorite 
                        ? 'text-rose-500 hover:text-rose-400' 
                        : 'text-slate-400 hover:text-rose-500'
                    }`}
                    title={item.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                  >
                    <Heart className={`h-3.5 w-3.5 ${item.isFavorite ? 'fill-rose-500' : ''}`} />
                    <span>{item.isFavorite ? 'Favorited' : 'Favorite'}</span>
                  </button>
                  <button
                    onClick={() => handleCopy(item.generatedPrompt)}
                    className="flex items-center space-x-1.5 text-xs text-rose-400 hover:text-rose-300 font-bold transition-colors cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Prompt</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default History;
