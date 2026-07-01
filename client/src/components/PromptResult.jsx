import React, { useState, useEffect } from 'react';
import { Copy, Check, Edit3, RotateCcw, BadgeCheck } from 'lucide-react';

const PromptResult = ({ result, onReset }) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState(result.generatedPrompt);
  const [editedTitle, setEditedTitle] = useState(result.title);

  useEffect(() => {
    setEditedPrompt(result.generatedPrompt);
    setEditedTitle(result.title);
  }, [result]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 border border-white/10 space-y-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          {isEditing ? (
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="glass-input px-3 py-1.5 rounded-lg text-lg font-bold w-full max-w-md font-display"
            />
          ) : (
            <h3 className="text-xl font-bold font-display text-white">{editedTitle}</h3>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            {result.type && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-350 border border-rose-500/20 capitalize">
                {result.type}
              </span>
            )}
            {result.style && result.style !== 'Default' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-pink-500/10 text-pink-300 border border-pink-500/20">
                Style: {result.style}
              </span>
            )}
            {result.mood && result.mood !== 'Default' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                Mood: {result.mood}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2 self-end md:self-auto">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`p-2 rounded-xl border transition-all duration-300 ${
              isEditing
                ? 'bg-rose-600 border-rose-500 text-white'
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title="Edit Prompt"
          >
            <Edit3 className="h-4.5 w-4.5" />
          </button>

          <button
            onClick={handleCopy}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300"
            title="Copy to Clipboard"
          >
            {copied ? <Check className="h-4.5 w-4.5 text-emerald-400" /> : <Copy className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Main Text Content */}
      <div className="relative group">
        {isEditing ? (
          <textarea
            value={editedPrompt}
            onChange={(e) => setEditedPrompt(e.target.value)}
            rows={12}
            className="w-full glass-input p-5 rounded-xl text-sm font-mono leading-relaxed resize-y focus:ring-1 focus:ring-rose-500"
          />
        ) : (
          <div className="w-full bg-slate-950/60 border border-white/5 p-5 rounded-xl text-sm font-mono leading-relaxed text-slate-200 overflow-x-auto max-h-[420px] overflow-y-auto whitespace-pre-wrap select-all">
            {editedPrompt}
          </div>
        )}
      </div>

      {/* Action footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          onClick={onReset}
          className="flex items-center space-x-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Generate Another</span>
        </button>

        <span className="flex items-center space-x-1 text-sm text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 font-medium animate-fade-in">
          <BadgeCheck className="h-4.5 w-4.5" />
          <span>Auto-Saved to History</span>
        </span>
      </div>
    </div>
  );
};

export default PromptResult;
