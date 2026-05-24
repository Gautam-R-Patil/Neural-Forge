import React, { useEffect, useState, useRef } from 'react';
import { TrainingLog } from '../types';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Activity, CheckCircle2, Cpu, Terminal, Zap } from 'lucide-react';

interface TrainingConsoleProps {
  filesCount: number;
  onComplete: () => void;
}

const PROCESS_STEPS = [
  "Initializing CUDA kernels on H100 cluster...",
  "Parsing document structure with Docling...",
  "Identified 42 complex tables and 15 charts...",
  "Generating adversarial challenge questions...",
  "Synthesizing legal terminology lexicon...",
  "Optimizing LoRA rank matrices...",
  "Applying gradient checkpointing...",
  "Loss convergence detected at step 150...",
  "Validating against holdout set...",
  "Finalizing Neural Adapter weights..."
];

export const TrainingConsole: React.FC<TrainingConsoleProps> = ({ filesCount, onComplete }) => {
  const [logs, setLogs] = useState<TrainingLog[]>([]);
  const [progress, setProgress] = useState(0);
  const [lossData, setLossData] = useState<{ step: number; loss: number }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stepIndex = 0;
    const totalSteps = PROCESS_STEPS.length;
    
    const interval = setInterval(() => {
      if (stepIndex >= totalSteps) {
        clearInterval(interval);
        setTimeout(onComplete, 1500);
        return;
      }

      const newLog: TrainingLog = {
        id: Math.random().toString(36),
        message: PROCESS_STEPS[stepIndex],
        type: stepIndex === totalSteps - 1 ? 'success' : 'process',
        timestamp: Date.now()
      };
      setLogs(prev => [...prev, newLog]);
      setProgress(((stepIndex + 1) / totalSteps) * 100);

      const newLoss = Math.max(0.1, 2.5 * Math.exp(-0.3 * stepIndex) + (Math.random() * 0.1));
      setLossData(prev => [...prev, { step: stepIndex, loss: newLoss }]);

      stepIndex++;
      
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }

    }, 800); 

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="flex flex-col h-full gap-8 animate-fade-in-up">
      {/* Header Area */}
      <div className="flex items-end justify-between border-b border-white/5 pb-6">
        <div>
           <div className="flex items-center gap-2 mb-2">
               <span className="w-1.5 h-1.5 rounded-full bg-neural-violet animate-pulse"></span>
               <span className="text-[10px] font-mono text-neural-violet uppercase tracking-widest">Training Cluster: Active</span>
           </div>
           <h3 className="text-3xl font-bold text-white flex items-center gap-3 tracking-tight">
             Neural Forge <span className="text-slate-500">v2.1</span>
           </h3>
           <p className="text-slate-400 text-sm mt-1">Refining {filesCount} documents into specialized LoRA weights.</p>
        </div>
        <div className="w-1/3 text-right">
            <div className="flex justify-between text-xs text-slate-500 uppercase tracking-widest mb-3 px-1">
                <span>Optimization Process</span>
                <span className="text-neural-cyan font-bold text-base font-mono">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden relative shadow-inner">
                <div 
                    className="h-full bg-gradient-to-r from-neural-violet to-neural-cyan relative transition-all duration-300 ease-out shadow-[0_0_15px_rgba(34,211,238,0.6)]"
                    style={{ width: `${progress}%` }}
                >
                    <div className="absolute right-0 top-0 bottom-0 w-4 bg-white blur-[6px]"></div>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
        
        {/* Logs Terminal - Slightly Lighter */}
        <div className="lg:col-span-2 glass-card rounded-2xl overflow-hidden flex flex-col font-mono text-sm hover:border-neural-violet/30 transition-colors shadow-2xl relative bg-[#0D0F16]">
          {/* CRT Overlay Effect - Adjusted opacity */}
          <div className="absolute inset-0 pointer-events-none z-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] bg-repeat opacity-10"></div>
          
          <div className="bg-[#15182B] px-5 py-3 border-b border-white/10 flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3 text-slate-400">
                <Terminal className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-medium tracking-wide">train_process.log</span>
            </div>
            <div className="flex gap-2 opacity-60">
              <div className="w-3 h-3 rounded-full bg-slate-700 border border-white/10"></div>
              <div className="w-3 h-3 rounded-full bg-slate-700 border border-white/10"></div>
            </div>
          </div>
          <div 
            ref={scrollRef}
            className="flex-1 p-6 overflow-y-auto space-y-3 text-slate-300 bg-[#0F1117]/50 custom-scrollbar relative z-10"
          >
            {logs.map((log) => (
              <div key={log.id} className="flex gap-4 animate-fade-in-up border-l-2 border-transparent pl-2 hover:border-slate-800 transition-colors group">
                <span className="text-slate-600 text-xs whitespace-nowrap pt-1 font-mono opacity-50 group-hover:opacity-100 transition-opacity">
                    [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}]
                </span>
                <span className={`${log.type === 'success' ? 'text-neural-cyan font-bold text-glow-cyan' : 'text-slate-300'} leading-relaxed`}>
                    {log.type === 'success' ? '>>> ' : '> '}{log.message}
                </span>
              </div>
            ))}
            <div className="animate-pulse text-neural-violet font-bold text-lg leading-none mt-2">_</div>
          </div>
        </div>

        {/* Metrics Column */}
        <div className="flex flex-col gap-6">
             {/* Loss Chart */}
             <div className="glass-card rounded-2xl p-6 flex-1 flex flex-col transition-all duration-300 hover:border-neural-violet/30 hover:-translate-y-1 hover:shadow-xl bg-[#111420]/90">
                <div className="flex items-center justify-between mb-6">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Loss Convergence</h4>
                    <span className="text-xs font-mono text-neural-violet bg-neural-violet/10 px-2 py-0.5 rounded border border-neural-violet/20">
                        {lossData.length > 0 ? lossData[lossData.length-1].loss.toFixed(4) : '0.0000'}
                    </span>
                </div>
                <div className="flex-1 min-h-[150px] relative -ml-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={lossData}>
                            <defs>
                                <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5}/>
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Area 
                                type="monotone" 
                                dataKey="loss" 
                                stroke="#8b5cf6" 
                                strokeWidth={2} 
                                fillOpacity={1} 
                                fill="url(#colorLoss)" 
                                isAnimationActive={true}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
             </div>

             {/* Hardware Stats */}
             <div className="glass-card rounded-2xl p-5 flex items-center gap-5 transition-all duration-300 hover:border-neural-cyan/30 hover:-translate-y-0.5 group border border-white/5 bg-[#111420]/90">
                <div className="p-3 bg-gradient-to-br from-neural-violet/20 to-neural-violet/5 rounded-xl border border-neural-violet/20 group-hover:border-neural-violet/50 transition-colors shadow-lg">
                    <Cpu className="w-6 h-6 text-neural-violet" />
                </div>
                <div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-1">Compute Node</div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                        NVIDIA H100 80GB
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
                    </div>
                </div>
             </div>
             
             <div className="glass-card rounded-2xl p-5 flex items-center gap-5 transition-all duration-300 hover:border-neural-cyan/30 hover:-translate-y-0.5 group border border-white/5 bg-[#111420]/90">
                <div className="p-3 bg-gradient-to-br from-neural-cyan/20 to-neural-cyan/5 rounded-xl border border-neural-cyan/20 group-hover:border-neural-cyan/50 transition-colors shadow-lg">
                    <Zap className="w-6 h-6 text-neural-cyan" />
                </div>
                <div>
                    <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-1">Status</div>
                    <div className="text-sm font-bold text-white">Fine-Tuning Weights</div>
                </div>
             </div>

        </div>
      </div>
    </div>
  );
};