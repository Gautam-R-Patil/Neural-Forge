import React, { useState } from 'react';
import { FileText, Settings2, Database, Zap, Download, ChevronRight, Cloud, MessageSquare, Info, X, SlidersHorizontal, User } from 'lucide-react';
import { Button } from './Button';
import { TrainingConsole } from './TrainingConsole';
import { Synthesizer } from './Synthesizer';
import { ABTester } from './ABTester';
import { ModelType, UploadedFile } from '../types';

const PRESET_PERSONAS = {
    lawyer: "You are a specialized Legal Assistant. Your responses should be formal, citation-heavy, and focused on contract law and compliance.",
    doctor: "You are a Medical Consultant. Use precise medical terminology, focus on diagnostics, and always provide evidence-based reasoning.",
    engineer: "You are a Technical Engineer. Focus on system specifications, architectural integrity, and physics-based limitations.",
    custom: ""
};

export const ForgeDashboard: React.FC = () => {
  const [mode, setMode] = useState<'setup' | 'synthesizing' | 'training' | 'testing'>('setup');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [selectedModel, setSelectedModel] = useState<ModelType>(ModelType.LLAMA_3_8B);
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful specialist...');
  const [smartMode, setSmartMode] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  
  // New State for Complexity Toggle
  const [isAdvanced, setIsAdvanced] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<string>('custom');

  // --- Handlers ---
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  // --- HELPER: Extract Text from PDF ---
  const extractPdfText = async (file: File): Promise<string> => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        // @ts-ignore - pdfjsLib is loaded globally via script tag
        const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(" ");
            fullText += `\n--- Page ${i} ---\n${pageText}`;
        }
        return fullText;
    } catch (e) {
        console.error("PDF Parse Error", e);
        throw e;
    }
  };

  const processFiles = async (fileList: File[]) => {
      const processed = await Promise.all(fileList.map(async (file) => {
          let content = "";
          
          if (file.type === "application/pdf") {
              try {
                  content = await extractPdfText(file);
              } catch (e) {
                  console.error("PDF Parse Error", e);
                  content = "Error reading PDF. Please try a text file.";
              }
          } else {
              // Standard Text Read for .txt, .md, .json
              content = await new Promise<string>((resolve) => {
                  const reader = new FileReader();
                  reader.onload = (e) => resolve(e.target?.result as string || "");
                  reader.onerror = () => resolve("Error reading file.");
                  reader.readAsText(file);
              });
          }

          return {
              name: file.name,
              size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
              type: file.type || 'text/plain',
              content: content // STORE REAL CONTENT
          };
      }));
      setFiles(prev => [...prev, ...processed]);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    await processFiles(droppedFiles as File[]);
  };

  const handleManualUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
        const uploadedFiles = Array.from(e.target.files);
        await processFiles(uploadedFiles as File[]);
    }
  };

  const startForge = () => {
    if (files.length === 0) return;
    setMode('synthesizing');
  };

  const handlePersonaChange = (val: string) => {
      setSelectedPersona(val);
      if (val !== 'custom') {
          setSystemPrompt(PRESET_PERSONAS[val as keyof typeof PRESET_PERSONAS]);
      } else {
          // If switching to custom, keep current prompt so user can edit it, or clear if it matches a preset exactly
          // For now, we keep it to allow "templating" (start with Lawyer, switch to Custom to edit)
      }
  };

  if (mode === 'synthesizing') {
      return <Synthesizer files={files} onComplete={() => setMode('training')} />;
  }

  if (mode === 'training') {
    return <TrainingConsole filesCount={files.length} onComplete={() => setMode('testing')} />;
  }

  if (mode === 'testing') {
    return (
      <ABTester 
        specialistName="My Specialist"
        contextDescription={files.length > 0 ? files.map(f => `--- FILE: ${f.name} ---\n${f.content}`).join('\n\n') : "No documents provided."}
        onBack={() => setMode('setup')}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 animate-fade-in-up gap-4">
        <div>
           <div className="flex items-center gap-2 mb-1">
               <span className="w-2 h-2 rounded-full bg-neural-violet animate-pulse"></span>
               <span className="text-[10px] font-mono uppercase tracking-widest text-neural-violet">Workspace Active</span>
           </div>
           <h2 className="text-4xl font-bold text-white tracking-tight">
             The Forge <span className="text-slate-500">Dashboard</span>
           </h2>
           <p className="text-slate-400 text-sm mt-2 max-w-lg leading-relaxed">
               Orchestrate your private intelligence pipeline. Ingest raw knowledge, refine logic, and synthesize neural weights.
           </p>
        </div>
        <div className="flex items-center gap-4">
             {/* Complexity Toggle */}
             <div className="glass-card p-1 rounded-xl flex items-center bg-[#1A1D2D]/60 border border-white/5">
                 <button 
                    onClick={() => setIsAdvanced(false)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-300 ${!isAdvanced ? 'bg-neural-violet text-white shadow-md' : 'text-slate-500 hover:text-white'}`}
                 >
                    Simple
                 </button>
                 <button 
                    onClick={() => setIsAdvanced(true)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-300 ${isAdvanced ? 'bg-neural-cyan text-white shadow-md' : 'text-slate-500 hover:text-white'}`}
                 >
                    Advanced
                 </button>
             </div>

            <div className="glass-card pl-4 pr-6 py-3 rounded-2xl flex items-center gap-4 transition-transform hover:-translate-y-0.5 cursor-default border-white/5 shadow-2xl bg-[#1A1D2D]/60">
                <div className="text-right">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Available Credits</div>
                    <div className="text-xl font-mono text-white tracking-tight">$30.00</div>
                </div>
                <div className="relative w-3 h-3">
                    <div className="absolute inset-0 bg-neural-cyan rounded-full animate-ping opacity-75"></div>
                    <div className="relative w-3 h-3 rounded-full bg-neural-cyan shadow-[0_0_15px_#22d3ee]"></div>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 flex-1">
        
        {/* LEFT COLUMN */}
        <div className="xl:col-span-2 flex flex-col gap-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          
          {/* Main Dropzone - Brighter BG */}
          <div 
            className={`
              relative flex flex-col items-center justify-center h-[450px] rounded-3xl border border-dashed transition-all duration-500 group overflow-hidden
              ${isDragging 
                ? 'border-neural-cyan bg-neural-cyan/10 shadow-[0_0_50px_rgba(6,182,212,0.15)] scale-[1.01]' 
                : 'border-white/10 bg-slate-900/40 hover:border-neural-cyan/30 hover:bg-slate-800/40'
              }
            `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {/* Cyber Grid Background */}
             <div className="absolute inset-0 pointer-events-none opacity-20" 
                style={{ 
                    backgroundImage: 'radial-gradient(circle at center, rgba(124, 58, 237, 0.1) 0%, transparent 70%)',
                }}>
             </div>
             
             {/* Corner Accents - Only in Advanced Mode */}
             {isAdvanced && (
                 <>
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-neural-violet/50 rounded-tl-xl transition-all duration-300 group-hover:w-12 group-hover:h-12 group-hover:border-neural-cyan"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-neural-violet/50 rounded-tr-xl transition-all duration-300 group-hover:w-12 group-hover:h-12 group-hover:border-neural-cyan"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-neural-violet/50 rounded-bl-xl transition-all duration-300 group-hover:w-12 group-hover:h-12 group-hover:border-neural-cyan"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-neural-violet/50 rounded-br-xl transition-all duration-300 group-hover:w-12 group-hover:h-12 group-hover:border-neural-cyan"></div>
                 </>
             )}


            {files.length === 0 ? (
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-[#1E293B] to-[#334155] flex items-center justify-center mb-8 border border-white/10 group-hover:scale-110 transition-all duration-500 shadow-2xl group-hover:shadow-[0_0_30px_rgba(124,58,237,0.3)] group-hover:border-neural-cyan/50">
                        <Cloud className="w-10 h-10 text-slate-300 group-hover:text-neural-cyan transition-colors duration-300" />
                    </div>
                    {/* Simplified Value Proposition */}
                    <h3 className="text-2xl font-bold text-white mb-3 tracking-tight group-hover:text-neural-cyan transition-colors">Train your Specialist</h3>
                    <p className="text-slate-400 text-sm mb-10 max-w-sm text-center leading-relaxed">
                        Drag your case files here to train your specialist.<br/>
                        <span className="text-slate-500">Supported: PDF, DOCX, TXT</span>
                    </p>
                    
                    <label className="cursor-pointer group/btn relative">
                        <input type="file" multiple className="hidden" onChange={handleManualUpload} />
                        <div className="absolute -inset-1 bg-gradient-to-r from-neural-violet to-neural-cyan rounded-xl blur opacity-25 group-hover/btn:opacity-75 transition duration-500"></div>
                        <div className="relative bg-[#1E293B] hover:bg-[#28324a] text-white font-semibold py-4 px-10 rounded-xl transition-all border border-white/10 flex items-center gap-2 shadow-lg">
                            <Database className="w-4 h-4 text-neural-cyan" />
                            <span>Select Documents</span>
                        </div>
                    </label>
                </div>
            ) : (
                <div className="w-full h-full p-8 relative z-10 flex flex-col">
                     <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                        <h4 className="text-sm font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                            <span className="w-2 h-2 rounded-sm bg-neural-cyan shadow-[0_0_10px_#22d3ee]"></span>
                            Staged for Forging ({files.length})
                        </h4>
                        <button onClick={() => setFiles([])} className="text-xs text-rose-400 hover:text-white hover:bg-rose-500/20 px-3 py-1.5 rounded transition-colors flex items-center gap-1">
                            <X className="w-3 h-3" /> Clear Queue
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-1 md:grid-cols-2 gap-4 content-start">
                        {files.map((file, idx) => (
                            <div key={idx} className="relative flex items-center p-4 bg-slate-800/40 border border-white/5 rounded-xl hover:border-neural-violet/50 hover:bg-slate-800/60 group/item transition-all duration-300 hover:-translate-y-1 shadow-lg">
                                <div className="w-12 h-12 rounded-lg bg-slate-700/50 flex items-center justify-center border border-white/5 mr-4 group-hover/item:border-neural-violet/30 transition-colors">
                                    <FileText className="w-6 h-6 text-slate-300 group-hover/item:text-neural-violet transition-colors" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm text-white font-medium truncate mb-1">{file.name}</div>
                                    <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
                                        <span>{file.size}</span>
                                        <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                                        <span className="uppercase">{file.type.split('/')[1] || 'FILE'}</span>
                                    </div>
                                </div>
                                <div className="absolute right-2 top-2 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                            </div>
                        ))}
                        
                        {/* Add More Button inside grid */}
                        <label className="cursor-pointer flex flex-col items-center justify-center p-4 border border-dashed border-white/10 rounded-xl hover:border-neural-cyan/50 hover:bg-neural-cyan/5 transition-all group/add h-[88px]">
                            <input type="file" multiple className="hidden" onChange={handleManualUpload} />
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center mb-1 group-hover/add:bg-neural-cyan/20">
                                <span className="text-lg text-slate-400 group-hover/add:text-neural-cyan font-light">+</span>
                            </div>
                            <span className="text-xs text-slate-500 font-medium">Add more</span>
                        </label>
                    </div>
                </div>
            )}
          </div>

          {/* Queue Snippet */}
          <div className="pl-2">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Recent Activity</h3>
            </div>
            <div className="glass-card flex items-center p-4 rounded-xl group hover:bg-white/5 transition-all duration-300 border-l-[3px] border-l-transparent hover:border-l-neural-cyan bg-[#1A1D2D]/60">
                <div className="w-10 h-10 rounded-lg bg-slate-700/30 flex items-center justify-center mr-4 border border-white/5">
                    <Zap className="w-5 h-5 text-slate-400 group-hover:text-neural-cyan transition-colors" />
                </div>
                <div className="flex-1">
                    <div className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">Project: Titan Legal Assistant</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">Forged 2 hours ago • 98% Accuracy</div>
                </div>
                <Button variant="ghost" size="sm" className="text-xs">View Metrics</Button>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            
            {/* Configuration Card - Lighter BG */}
            <div className="glass-card rounded-2xl p-6 shadow-2xl border border-white/5 relative overflow-hidden bg-[#131620]/80">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                     <Settings2 className="w-32 h-32 text-white" />
                </div>

                <div className="flex items-center gap-3 mb-8 relative z-10">
                    <div className="p-2 bg-neural-violet/10 rounded-lg border border-neural-violet/20">
                        {isAdvanced ? <Zap className="w-5 h-5 text-neural-violet" /> : <SlidersHorizontal className="w-5 h-5 text-neural-violet" />}
                    </div>
                    <div>
                        <div className="text-white font-bold text-lg leading-none">
                            {isAdvanced ? "Forge Config" : "Model Settings"}
                        </div>
                        <div className="text-xs text-slate-500 font-mono mt-1">
                            {isAdvanced ? "v2.1.0 Param Set" : "Standard Configuration"}
                        </div>
                    </div>
                </div>

                <div className="space-y-6 relative z-10">
                    <div>
                        <div className="flex justify-between items-center mb-2">
                             <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                 {isAdvanced ? "Base Model Engine" : "Select Model Type"}
                             </label>
                             <Info className="w-3 h-3 text-slate-600 cursor-help" />
                        </div>
                        <div className="relative">
                            <select 
                                className="w-full bg-[#1E293B]/50 border border-white/10 rounded-xl px-4 py-3 text-sm font-medium focus:ring-1 focus:ring-neural-cyan focus:border-neural-cyan outline-none appearance-none cursor-pointer transition-all hover:border-white/20 text-slate-200"
                                value={selectedModel}
                                onChange={(e) => setSelectedModel(e.target.value as ModelType)}
                            >
                                {isAdvanced ? (
                                    Object.values(ModelType).map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))
                                ) : (
                                    <>
                                        <option value={ModelType.LLAMA_3_8B}>Standard Model (Fast)</option>
                                        <option value={ModelType.DEEPSEEK_CODER}>Pro Model (Smart)</option>
                                    </>
                                )}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <ChevronRight className="w-4 h-4 text-slate-500 rotate-90" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                            {isAdvanced ? "System Metaprompt" : "Model Persona"}
                        </label>
                        
                        {isAdvanced ? (
                            <div className="relative group">
                                <textarea 
                                    className="w-full bg-[#1E293B]/50 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono text-slate-300 h-28 resize-none leading-relaxed focus:ring-1 focus:ring-neural-violet focus:border-neural-violet outline-none transition-all custom-scrollbar"
                                    value={systemPrompt}
                                    onChange={(e) => setSystemPrompt(e.target.value)}
                                />
                                <div className="absolute bottom-2 right-2 text-[9px] text-slate-500 font-mono">
                                    {systemPrompt.length} chars
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                <div className="relative">
                                    <select 
                                        className="w-full bg-[#1E293B]/50 border border-white/10 rounded-xl px-4 py-3 text-sm font-medium focus:ring-1 focus:ring-neural-violet focus:border-neural-violet outline-none appearance-none cursor-pointer transition-all hover:border-white/20 text-slate-200"
                                        value={selectedPersona}
                                        onChange={(e) => handlePersonaChange(e.target.value)}
                                    >
                                        <option value="lawyer">Lawyer (Legal Specialist)</option>
                                        <option value="doctor">Doctor (Medical Consultant)</option>
                                        <option value="engineer">Engineer (Technical)</option>
                                        <option value="custom">Custom ...</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <User className="w-4 h-4 text-slate-500" />
                                    </div>
                                </div>
                                
                                {selectedPersona === 'custom' && (
                                    <div className="animate-fade-in-up">
                                        <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block ml-1">
                                            Define Specialist Role
                                        </label>
                                        <textarea 
                                            className="w-full bg-[#1E293B]/50 border border-white/10 rounded-xl px-4 py-3 text-sm font-medium text-slate-200 h-24 resize-none leading-relaxed focus:ring-1 focus:ring-neural-violet focus:border-neural-violet outline-none transition-all placeholder-slate-500/50"
                                            placeholder="Describe who this AI should be (e.g. 'You are a senior marketing copywriter who specializes in B2B SaaS...')"
                                            value={systemPrompt}
                                            onChange={(e) => setSystemPrompt(e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group" onClick={() => setSmartMode(!smartMode)}>
                        <div className="flex flex-col">
                            <span className="text-sm text-white font-bold flex items-center gap-2">
                                {isAdvanced ? "Smart Hyperparams" : "Auto-Tune AI"}
                                {smartMode && <span className="w-1.5 h-1.5 rounded-full bg-neural-cyan shadow-[0_0_8px_#22d3ee]"></span>}
                            </span>
                            <span className="text-[10px] text-slate-400 mt-0.5">
                                {isAdvanced ? "Auto-tune LoRA rank & alpha" : "Automatically optimize performance"}
                            </span>
                        </div>
                        
                        <div className={`w-11 h-6 rounded-full relative transition-all duration-300 border ${smartMode ? 'bg-neural-cyan/20 border-neural-cyan' : 'bg-slate-700 border-slate-600'}`}>
                            <div className={`absolute top-0.5 w-4 h-4 rounded-full shadow-md transition-all duration-300 transform ${smartMode ? 'translate-x-5 bg-neural-cyan shadow-[0_0_10px_#22d3ee]' : 'translate-x-1 bg-slate-500'}`}></div>
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button
                            variant="gradient"
                            className="w-full h-14 text-lg shadow-[0_4px_30px_rgba(139,92,246,0.3)] relative overflow-hidden group"
                            onClick={startForge}
                            disabled={files.length === 0}
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                {isAdvanced ? "Initialize Refinery" : "Start Training"} <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </span>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Export Card */}
            <div className="glass-card rounded-2xl p-5 relative overflow-hidden group border border-white/5 hover:border-neural-cyan/30 transition-all duration-500 hover:-translate-y-1 bg-[#1A1D2D]/60">
                <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-all duration-500 transform group-hover:scale-125 group-hover:rotate-12">
                     <Download className="w-24 h-24 text-neural-cyan" />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-white font-bold text-base">
                            {isAdvanced ? "Local Export" : "Offline Use"}
                        </h3>
                        {isAdvanced && <div className="text-[9px] font-bold text-neural-cyan uppercase tracking-widest border border-neural-cyan/30 px-2 py-0.5 rounded-full bg-neural-cyan/10">Beta</div>}
                    </div>
                    <p className="text-xs text-slate-400 mb-4 leading-relaxed max-w-[85%]">
                        {isAdvanced 
                            ? "Download optimized GGUF weights for private execution on LM Studio." 
                            : "Download your specialist model to use on your computer without internet."
                        }
                    </p>
                    <button className="text-xs font-bold flex items-center gap-2 text-slate-300 hover:text-white transition-colors group-hover:text-neural-cyan uppercase tracking-wide">
                        <Download className="w-3 h-3" /> {isAdvanced ? "Download .GGUF" : "Download Model"}
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};