import React, { useEffect, useState, useRef } from 'react';
import { FileText, Brain, Eye, Activity, Play, Download, ChevronRight, Database, GitMerge, ShieldAlert, FileCode, Zap, ScanLine, Sparkles, Globe, Bot } from 'lucide-react';
import { Button } from './Button';
import { UploadedFile, RefinedDataItem } from '../types';
import { generateRefinedData } from '../services/gemini';

// --- EMBEDDED PYTHON SCRIPT FOR DOWNLOAD (OPTIMIZED v2.1) ---
const PYTHON_SCRIPT_CONTENT = `import asyncio
import os
import json
import time
from typing import List, Dict
from google import genai
from google.genai import types

# --- CONFIGURATION ---
API_KEY = os.environ.get("API_KEY")
MODEL_ID = "gemini-2.0-flash-exp" 
MAX_CONCURRENCY = 15

# --- SYSTEM PROMPT ---
SYSTEM_PROMPT = """
# SYSTEM ROLE
You are the "Synthetic Data Architect."
# TASK
Generate 20 Q&A pairs in strict JSON Format.
# OUTPUT FORMAT
Raw JSON List: [{"question": "...", "thought_process": "...", "answer": "..."}]
Do NOT include the context text in the output.
"""

client = genai.Client(api_key=API_KEY)

async def process_chunk(sem: asyncio.Semaphore, chunk_id: int, text_content: str) -> List[Dict]:
    async with sem:
        print(f"[{chunk_id}] Processing...")
        try:
            # Pass 1: Generate Lightweight JSON (Saves 90% Tokens)
            response = await client.aio.models.generate_content(
                model=MODEL_ID,
                contents=f"Chunk Content:\\n{text_content}",
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    response_mime_type="application/json"
                )
            )
            raw_data = json.loads(response.text)
            
            # Pass 2: Stitching (Reconstruct Fine-Tuning Format)
            stitched_data = []
            for item in raw_data:
                user_msg = f"Context: {text_content}\\n\\nQuestion: {item.get('question', '')}"
                model_msg = f"### Thought Process:\\n{item.get('thought_process', '')}\\n\\n### Answer:\\n{item.get('answer', '')}"
                
                stitched_data.append({
                    "messages": [
                        {"role": "user", "content": user_msg},
                        {"role": "model", "content": model_msg}
                    ]
                })
            
            return stitched_data
        except Exception as e:
            print(f"ERROR on Chunk {chunk_id}: {str(e)}")
            return []
`;

interface SynthesizerProps {
  files: UploadedFile[];
  onComplete: () => void;
}

