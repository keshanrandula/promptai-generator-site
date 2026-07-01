import React, { useState } from 'react';
import { Search, Calendar, Trash2, Copy, Check, ChevronDown, ChevronUp, Terminal, SlidersHorizontal } from 'lucide-react';

const PromptHistory = ({ history, onDelete, isLoading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Filter & Sort History
  const filteredHistory = history
    .filter(
      (item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.generatedPrompt.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search saved prompts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full glass-input pl-12 pr-4 py-3 rounded-xl text-sm"
          />
        </div>

        {/* Sort Select */}
        <div className="flex items-center space-x-2 bg-slate-900/40 p-2.5 rounded-xl border border-white/5">
          <SlidersHorizontal className="h-4 w-4 text-rose-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-transparent text-slate-300 text-sm font-medium focus:outline-none cursor-pointer pr-4"
          >
            <option value="newest" className="bg-slate-950 text-white">
              Newest First
            </option>
            <option value="oldest" className="bg-slate-950 text-white">
              Oldest First
            </option>
          </select>
        </div>
      </div>

      {/* Loading state */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
          <p className="text-slate-400 text-sm">Loading history...</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-white/5 space-y-4">
          <div className="inline-flex p-4 rounded-full bg-slate-900/50 border border-white/5 mb-2">
            <Terminal className="h-8 w-8 text-slate-600" />
          </div>
          <h3 className="text-lg font-bold font-display text-white">No Prompts Found</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            {searchTerm
              ? "We couldn't find any prompts matching your search terms."
              : "Generate some prompts and save them to build your library!"}
          </p>
        </div>
      ) : (
        /* History Grid */
        <div className="grid grid-cols-1 gap-4">
          {filteredHistory.map((item) => {
            const isExpanded = expandedId === item._id;
            return (
              <div
                key={item._id}
                className="glass-card rounded-xl border border-white/5 hover:border-white/10 transition-all duration-300 overflow-hidden"
              >
                {/* Header card info */}
                <div className="p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1 cursor-pointer" onClick={() => toggleExpand(item._id)}>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-base text-white hover:text-rose-400 transition-colors">
                        {item.title}
                      </h4>
                      {item.tone && item.tone !== 'Default' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/10">
                          {item.tone}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1">{item.topic}</p>
                    <div className="flex items-center space-x-2 text-[10px] text-slate-500 pt-1">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 shrink-0">
                    <button
                      onClick={() => handleCopy(item._id, item.generatedPrompt)}
                      className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-300"
                      title="Copy Prompt"
                    >
                      {copiedId === item._id ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    
                    <button
                      onClick={() => onDelete(item._id)}
                      className="p-2 rounded-lg bg-red-950/20 border border-red-900/20 text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-all duration-300"
                      title="Delete Prompt"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => toggleExpand(item._id)}
                      className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all duration-300"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-white/5 pt-4 bg-slate-950/30">
                    <div className="bg-slate-950/70 border border-white/5 p-4 rounded-xl text-xs font-mono leading-relaxed text-slate-300 whitespace-pre-wrap select-all max-h-[300px] overflow-y-auto">
                      {item.generatedPrompt}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PromptHistory;
