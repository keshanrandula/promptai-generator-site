import React, { useState } from 'react';
import axios from 'axios';
import { Sparkles, Loader2, Image, Video } from 'lucide-react';

const STYLES = ['Realistic', 'Cinematic', 'Anime', 'Digital Art', 'Oil Painting'];
const MOODS = ['Epic', 'Dark', 'Bright', 'Romantic', 'Mysterious', 'Futuristic'];
const PLATFORMS = ['Default', 'Midjourney v6', 'DALL-E 3', 'Stable Diffusion 3', 'Sora (OpenAI)', 'Runway Gen-3', 'Other'];
const ASPECT_RATIOS = ['Default', '1:1', '16:9', '9:16', '4:3', '21:9'];

const PromptForm = ({ onResult }) => {
  const [type, setType] = useState('image');
  const [userInput, setUserInput] = useState('');
  const [style, setStyle] = useState('Realistic');
  const [mood, setMood] = useState('Epic');
  const [platform, setPlatform] = useState('Default');
  const [customPlatform, setCustomPlatform] = useState('');
  const [aspect, setAspect] = useState('Default');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/prompts/generate', {
        type,
        userInput,
        style,
        mood,
        platform,
        customPlatform: platform === 'Other' ? customPlatform : '',
        aspect
      });
      if (onResult) {
        onResult(response.data);
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to generate prompt. Please check if your server is running.';
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Toggle buttons: "Image Prompt" / "Video Prompt" */}
        <div className="flex justify-center">
          <div className="flex bg-slate-950/80 p-1.5 rounded-xl border border-white/5 w-full max-w-md">
            <button
              type="button"
              onClick={() => setType('image')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-lg font-bold text-xs transition-all duration-300 ${
                type === 'image'
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Image className="h-4 w-4" />
              <span>Image Prompt</span>
            </button>
            <button
              type="button"
              onClick={() => setType('video')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-lg font-bold text-xs transition-all duration-300 ${
                type === 'video'
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Video className="h-4 w-4" />
              <span>Video Prompt</span>
            </button>
          </div>
        </div>

        {/* Textarea: "Describe what you want" */}
        <div className="space-y-2">
          <label htmlFor="userInput" className="block text-sm font-semibold text-slate-300">
            Describe what you want <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="userInput"
            required
            rows={4}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={
              type === 'image'
                ? "e.g., A majestic dragon flying over a medieval castle surrounded by mist..."
                : "e.g., A cinematic tracking shot of a spaceship entering a planetary atmosphere..."
            }
            className="w-full bg-slate-950/60 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 resize-none transition-all placeholder:text-slate-600"
          />
        </div>

        {/* Style & Mood Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="style" className="block text-xs font-bold text-slate-400 tracking-wider uppercase">
              Style
            </label>
            <select
              id="style"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full bg-slate-950 border border-white/5 focus:border-rose-500/60 focus:ring-1 focus:ring-rose-500/30 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none cursor-pointer transition-all"
            >
              {STYLES.map((s) => (
                <option key={s} value={s} className="bg-slate-950">
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="mood" className="block text-xs font-bold text-slate-400 tracking-wider uppercase">
              Mood
            </label>
            <select
              id="mood"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="w-full bg-slate-950 border border-white/5 focus:border-rose-500/60 focus:ring-1 focus:ring-rose-500/30 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none cursor-pointer transition-all"
            >
              {MOODS.map((m) => (
                <option key={m} value={m} className="bg-slate-950">
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Platform & Aspect Ratio Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="platform" className="block text-xs font-bold text-slate-400 tracking-wider uppercase">
              Target Platform
            </label>
            <select
              id="platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full bg-slate-950 border border-white/5 focus:border-rose-500/60 focus:ring-1 focus:ring-rose-500/30 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none cursor-pointer transition-all"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p} className="bg-slate-950">
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="aspect" className="block text-xs font-bold text-slate-400 tracking-wider uppercase">
              Aspect Ratio
            </label>
            <select
              id="aspect"
              value={aspect}
              onChange={(e) => setAspect(e.target.value)}
              className="w-full bg-slate-950 border border-white/5 focus:border-rose-500/60 focus:ring-1 focus:ring-rose-500/30 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none cursor-pointer transition-all"
            >
              {ASPECT_RATIOS.map((a) => (
                <option key={a} value={a} className="bg-slate-950">
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom Platform Input when 'Other' is chosen */}
        {platform === 'Other' && (
          <div className="space-y-2 animate-fade-in">
            <label htmlFor="customPlatform" className="block text-xs font-bold text-slate-400 tracking-wider uppercase">
              Custom Platform / Engine Name
            </label>
            <input
              id="customPlatform"
              type="text"
              required
              value={customPlatform}
              onChange={(e) => setCustomPlatform(e.target.value)}
              placeholder="e.g. Leonardo AI, Adobe Firefly, Midjourney v5"
              className="w-full bg-slate-950/60 border border-white/5 focus:border-rose-500/60 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-rose-500/30 transition-all placeholder:text-slate-600"
            />
          </div>
        )}

        {error && (
          <div className="bg-red-950/40 border border-red-500/20 text-red-200 px-4 py-3 rounded-xl text-xs text-center">
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* Submit button: "Generate Prompt" */}
        <button
          type="submit"
          disabled={isLoading || !userInput.trim()}
          className="w-full relative group overflow-hidden bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 disabled:opacity-50 text-white font-bold text-sm py-3.5 px-6 rounded-xl flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg shadow-rose-500/20 hover:shadow-rose-500/30"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
              <span>Generating Prompt...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4.5 w-4.5 group-hover:scale-110 transition-transform" />
              <span>Generate Prompt</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default PromptForm;