export const Synthesizer: React.FC<SynthesizerProps> = ({ files, onComplete }) => {
  const [refinedData, setRefinedData] = useState<RefinedDataItem[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  
  const [status, setStatus] = useState<'idle' | 'refining' | 'complete'>('idle');
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [activeThreads, setActiveThreads] = useState(0);
  
  // OPTIMIZATION: Track processed count accurately
  const [totalChunks, setTotalChunks] = useState(0); 
  const [processedChunks, setProcessedChunks] = useState(0);
  
  // NEW: Deep Research State
  const [isResearchEnabled, setIsResearchEnabled] = useState(false);

  const [scanLine, setScanLine] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scanInterval = setInterval(() => {
      setScanLine(prev => (prev + 1) % 100);
    }, 30);
    return () => clearInterval(scanInterval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const addLog = (msg: string) => setLogs(prev => [...prev, msg]);

  // --- PARALLEL SWARM ENGINE (OPTIMIZED) ---
  const startRefining = async () => {
    setStatus('refining');
    setProgress(0);
    setRefinedData([]);
    setLogs([]);
    setProcessedChunks(0);
    setActiveThreads(0);

    // 1. Prepare Chunks from REAL CONTENT
    const CHUNK_SIZE = 15000; // ~15k characters per chunk as requested
    const allTasks: { 
        fileIndex: number; 
        chunkIndex: number; 
        globalIndex: number; 
        filename: string; 
        fileType: string;
        content: string; 
    }[] = [];

    let globalIndex = 0;
    
    files.forEach((file, fIndex) => {
        const text = file.content || "";
        if (!text) return; // Skip empty files
        
        const chunks = text.match(new RegExp(`[\\s\\S]{1,${CHUNK_SIZE}}`, 'g')) || [];
        chunks.forEach((chunkText, cIndex) => {
             allTasks.push({
                 fileIndex: fIndex,
                 chunkIndex: cIndex,
                 globalIndex: globalIndex++,
                 filename: file.name,
                 fileType: file.type,
                 content: chunkText
             });
        });
    });

    setTotalChunks(allTasks.length);

    if (allTasks.length === 0) {
        addLog("Error: No text content found in files.");
        setStatus('idle');
        return;
    }

    // OPTIMIZATION: Bump Concurrency
    // Gemini 2 Flash has a high rate limit. Let's push it.
    const CONCURRENCY_LIMIT = 10; 
    
    addLog(`> INITIALIZING SWARM PROTOCOL (v2.1 Parallel)`);
    if (isResearchEnabled) {
        addLog(`> MODE: DEEP RESEARCH (DUAL PASS: STANDARD + WEB)`);
    } else {
        addLog(`> MODE: STANDARD EXTRACTION`);
    }
    addLog(`> LOADED ${allTasks.length} TEXT CHUNKS FROM ${files.length} FILES`);
    addLog(`> ALLOCATING ${CONCURRENCY_LIMIT} CONCURRENT THREADS`);

    // 2. Parallel Execution Pool
    const activePromises: Promise<void>[] = [];
    let completedCount = 0;

    const processTask = async (task: typeof allTasks[0]) => {
         // Update current file UI
         if (task.chunkIndex === 0) setCurrentFileIndex(task.fileIndex);
         
         // Call API with REAL CONTENT
         const newPairs = await generateRefinedData(
             task.filename, 
             task.fileType, 
             task.globalIndex, 
             allTasks.length, 
             isResearchEnabled,
             task.content // PASS RAW CONTENT
         );
         
         // Update State
         setRefinedData(prev => [...newPairs, ...prev]);
         completedCount++;
         setProcessedChunks(completedCount);
         
         // Update Progress
         const pct = (completedCount / allTasks.length) * 100;
         setProgress(pct);
         setProgressLabel(isResearchEnabled ? `Researching: ${completedCount}/${allTasks.length}` : `Swarm Progress: ${completedCount}/${allTasks.length}`);
         
         const factualCount = newPairs.filter(x => x.type === 'vision_fact').length;
         const agentCount = newPairs.filter(x => x.type === 'agent').length;
         
         // Log
         if (isResearchEnabled && agentCount > 0) {
              addLog(`> [Thread ${task.globalIndex % CONCURRENCY_LIMIT + 1}] Chunk ${task.globalIndex}: Merged Standard + ${agentCount} Agent Actions`);
         } else {
              addLog(`> [Thread ${task.globalIndex % CONCURRENCY_LIMIT + 1}] Processed Chunk ${task.globalIndex} (${factualCount} facts)`);
         }
    };

    // Semaphore Loop
    for (const task of allTasks) {
        // If we reached concurrency limit, wait for one to finish
        if (activePromises.length >= CONCURRENCY_LIMIT) {
            await Promise.race(activePromises);
        }
        
        const p = processTask(task).then(() => {
            // Remove self from active promises when done
            activePromises.splice(activePromises.indexOf(p), 1);
            setActiveThreads(activePromises.length); // Update UI thread count
        });
        
        activePromises.push(p);
        setActiveThreads(activePromises.length);
    }

    // Wait for remaining
    await Promise.all(activePromises);

    setActiveThreads(0);
    setProgress(100);
    setProgressLabel("Refining Complete");
    setStatus('complete');
    addLog("> SWARM EXECUTION FINISHED. Pairs generated.");
  };

  const handleDownload = () => {
    // UPDATED: Export only the clean 'messages' object for Fine-Tuning
    const exportData = refinedData.map(item => {
        // Fallback if messages key isn't present
        if (item.messages) return { messages: item.messages };
        // Construct fallback (should not be needed with new logic)
        return {
            messages: [
                { role: "user", content: `Context: ${item.context_snippet}\n\nQuestion: ${item.instruction}` },
                { role: "model", content: item.response }
            ]
        };
    });

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isResearchEnabled ? 'neural_deep_research_finetune.jsonl' : 'neural_standard_finetune.jsonl';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadScript = () => {
    const blob = new Blob([PYTHON_SCRIPT_CONTENT], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'refinery_swarm.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addLog("> Downloaded 'refinery_swarm.py' for local execution.");
  };

  const totalPairs = refinedData.length;
  
  // Dynamic Stats based on Mode
  let stat1Count = 0, stat1Label = "", stat1Color = "";
  let stat2Count = 0, stat2Label = "", stat2Color = "";
  let stat3Count = 0, stat3Label = "", stat3Color = "";

  if (isResearchEnabled) {
      stat1Count = refinedData.filter(d => d.type === 'vision_fact').length;
      stat1Label = "Fact Extraction"; // Blue
      stat1Color = "text-blue-400";
      
      stat2Count = refinedData.filter(d => d.type === 'hybrid').length + refinedData.filter(d => d.type === 'text_extraction').length;
      stat2Label = "Logic & Hybrid"; // Purple
      stat2Color = "text-purple-400";

      stat3Count = refinedData.filter(d => d.type === 'agent').length + refinedData.filter(d => d.type === 'adversarial').length;
      stat3Label = "Agent & Master"; // Red
      stat3Color = "text-red-400";
  } else {
      stat1Count = refinedData.filter(d => d.type === 'vision_fact').length;
      stat1Label = "Foundation"; // Emerald
      stat1Color = "text-emerald-400";

      stat2Count = refinedData.filter(d => d.type === 'text_extraction').length;
      stat2Label = "Connector"; // Indigo
      stat2Color = "text-indigo-400";

      stat3Count = refinedData.filter(d => d.type === 'adversarial').length;
      stat3Label = "Master"; // Rose
      stat3Color = "text-rose-400";
  }

  return (
    <div className="flex flex-col h-full animate-fade-in-up">
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
           <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-3 tracking-tight">
             <Brain className={`w-6 h-6 ${isResearchEnabled ? 'text-blue-400' : 'text-neural-cyan'}`} />
             Neural Refinery <span className="text-slate-500 font-light">| Data Synthesis Engine</span>
           </h2>
           <p className="text-slate-400 text-sm">Transform raw unstructured documents into 1,000+ "Gold Standard" Instruction Pairs.</p>
        </div>
        
        <div className="flex items-center gap-4">
            {status === 'idle' && (
                <div className="flex items-center gap-4">
                    {/* Deep Research Toggle */}
                    <div 
                        className={`flex items-center gap-3 px-4 py-2 rounded-xl border transition-all cursor-pointer select-none ${isResearchEnabled ? 'bg-blue-500/10 border-blue-500/30' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                        onClick={() => setIsResearchEnabled(!isResearchEnabled)}
                    >
                        <div className={`w-10 h-6 rounded-full relative transition-colors duration-300 ${isResearchEnabled ? 'bg-blue-500' : 'bg-slate-700'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-300 ${isResearchEnabled ? 'left-5' : 'left-1'}`}></div>
                        </div>
                        <div className="flex flex-col">
                            <span className={`text-xs font-bold uppercase tracking-wider ${isResearchEnabled ? 'text-blue-400' : 'text-slate-400'}`}>Deep Research</span>
                            <span className="text-[9px] text-slate-500">Web-Augmented</span>
                        </div>
                        {isResearchEnabled && <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />}
                    </div>

                    <div className="h-8 w-px bg-white/10 mx-1"></div>

                    <Button variant="ghost" onClick={handleDownloadScript} icon={<FileCode className="w-4 h-4" />}>
                        Get Python Swarm
                    </Button>
                    <Button variant="gradient" onClick={startRefining} icon={<Play className="w-4 h-4 fill-current" />}>
                        Initialize Swarm
                    </Button>
                </div>
            )}
            
            {status === 'refining' && (
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-4 py-2 glass-card rounded-lg border-emerald-500/30 bg-emerald-950/20">
                        <Zap className="w-3 h-3 text-emerald-400 fill-current animate-pulse" />
                        <span className="text-xs font-bold text-emerald-400 tracking-wider">{activeThreads} THREADS ACTIVE</span>
                    </div>
                    <div className={`flex items-center gap-3 px-4 py-2 glass-card rounded-lg border-neural-violet/30 shadow-[0_0_20px_rgba(139,92,246,0.15)] ${isResearchEnabled ? 'bg-blue-500/10 border-blue-500/30' : 'bg-neural-violet/10'}`}>
                        <Activity className={`w-4 h-4 animate-pulse ${isResearchEnabled ? 'text-blue-400' : 'text-neural-violet'}`} />
                        <span className="text-sm font-mono text-white min-w-[180px]">{progressLabel}</span>
                    </div>
                </div>
            )}

            {status === 'complete' && (
                 <div className="flex gap-3">
                    <Button variant="ghost" onClick={handleDownloadScript} icon={<FileCode className="w-4 h-4" />}>
                        Swarm Script
                    </Button>
                    <Button variant="secondary" onClick={handleDownload} icon={<Download className="w-4 h-4" />}>
                        Download Dataset
                    </Button>
                    <Button variant="gradient" onClick={onComplete}>
                        Proceed to Forge <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                 </div>
            )}
        </div>
      </div>

      {/* Stats HUD - Lighter Backgrounds */}
      <div className="grid grid-cols-4 gap-4 mb-6">
         <div className="glass-card p-5 rounded-2xl flex items-center gap-4 border border-white/5 hover:border-white/10 transition-colors bg-[#111827]/80 backdrop-blur-md shadow-lg">
             <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                <Database className="w-5 h-5 text-white" />
             </div>
             <div>
                 <div className="text-[9px] uppercase text-slate-500 font-bold tracking-widest mb-1">Total Pairs</div>
                 <div className="text-2xl font-bold text-white tracking-tight">{totalPairs} <span className="text-sm text-slate-500 font-medium">/ 1000</span></div>
             </div>
         </div>
         
         {/* Stat 1: Core/Foundation */}
         <div className={`glass-card p-5 rounded-2xl flex items-center gap-4 border border-white/5 transition-colors bg-[#111827]/80 backdrop-blur-md shadow-lg group hover:border-current ${isResearchEnabled ? 'text-blue-500' : 'text-emerald-500'}`}>
             <div className={`p-3 rounded-xl border transition-colors bg-current/10 border-current/20`}>
                <Eye className={`w-5 h-5 ${stat1Color}`} />
             </div>
             <div>
                 <div className="text-[9px] uppercase text-slate-500 font-bold tracking-widest mb-1">{stat1Label}</div>
                 <div className={`text-2xl font-bold tracking-tight ${stat1Color}`}>{stat1Count}</div>
             </div>
         </div>

         {/* Stat 2: Hybrid/Connector */}
         <div className={`glass-card p-5 rounded-2xl flex items-center gap-4 border border-white/5 transition-colors bg-[#111827]/80 backdrop-blur-md shadow-lg group hover:border-current ${isResearchEnabled ? 'text-purple-500' : 'text-indigo-500'}`}>
             <div className={`p-3 rounded-xl border transition-colors bg-current/10 border-current/20`}>
                 {isResearchEnabled ? <Globe className={`w-5 h-5 ${stat2Color}`} /> : <GitMerge className={`w-5 h-5 ${stat2Color}`} />}
             </div>
             <div>
                 <div className="text-[9px] uppercase text-slate-500 font-bold tracking-widest mb-1">{stat2Label}</div>
                 <div className={`text-2xl font-bold tracking-tight ${stat2Color}`}>{stat2Count}</div>
             </div>
         </div>

         {/* Stat 3: Agent/Master */}
         <div className={`glass-card p-5 rounded-2xl flex items-center gap-4 border border-white/5 transition-colors bg-[#111827]/80 backdrop-blur-md shadow-lg group hover:border-current ${isResearchEnabled ? 'text-red-500' : 'text-rose-500'}`}>
             <div className={`p-3 rounded-xl border transition-colors bg-current/10 border-current/20`}>
                 {isResearchEnabled ? <Bot className={`w-5 h-5 ${stat3Color}`} /> : <ShieldAlert className={`w-5 h-5 ${stat3Color}`} />}
             </div>
             <div>
                 <div className="text-[9px] uppercase text-slate-500 font-bold tracking-widest mb-1">{stat3Label}</div>
                 <div className={`text-2xl font-bold tracking-tight ${stat3Color}`}>{stat3Count}</div>
             </div>
         </div>
      </div>

      {/* Progress Bar */}
      {(status === 'refining' || status === 'complete') && (
        <div className="w-full h-1 bg-neural-surface rounded-full overflow-hidden mb-8 relative">
            <div 
                className={`h-full bg-gradient-to-r transition-all duration-300 ease-out ${isResearchEnabled ? 'from-blue-600 to-purple-500 shadow-[0_0_20px_rgba(59,130,246,0.8)]' : 'from-neural-violet to-neural-cyan shadow-[0_0_20px_rgba(139,92,246,0.8)]'}`}
                style={{ width: `${progress}%` }}
            >
                <div className="absolute inset-0 bg-white/40 animate-[shimmer_1.5s_infinite]"></div>
            </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0">
        
        {/* LEFT PANE: Chunk Visualizer (Sci-Fi HUD) - Lighter BG */}
        <div className="lg:col-span-4 flex flex-col gap-6">
            <div className={`glass-card rounded-2xl p-1 relative overflow-hidden flex-1 flex flex-col shadow-2xl bg-[#0A0C14] transition-colors ${isResearchEnabled ? 'border-blue-500/30' : 'border-neural-violet/30'}`}>
                
                {/* HUD Corners */}
                <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-white/20"></div>
                <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-white/20"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-white/20"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-white/20"></div>

                {/* Scanner Beam */}
                <div className="absolute inset-0 pointer-events-none z-10" style={{
                    background: status === 'refining' 
                        ? `linear-gradient(to bottom, transparent ${scanLine}%, ${isResearchEnabled ? 'rgba(59, 130, 246, 0.05)' : 'rgba(6, 182, 212, 0.05)'} ${scanLine}%, ${isResearchEnabled ? 'rgba(59, 130, 246, 0.4)' : 'rgba(6, 182, 212, 0.4)'} ${scanLine + 1}%, transparent ${scanLine + 4}%)`
                        : 'none'
                }}></div>

                <div className="bg-neural-main/60 h-full rounded-xl p-6 relative flex flex-col backdrop-blur-sm">
                    <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
                        <div className="flex items-center gap-2">
                             <ScanLine className={`w-4 h-4 ${isResearchEnabled ? 'text-blue-400' : 'text-neural-cyan'}`} />
                             <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isResearchEnabled ? 'text-blue-400' : 'text-neural-cyan'}`}>Optical Sensor</span>
                        </div>
                        {files[currentFileIndex] && (
                             <div className={`text-[10px] text-white font-mono px-2 py-0.5 rounded border ${isResearchEnabled ? 'bg-blue-500/10 border-blue-500/20' : 'bg-neural-cyan/10 border-neural-cyan/20'}`}>
                                {status === 'refining' ? `BLK_${processedChunks.toString().padStart(3, '0')}` : 'IDLE'}
                             </div>
                        )}
                    </div>

                    {/* Document Representation */}
                    <div className="opacity-90 flex-1 relative flex flex-col gap-4">
                        {status === 'idle' ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
                                <FileText className="w-16 h-16 mb-4 opacity-20" />
                                <span className="text-[10px] uppercase tracking-[0.2em] font-bold">Awaiting Data Injection</span>
                            </div>
                        ) : (
                            <>  
                                <div className="flex justify-between mb-2">
                                     <div className="text-[9px] text-slate-500 font-mono">PARSING LAYER 1</div>
                                     <div className="text-[9px] text-emerald-500 font-mono">OK</div>
                                </div>
                                <div className="h-1 bg-slate-800 rounded w-full overflow-hidden">
                                     <div className="h-full bg-slate-600 w-2/3 animate-pulse"></div>
                                </div>
                                
                                <div className="mt-4 space-y-2">
                                    <div className="h-3 bg-slate-800/50 rounded w-3/4 animate-pulse"></div>
                                    <div className="h-3 bg-slate-800/50 rounded w-full animate-pulse delay-75"></div>
                                    <div className="h-3 bg-slate-800/50 rounded w-5/6 animate-pulse delay-100"></div>
                                    <div className="h-3 bg-slate-800/50 rounded w-full animate-pulse delay-150"></div>
                                </div>
                                
                                <div className={`border rounded p-4 mt-6 relative overflow-hidden ${isResearchEnabled ? 'border-blue-500/30 bg-blue-500/5' : 'border-neural-violet/30 bg-neural-violet/5'}`}>
                                    <div className={`absolute top-0 right-0 text-white px-2 py-0.5 text-[9px] uppercase font-bold tracking-wider ${isResearchEnabled ? 'bg-blue-500' : 'bg-neural-violet'}`}>
                                        {isResearchEnabled ? 'Web Embeddings' : 'Vision Embeddings'}
                                    </div>
                                    <div className="grid grid-cols-6 gap-2 mt-4">
                                        {[...Array(18)].map((_, i) => (
                                            <div key={i} className={`h-1.5 rounded col-span-1 animate-pulse ${isResearchEnabled ? `bg-blue-500/${Math.random() > 0.5 ? '60' : '20'}` : `bg-neural-violet/${Math.random() > 0.5 ? '60' : '20'}`}`} style={{ animationDelay: `${Math.random()}s` }}></div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Terminal Log - Slightly Lighter */}
                    <div className="mt-6 h-48 bg-[#0F1117]/90 rounded border border-white/10 p-4 overflow-hidden flex flex-col shadow-inner font-mono relative">
                         <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-[#0F1117] to-transparent pointer-events-none z-10"></div>
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2 sticky top-0">
                            <Activity className="w-3 h-3" /> Architect Log
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar font-mono text-[10px] space-y-1.5" ref={scrollRef}>
                            {logs.map((log, i) => (
                                <div key={i} className={`text-slate-400/90 leading-tight border-l-2 border-transparent pl-2 break-all flex hover:text-white ${isResearchEnabled ? 'hover:border-blue-500' : 'hover:border-neural-cyan'}`}>
                                    <span className="opacity-30 mr-2">{new Date().toLocaleTimeString()}</span>
                                    {log}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* RIGHT PANE: Generated Data Stream */}
        <div className="lg:col-span-8 flex flex-col">
            <div className="mb-4 flex items-center justify-between px-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <Database className="w-3 h-3" /> Neural Output Stream
                </h3>
                {refinedData.length > 0 && <span className={`text-[10px] animate-pulse ${isResearchEnabled ? 'text-blue-400' : 'text-neural-cyan'}`}>● LIVE</span>}
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar p-2">
                {refinedData.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 border border-dashed border-white/10 rounded-2xl bg-slate-900/40">
                        {status === 'idle' ? (
                            <>
                                <Database className="w-12 h-12 mb-4 opacity-30" />
                                <p className="font-mono text-sm">System Standby. Initialize Swarm.</p>
                            </>
                        ) : (
                            <>
                                <Activity className={`w-12 h-12 mb-4 animate-pulse opacity-50 ${isResearchEnabled ? 'text-blue-400' : 'text-neural-cyan'}`} />
                                <p className="font-mono text-sm animate-pulse">Booting Cognitive Engines...</p>
                            </>
                        )}
                    </div>
                ) : (
                    refinedData.map((item, idx) => {
                        let borderColor = "";
                        let badgeBg = "";
                        let badgeText = "";
                        let badgeBorder = "";
                        let Icon = Eye;
                        let typeLabel = "FOUNDATION";

                        // Determine Colors and Labels based on type
                        if (isResearchEnabled) {
                             if (item.type === 'vision_fact') { // Core
                                borderColor = "#60a5fa"; // Blue-400
                                badgeBg = "bg-blue-500/10";
                                badgeBorder = "border-blue-500/30";
                                badgeText = "text-blue-400";
                                Icon = Eye;
                                typeLabel = "CORE FACT";
                             } else if (item.type === 'hybrid') { // Hybrid
                                borderColor = "#c084fc"; // Purple-400
                                badgeBg = "bg-purple-500/10";
                                badgeBorder = "border-purple-500/30";
                                badgeText = "text-purple-400";
                                Icon = Globe;
                                typeLabel = "HYBRID LOGIC";
                             } else if (item.type === 'agent') { // Agent
                                borderColor = "#f87171"; // Red-400
                                badgeBg = "bg-red-500/10";
                                badgeBorder = "border-red-500/30";
                                badgeText = "text-red-400";
                                Icon = Bot;
                                typeLabel = "AGENT TOOL";
                             } else {
                                // Default fallback for mixed types when standard is included
                                borderColor = "#10b981"; // Emerald
                                badgeBg = "bg-emerald-500/10";
                                badgeBorder = "border-emerald-500/30";
                                badgeText = "text-emerald-400";
                                Icon = Eye;
                                typeLabel = "STANDARD";
                             }
                        } else {
                            if (item.type === 'vision_fact') {
                                borderColor = "#10b981"; // Emerald
                                badgeBg = "bg-emerald-500/10";
                                badgeBorder = "border-emerald-500/30";
                                badgeText = "text-emerald-400";
                                Icon = Eye;
                                typeLabel = "FOUNDATION";
                            } else if (item.type === 'text_extraction') {
                                borderColor = "#6366f1"; // Indigo
                                badgeBg = "bg-indigo-500/10";
                                badgeBorder = "border-indigo-500/30";
                                badgeText = "text-indigo-400";
                                Icon = GitMerge;
                                typeLabel = "CONNECTOR";
                            } else {
                                borderColor = "#f43f5e"; // Rose
                                badgeBg = "bg-rose-500/10";
                                badgeBorder = "border-rose-500/30";
                                badgeText = "text-rose-400";
                                Icon = ShieldAlert;
                                typeLabel = "MASTER";
                            }
                        }

                        // Specific override for Mixed Mode Visualization
                        if (isResearchEnabled && (item.type === 'text_extraction' || item.type === 'adversarial')) {
                             borderColor = "#94a3b8"; // Slate for Standard Items in Research Mode
                             badgeBg = "bg-slate-500/10";
                             badgeBorder = "border-slate-500/30";
                             badgeText = "text-slate-400";
                             Icon = FileText;
                             typeLabel = "STANDARD DOC";
                        }

                        return (
                            <div 
                                key={idx} 
                                className="glass-card p-5 rounded-xl border-l-[3px] transition-all duration-500 animate-fade-in-up hover:translate-x-1 hover:bg-[#1E293B] group bg-[#111827]/60"
                                style={{ 
                                    animationDelay: '0s',
                                    borderLeftColor: borderColor
                                }}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                         <span className={`px-2 py-1 rounded text-[9px] uppercase font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,0,0,0.2)] border ${badgeBg} ${badgeBorder} ${badgeText}`}>
                                             <Icon className="w-3 h-3" /> {typeLabel}
                                         </span>
                                    </div>
                                    <span className="text-[9px] text-slate-700/50 font-mono group-hover:text-slate-600 transition-colors">
                                        UUID::{item.id}
                                    </span>
                                </div>

                                <div className="grid gap-3">
                                    <p className="text-sm font-semibold text-slate-200 leading-relaxed font-sans group-hover:text-white transition-colors">{item.instruction}</p>
                                    <div className="bg-black/30 p-3 rounded-lg border border-white/5 group-hover:border-white/10 transition-colors">
                                        <p className="text-xs text-slate-400 leading-relaxed font-mono whitespace-pre-wrap">{item.response}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
      </div>
    </div>
  );
};