import React, { useState } from 'react';
import { Copy, Sparkles, Image, Video, Undo2, Send, Loader2, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import PromptForm from '../components/PromptForm';

const Home = () => {
  const [result, setResult] = useState(null);
  const [historyVersions, setHistoryVersions] = useState([]);
  const [refineInput, setRefineInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  const handleResult = (data) => {
    setResult(data);
    setHistoryVersions([data.generatedPrompt]);
    toast.success('Prompt generated successfully!');
  };

  const handleToggleFavorite = async () => {
    if (!result) return;
    try {
      const response = await axios.patch(`/api/prompts/${result._id}/favorite`);
      setResult(response.data);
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

  const handleCopy = async () => {
    const currentPrompt = historyVersions[historyVersions.length - 1] || result?.generatedPrompt;
    if (!currentPrompt) return;
    try {
      await navigator.clipboard.writeText(currentPrompt);
      toast.success('Prompt copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy prompt.');
    }
  };

  const handleRefine = async (e) => {
    e.preventDefault();
    if (!refineInput.trim() || !result) return;
    setIsRefining(true);
    try {
      const response = await axios.post('/api/prompts/refine', {
        promptId: result._id,
        refinementInput: refineInput
      });
      setResult(response.data);
      setHistoryVersions((prev) => [...prev, response.data.generatedPrompt]);
      setRefineInput('');
      toast.success('Prompt refined successfully!');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Refinement failed.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleUndo = () => {
    if (historyVersions.length <= 1) return;
    const newVersions = historyVersions.slice(0, -1);
    setHistoryVersions(newVersions);
    setResult((prev) => ({
      ...prev,
      generatedPrompt: newVersions[newVersions.length - 1]
    }));
    toast.success('Reverted to previous version');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-6 animate-fade-in">
      {/* Gradient Hero Section */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5 text-rose-400" />
          <span>Powered by Gemini 2.5 Flash</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold font-display text-white tracking-tight leading-tight">
          Supercharge Your <br />
          <span className="bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400 bg-clip-text text-transparent">
            AI Generation Prompts
          </span>
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-lg mx-auto font-medium">
          Create optimized, descriptive, and highly engaging prompts for Midjourney, Stable Diffusion, Sora, Runway, and more.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Prompt Input Form */}
        <PromptForm onResult={handleResult} />

        {/* Output Panel */}
        {result && (
          <div className="bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 md:p-8 shadow-xl space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span
                  className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold tracking-wider uppercase ${
                    result.type === 'image'
                      ? 'bg-rose-600/20 text-rose-300 border border-rose-500/30'
                      : 'bg-orange-600/20 text-orange-300 border border-orange-500/30'
                  }`}
                >
                  {result.type === 'image' ? '🖼️ Image' : '🎬 Video'}
                </span>
                <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">
                  Optimized Result
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleToggleFavorite}
                  className={`flex items-center space-x-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    result.isFavorite 
                      ? 'text-rose-500 hover:text-rose-400' 
                      : 'text-slate-400 hover:text-rose-450 hover:text-rose-400'
                  }`}
                  title={result.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                >
                  <Heart className={`h-4 w-4 ${result.isFavorite ? 'fill-rose-500' : ''}`} />
                  <span>{result.isFavorite ? 'Favorited' : 'Favorite'}</span>
                </button>
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-1.5 text-xs text-rose-400 hover:text-rose-300 font-bold transition-colors cursor-pointer"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy to Clipboard</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-950/60 border border-white/5 p-6 rounded-xl text-sm md:text-base leading-relaxed text-slate-200 font-medium italic relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-rose-500 to-orange-500" />
              "{result.generatedPrompt}"
            </div>

            {/* Meta Tags & Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-950 border border-white/5 text-slate-400">
                  #{result.type}
                </span>
                {result.style && result.style !== 'Default' && (
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-950 border border-white/5 text-slate-400">
                    #{result.style.toLowerCase().replace(/\s+/g, '')}
                  </span>
                )}
                {result.mood && result.mood !== 'Default' && (
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-950 border border-white/5 text-slate-400">
                    #{result.mood.toLowerCase()}
                  </span>
                )}
              </div>

              {/* Versioning and Undo controls */}
              {historyVersions.length > 1 && (
                <button
                  onClick={handleUndo}
                  className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white bg-slate-950 border border-white/5 hover:border-white/10 px-3 py-1.5 rounded-lg transition-all font-semibold cursor-pointer"
                  title="Undo last refinement"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>Undo ({historyVersions.length - 1} left)</span>
                </button>
              )}
            </div>

            {/* AI Refiner UI */}
            <div className="pt-4 border-t border-white/5 space-y-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-4 w-4 text-rose-400" />
                <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">
                  Refine with AI (v{historyVersions.length})
                </span>
              </div>
              <form onSubmit={handleRefine} className="flex gap-2">
                <input
                  type="text"
                  required
                  disabled={isRefining}
                  value={refineInput}
                  onChange={(e) => setRefineInput(e.target.value)}
                  placeholder="e.g., make it darker, add a sunset background, cinematic camera..."
                  className="flex-1 bg-slate-950/60 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all placeholder:text-slate-600"
                />
                <button
                  type="submit"
                  disabled={isRefining || !refineInput.trim()}
                  className="bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center justify-center space-x-1.5 transition-all duration-300 shadow-md shadow-rose-500/10 cursor-pointer"
                >
                  {isRefining ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Refine</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
