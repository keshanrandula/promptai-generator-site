import React from 'react';
import { Sparkles, Award, Shield, Users } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-12 py-6 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold font-display text-white tracking-tight leading-tight">
          About <span className="bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400 bg-clip-text text-transparent">PromptAI</span>
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-lg mx-auto font-medium">
          We build advanced, professional-grade prompt engineering tools designed to bridge the gap between human creativity and generative artificial intelligence.
        </p>
      </div>

      {/* Grid Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/40 border border-white/5 p-6 rounded-2xl space-y-3">
          <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-white">Smart Enhancer</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Uses state-of-the-art Gemini 2.5 models to automatically expand simple keywords into rich descriptive prompts.
          </p>
        </div>

        <div className="bg-slate-900/40 border border-white/5 p-6 rounded-2xl space-y-3">
          <div className="h-10 w-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
            <Award className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-white">Quality Presets</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Tailor-made styles and mood selectors to enforce exact design guidelines and artistic expressions.
          </p>
        </div>

        <div className="bg-slate-900/40 border border-white/5 p-6 rounded-2xl space-y-3">
          <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Shield className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold text-white">Secure Storage</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            All generated history is saved safely under your authenticated profile using secure industry practices.
          </p>
        </div>
      </div>

      {/* Company Section */}
      <div className="bg-slate-900/25 border border-white/5 rounded-2xl p-8 space-y-6">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
          <Users className="h-5 w-5 text-orange-400" />
          <span>Our Vision</span>
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          AI generation models are incredibly capable, but generating the exact outputs you envision requires precise language structure. Our goal is to streamline prompt design by automating technical formatting, lighting parameters, camera operations, and scene styling, letting you focus entirely on your core creative vision.
        </p>
      </div>
    </div>
  );
};

export default About;
