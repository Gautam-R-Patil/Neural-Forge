import React, { useState } from 'react';
import { Bot, Zap, Download, ShieldCheck, Terminal, ArrowLeft, Search, Check, Sparkles } from 'lucide-react';
import { generateComparison } from '../services/gemini';
import { Button } from './Button';

interface ABTesterProps {
  specialistName: string;
  contextDescription: string;
  onBack: () => void;
}

export const ABTester: React.FC<ABTesterProps> = ({ specialistName, contextDescription, onBack }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [standardResponse, setStandardResponse] = useState<string | null>(null);
  const [specializedResponse, setSpecializedResponse] = useState<string | null>(null);

  const handleTest = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    const result = await generateComparison(prompt, contextDescription);
    setStandardResponse(result.standard);
    setSpecializedResponse(result.specialized);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
           <Button variant="ghost" onClick={onBack} size="sm" className="mb-2 -ml-2 text-slate-500 hover:text-white">
                <ArrowLeft className="w-4 h-4 mr-1" /> Back to Forge
           </Button>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3 tracking-tight">
            <Zap className="text-neural-cyan w-8 h-8" />
            A/B Neural Validator
          </h2>
          <p className="text-slate-400 text-sm mt-1">Validate your specialized Neural Adapter against the generic baseline.</p>
        </div>
        <div className="flex gap-4">
            <Button variant="cosmic" icon={<Download className="w-4 h-4" />}>
                Export Adapter
            </Button>
        </div>
      </div>

      {/* Input Area - Command Line Style - Lighter BG */}
      <div className="glass-card rounded-2xl p-1.5 mb-8 transition-all duration-300 hover:shadow-[0_0_40px_rgba(139,92,246,0.1)] hover:border-neural-violet/40 bg-[#111420]">
        <div className="relative flex items-center">
          <div className="absolute left-6 text-slate-500">
             <Terminal className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter a complex domain-specific query to test reasoning..."
            className="w-full bg-transparent border-none rounded-xl pl-16 pr-32 py-5 text-lg text-white placeholder-slate-500 focus:ring-0 outline-none font-medium"
            onKeyDown={(e) => e.key === 'Enter' && handleTest()}
          />
          <div className="absolute right-2 top-2 bottom-2">
             <Button 
                variant="gradient" 
                size="md" 
                onClick={handleTest} 
                disabled={isLoading || !prompt}
                className="h-full px-6 shadow-none"
             >
                {isLoading ? 'Processing...' : 'Run Comparison'}
             </Button>
          </div>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0">
        
        {/* Left: Base Model */}
        <div className="rounded-2xl flex flex-col overflow-hidden transition-all duration-300 bg-[#111420]/60 border border-white/5 hover:border-white/10 group">
          <div className="bg-white/5 p-5 border-b border-white/5 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center">
                   <Bot className="w-4 h-4 text-slate-400" />
              </div>
              <div>
                  <div className="text-sm font-bold text-slate-200">Standard Llama 3.1</div>
                  <div className="text-[10px] text-slate-500 font-mono">BASE PARAMETERS</div>
              </div>
            </div>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest px-2 py-1 rounded bg-black/20 border border-white/5">Control</span>
          </div>
          <div className="flex-1 p-8 overflow-y-auto font-sans text-base leading-relaxed text-slate-300 custom-scrollbar group-hover:bg-white/[0.02] transition-colors">
            {isLoading ? (
               <div className="space-y-4 animate-pulse opacity-30">
                 <div className="h-3 bg-slate-500 rounded w-3/4"></div>
                 <div className="h-3 bg-slate-500 rounded w-full"></div>
                 <div className="h-3 bg-slate-500 rounded w-5/6"></div>
               </div>
            ) : standardResponse ? (
                <div className="whitespace-pre-wrap">{standardResponse}</div>
            ) : (
                <div className="text-slate-600 flex flex-col items-center justify-center h-full gap-4">
                    <Bot className="w-12 h-12 opacity-20" />
                    <p className="text-sm font-medium">Ready to generate baseline</p>
                </div>
            )}
          </div>
        </div>

        {/* Right: Neural Adapter (Premium) - Lighter Gradient */}
        <div className="rounded-2xl flex flex-col overflow-hidden shadow-2xl transition-all duration-500 border border-neural-violet/30 hover:border-neural-cyan/50 bg-gradient-to-b from-[#131625] to-[#0F111A] group relative">
          
          {/* Subtle Glow Background */}
          <div className="absolute inset-0 bg-gradient-to-tr from-neural-violet/5 via-transparent to-neural-cyan/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

          <div className="bg-gradient-to-r from-neural-violet/10 to-neural-cyan/10 p-5 border-b border-neural-violet/20 flex justify-between items-center backdrop-blur-sm relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neural-violet to-neural-cyan flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.4)]">
                  <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                  <div className="text-sm font-bold text-white tracking-wide">{specialistName || 'Neural Specialist'}</div>
                  <div className="text-[10px] text-neural-cyan font-mono flex items-center gap-1">
                      ADAPTER v2.1 <span className="w-1 h-1 rounded-full bg-neural-cyan"></span> ACTIVE
                  </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-neural-violet/10 border border-neural-violet/30 rounded-full">
                <ShieldCheck className="w-3 h-3 text-neural-cyan" />
                <span className="text-[9px] text-neural-violet uppercase tracking-widest font-bold">Authorized</span>
            </div>
          </div>
          <div className="flex-1 p-8 overflow-y-auto font-sans text-base leading-relaxed text-indigo-50 custom-scrollbar relative z-10">
            {isLoading ? (
               <div className="space-y-4 animate-pulse">
                 <div className="h-3 bg-neural-violet/40 rounded w-3/4 shadow-[0_0_10px_rgba(139,92,246,0.2)]"></div>
                 <div className="h-3 bg-neural-violet/40 rounded w-full shadow-[0_0_10px_rgba(139,92,246,0.2)]"></div>
                 <div className="h-3 bg-neural-violet/40 rounded w-5/6 shadow-[0_0_10px_rgba(139,92,246,0.2)]"></div>
                 <div className="h-3 bg-neural-violet/40 rounded w-1/2 shadow-[0_0_10px_rgba(139,92,246,0.2)]"></div>
               </div>
            ) : specializedResponse ? (
                <div className="whitespace-pre-wrap relative">
                    {specializedResponse}
                    <div className="mt-8 pt-6 border-t border-dashed border-neural-violet/20 text-xs text-neural-violet/70 font-sans flex items-center justify-between">
                        <span className="flex items-center gap-2">
                            <Terminal className="w-3 h-3" />
                            Source: Proprietary LoRA Weights
                        </span>
                        <span className="flex items-center gap-1 text-emerald-400 font-medium">
                            <Check className="w-3 h-3" /> 98.4% Confidence
                        </span>
                    </div>
                </div>
            ) : (
                <div className="text-neural-violet/30 flex flex-col items-center justify-center h-full gap-4">
                    <Zap className="w-12 h-12 opacity-50" />
                    <p className="text-sm font-medium">Waiting for neural inference...</p>
                </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};