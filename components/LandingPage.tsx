import React, { useRef, useState, useEffect } from 'react';
import { Zap, Database, Brain, Lock, ChevronRight, Play, Cpu, Server, ShieldCheck, Activity, Layers, Code2 } from 'lucide-react';
import { Button } from './Button';
import { Logo } from './Logo';

// --- UTILS ---
const CYBER_CHARS = "ABCDEF0123456789";
const ScrambleText: React.FC<{ text: string, className?: string, scrambleSpeed?: number }> = ({ text, className, scrambleSpeed = 40 }) => {
  const [display, setDisplay] = useState(text);
  const intervalRef = useRef<number | null>(null);

  const startScramble = () => {
    let iteration = 0;
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      setDisplay(prev => 
        text.split("").map((char, index) => {
            if (index < iteration) return text[index];
            return CYBER_CHARS[Math.floor(Math.random() * CYBER_CHARS.length)];
        }).join("")
      );
      if (iteration >= text.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setDisplay(text);
      }
      iteration += 1 / 2;
    }, scrambleSpeed);
  };

  return (
    <span className={`cursor-default inline-block ${className}`} onMouseEnter={startScramble}>
      {display}
    </span>
  );
};

// --- 3D HORIZON ENGINE (The "Wavy Thing") ---
const HorizonEngine: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    // Config
    const fov = 300;
    const viewDist = 120;
    const gridRows = 30; 
    const gridCols = 40;
    const gridSpacing = 60;
    
    let offsetZ = 0;
    let time = 0;
    
    let mouse = { x: width / 2, y: height / 2 };
    let targetMouse = { x: width / 2, y: height / 2 };

    // Pre-calc grid points
    const points: {x: number, y: number, z: number}[] = [];
    for (let z = 0; z < gridRows; z++) {
        for (let x = 0; x < gridCols; x++) {
            points.push({
                x: (x - gridCols / 2) * gridSpacing,
                y: 0,
                z: z * gridSpacing
            });
        }
    }

    const onMouseMove = (e: MouseEvent) => {
        targetMouse.x = e.clientX;
        targetMouse.y = e.clientY;
    };
    window.addEventListener('mousemove', onMouseMove);
    
    const handleResize = () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let frameId: number;

    const render = () => {
        // Smooth mouse
        mouse.x += (targetMouse.x - mouse.x) * 0.05;
        mouse.y += (targetMouse.y - mouse.y) * 0.05;

        // Clear
        ctx.fillStyle = '#03050E';
        ctx.fillRect(0, 0, width, height);

        // Horizon Glow
        const gradient = ctx.createLinearGradient(0, 0, 0, height * 0.6);
        gradient.addColorStop(0, '#06b6d405'); // Cyan tint
        gradient.addColorStop(1, '#03050E');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        offsetZ -= 1.5; // Speed
        time += 0.02;

        if (offsetZ <= -gridSpacing) offsetZ += gridSpacing;

        // Interactive Gravity Factors
        const interactionZ = 400;
        const radius = 600;
        const centerX = width / 2;
        const centerY = height / 2 + 50; // Shift down slightly

        for (let z = 0; z < gridRows; z++) {
            const rowZ = z * gridSpacing + offsetZ;
            if (rowZ < -fov) continue;

            const depth = viewDist + rowZ;
            if (depth <= 0) continue;
            const scale = fov / depth;
            
            // Fog
            const alpha = Math.max(0, Math.min(1, 1 - (rowZ / (gridRows * gridSpacing * 0.9))));
            if (alpha < 0.02) continue;

            ctx.beginPath();
            let started = false;

            for (let x = 0; x < gridCols; x++) {
                const pointIndex = z * gridCols + x;
                const p = points[pointIndex]; 

                // Terrain Wave
                const waveX = Math.sin((p.x * 0.005) + time) * 30;
                const waveZ = Math.cos((p.z * 0.005) + time) * 30;
                let elevation = waveX + waveZ;

                // Mouse Uplift
                const mouseWorldX = (mouse.x - centerX) * (depth / fov);
                const dx = p.x - mouseWorldX;
                const dz = rowZ - interactionZ;
                
                // Optimized distance check
                if (Math.abs(dx) < radius && Math.abs(dz) < radius) {
                     const dist = Math.sqrt(dx * dx + dz * dz);
                     if (dist < radius) {
                         const force = Math.cos((dist / radius) * (Math.PI / 2));
                         elevation -= force * 120; 
                     }
                }

                // Project
                const y3d = 100 + elevation; 
                const px = (p.x * scale) + centerX;
                const py = (y3d * scale) + centerY;

                if (!started) {
                    ctx.moveTo(px, py);
                    started = true;
                } else {
                    ctx.lineTo(px, py);
                }
            }

            // Stroke
            ctx.strokeStyle = `rgba(124, 58, 237, ${alpha * 0.5})`; // Violet base
            ctx.lineWidth = 1;
            ctx.stroke();
            
            // Add Cyan Highlights on peaks
            // (Simplified by just overlaying a cyan line with lower opacity)
            ctx.strokeStyle = `rgba(6, 182, 212, ${alpha * 0.2})`; 
            ctx.stroke();
        }

        frameId = requestAnimationFrame(render);
    };

    render();

    return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(frameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full block z-0" />;
};

// --- REFINERY PROCESS VISUALIZER (Bottom Animation) ---
const RefineryVisualizer: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
  
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
  
      let width = canvas.width = canvas.offsetWidth;
      let height = canvas.height = canvas.offsetHeight;
      
      const particles: any[] = [];
      const PARTICLE_COUNT = 60;
      const CORE_X = width * 0.5;
      const CORE_Y = height * 0.5;
      
      // Init Particles
      for(let i=0; i<PARTICLE_COUNT; i++) {
          particles.push({
              x: Math.random() * width,
              y: Math.random() * height,
              speed: Math.random() * 2 + 1,
              state: 'raw', // raw, processing, refined
              size: Math.random() * 2 + 1
          });
      }
      
      let time = 0;
  
      const render = () => {
          ctx.clearRect(0, 0, width, height);
          time += 0.05;
          
          // Draw Core (The Refinery)
          ctx.save();
          ctx.translate(CORE_X, CORE_Y);
          
          // Outer Ring
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(124, 58, 237, 0.3)';
          ctx.lineWidth = 1;
          ctx.ellipse(0, 0, 40, 100, time * 0.5, 0, Math.PI * 2);
          ctx.stroke();
          
          // Inner Ring
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.5)';
          ctx.ellipse(0, 0, 30, 80, -time * 0.8, 0, Math.PI * 2);
          ctx.stroke();
          
          // Core Glow
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
          grad.addColorStop(0, 'rgba(124, 58, 237, 0.2)');
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fill();
          
          ctx.restore();
          
          // Draw Particles
          particles.forEach(p => {
              // Logic: Particles move towards center, then shoot out right
              
              if (p.state === 'raw') {
                  // Move towards core
                  const dx = CORE_X - p.x;
                  const dy = CORE_Y - p.y;
                  const dist = Math.sqrt(dx*dx + dy*dy);
                  
                  if (dist < 20) {
                      p.state = 'refined';
                      p.x = CORE_X;
                      p.y = CORE_Y;
                  } else {
                      p.x += (dx / dist) * p.speed * 2;
                      p.y += (dy / dist) * p.speed * 2;
                      
                      // Chaos wiggle
                      p.y += Math.sin(time + p.x) * 0.5;
                  }
                  
                  // NEW RAW DATA STYLE: Dark Neon Violet (Visible but separate from Refined)
                  ctx.shadowBlur = 8;
                  ctx.shadowColor = 'rgba(124, 58, 237, 0.6)'; // Violet Glow
                  ctx.fillStyle = '#8b5cf6'; // Violet-500
              } else {
                  // Refined: Shoot right in a beam
                  p.x += p.speed * 3;
                  // Converge Y to center line
                  p.y += (CORE_Y - p.y) * 0.1;
                  
                  // NEON GLOW EFFECT (POPPIER)
                  ctx.shadowBlur = 25; // Increased glow
                  ctx.shadowColor = '#06b6d4'; // Cyan Glow
                  ctx.fillStyle = '#ffffff'; // White core for max brightness
                  
                  // Reset if off screen
                  if (p.x > width) {
                      p.x = 0; // Reset to left
                      p.y = Math.random() * height;
                      p.state = 'raw';
                  }
              }
              
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
              ctx.shadowBlur = 0; // Reset for other elements
          });
          
          requestAnimationFrame(render);
      };
      
      render();
      
      const handleResize = () => {
         if(!canvasRef.current) return;
         width = canvasRef.current.width = canvasRef.current.offsetWidth;
         height = canvasRef.current.height = canvasRef.current.offsetHeight;
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
  
    }, []);
  
    return <canvas ref={canvasRef} className="w-full h-full" />;
};


// --- MAIN LANDING COMPONENT ---

interface LandingPageProps {
  onLaunch: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunch }) => {
  return (
    <div className="h-full bg-[#03050E] text-white relative overflow-y-auto overflow-x-hidden font-sans selection:bg-neural-cyan/30 custom-scrollbar">
      
      {/* 3D Engine Layer */}
      <HorizonEngine />
      
      {/* Vignette Overlay for readability */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,transparent_0%,#03050E_95%)] z-0"></div>

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* Navbar */}
        <nav className="w-full max-w-7xl mx-auto px-6 py-8 flex items-center justify-between animate-fade-in-down">
            <div className="flex items-center gap-3 group cursor-pointer">
                {/* Updated Logo with simple premium container */}
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md group-hover:border-neural-cyan/50 transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.5)] overflow-hidden relative">
                    <div className="absolute inset-0 bg-neural-cyan/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <Logo className="w-6 h-6" />
                </div>
                <div className="text-xl font-bold tracking-tight text-white flex gap-1">
                    NEURAL<span className="text-neural-cyan">.</span>
                </div>
            </div>

            <div className="hidden md:flex items-center gap-1 bg-white/5 rounded-full p-1 border border-white/5 backdrop-blur-md">
                {['Technology', 'Enterprise', 'Security', 'Pricing'].map((item) => (
                    <a key={item} href="#" className="px-5 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-all">
                        {item}
                    </a>
                ))}
            </div>

            <div className="flex items-center gap-6">
                <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors hidden sm:block">Sign In</a>
                <Button variant="primary" onClick={onLaunch} className="rounded-full px-6 h-10 text-sm font-semibold hover:scale-105 active:scale-95 transition-transform">
                    Launch Forge
                </Button>
            </div>
        </nav>

        {/* Hero Section */}
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-16 pb-32">
            
            {/* Main Heading */}
            {/* Added heavy padding (pb-10 pr-6) to fix 'e' clipping in Private Intelligence */}
            <h1 className="max-w-6xl text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter text-white mb-8 leading-tight perspective-1000 cursor-default">
                <span className="block animate-fade-in-up transition-all duration-500 hover:scale-[1.01]" style={{ animationDelay: '0.1s' }}>Architecting</span> 
                
                <span className="block pb-10 pr-6 text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40 animate-fade-in-up transition-all duration-500 hover:scale-[1.01] delay-75" style={{ animationDelay: '0.2s' }}>
                    Private Intelligence
                </span>
            </h1>

            {/* Sub-headline */}
            <div className="max-w-3xl mx-auto mb-12 animate-fade-in-up delay-300 flex flex-col items-center gap-6">
                <p className="text-lg md:text-xl text-slate-400 leading-relaxed transition-all duration-500 hover:text-slate-200 hover:scale-[1.01] cursor-default">
                    General models are mediocre experts. Transform your raw data into a 
                    <br className="hidden md:block"/>
                    <span className="text-white font-medium"> Local Specialist Model</span> in under 10 minutes.
                </p>
                
                {/* Security Pills */}
                <div className="flex flex-wrap justify-center gap-4 mt-2">
                     <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-neural-border bg-neural-surface/50 backdrop-blur text-xs font-mono text-slate-300 transition-all duration-300 hover:border-neural-cyan/50 hover:bg-neural-cyan/5 hover:text-neural-cyan hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:-translate-y-1 cursor-default">
                        <Lock className="w-3 h-3 text-neural-cyan" /> MILITARY-GRADE ENCRYPTION
                     </div>
                     <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-neural-border bg-neural-surface/50 backdrop-blur text-xs font-mono text-slate-300 transition-all duration-300 hover:border-neural-violet/50 hover:bg-neural-violet/5 hover:text-neural-violet hover:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:-translate-y-1 cursor-default">
                        <Server className="w-3 h-3 text-neural-violet" /> ZERO-RETENTION POLICY
                     </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-5 animate-fade-in-up delay-500 w-full sm:w-auto relative z-20">
                <Button 
                    variant="gradient" 
                    size="lg" 
                    onClick={onLaunch}
                    className="h-16 px-10 rounded-full text-lg w-full sm:w-auto shadow-[0_0_50px_rgba(124,58,237,0.3)] hover:shadow-[0_0_80px_rgba(6,182,212,0.4)] transition-all duration-500 group"
                    icon={<Zap className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />}
                >
                    Start Forging
                </Button>
                <Button 
                    variant="cosmic" 
                    size="lg" 
                    className="h-16 px-10 rounded-full text-lg w-full sm:w-auto border border-white/10 hover:bg-white/5"
                    icon={<Play className="w-5 h-5 fill-current" />}
                >
                    See The Process
                </Button>
            </div>

             {/* PROCESS VISUALIZATION SECTION (Moved Up) */}
             <div className="mt-32 w-full max-w-6xl animate-fade-in-up delay-[0.7s] border-t border-white/5 pt-20">
                 <div className="mb-10 text-center">
                     <span className="text-xs font-mono uppercase tracking-[0.3em] text-neural-cyan/80 mb-2 block">The Forging Pipeline</span>
                     {/* Applied requested subtle animation */}
                     <h2 className="text-3xl font-bold text-white transition-all duration-500 hover:text-slate-200 hover:scale-[1.01] cursor-default inline-block">
                         From Chaos to Crystal
                     </h2>
                 </div>
                 
                 <div className="w-full h-[400px] relative rounded-3xl overflow-hidden border border-white/10 bg-black/40 shadow-2xl group">
                     <div className="absolute inset-0 z-0">
                         <RefineryVisualizer />
                     </div>
                     
                     {/* Overlay Labels with requested animation */}
                     <div className="absolute inset-0 z-10 flex justify-between items-center px-10 md:px-20 pointer-events-none">
                         <div className="text-center transition-all duration-500 hover:scale-110 pointer-events-auto cursor-default">
                             <div className="w-3 h-3 bg-neural-violet rounded-full mx-auto mb-2 animate-pulse shadow-[0_0_15px_#8b5cf6]"></div>
                             <div className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-colors">Raw Data</div>
                         </div>
                         <div className="text-center transition-all duration-500 hover:scale-110 pointer-events-auto cursor-default">
                              <div className="w-3 h-3 bg-white rounded-full mx-auto mb-2 shadow-[0_0_20px_#22d3ee] animate-pulse"></div>
                             <div className="text-xs font-bold text-neural-cyan uppercase tracking-widest hover:text-white transition-colors">Specialist Model</div>
                         </div>
                     </div>
                 </div>
            </div>

            {/* Feature Cards (Moved Down) */}
            <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl w-full animate-fade-in-up delay-[0.9s] px-4 text-left">
                {[
                    {
                        icon: Database,
                        title: "The Gold Refinery",
                        desc: "Visual-parsing pipeline extracting logic from PDFs, Charts, and Excel.",
                        color: "text-emerald-400"
                    },
                    {
                        icon: Brain,
                        title: "Hybrid Architecture",
                        desc: "Merges Llama-3 reasoning with your proprietary LoRA weights.",
                        color: "text-neural-violet"
                    },
                    {
                        icon: Activity,
                        title: "Serverless Forge",
                        desc: "Zero idle costs. Spin up H100 clusters only when you train.",
                        color: "text-neural-cyan"
                    }
                ].map((f, i) => (
                    <div 
                        key={i} 
                        className="group p-8 rounded-2xl bg-[#0B0E1E]/60 backdrop-blur-md border border-white/5 hover:bg-[#15182B]/80 transition-all duration-500 hover:-translate-y-2 hover:border-white/10 shadow-lg"
                    >
                        <div className="mb-6 inline-flex p-3 rounded-xl bg-white/5 border border-white/5 shadow-inner group-hover:scale-110 transition-transform duration-500">
                            <f.icon className={`w-6 h-6 ${f.color}`} />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2 group-hover:text-neural-cyan transition-colors">
                            {f.title}
                        </h3>
                        <p className="text-slate-500 leading-relaxed text-sm group-hover:text-slate-400 transition-colors">
                            {f.desc}
                        </p>
                    </div>
                ))}
            </div>

        </div>

        {/* Footer / Status Bar */}
        <div className="w-full bg-[#03050E]/90 backdrop-blur-md border-t border-white/5 py-4 px-6 flex flex-col md:flex-row items-center justify-between text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            <div className="flex items-center gap-6">
                 <span>&copy; 2025 NEURAL INC.</span>
                 <a href="#" className="hover:text-white transition-colors">Privacy</a>
                 <a href="#" className="hover:text-white transition-colors">Terms</a>
            </div>
            <div className="flex items-center gap-2 mt-4 md:mt-0 text-neural-cyan/80">
                 <span>Neural Adapter v2.1 Live</span>
                 <div className="w-2 h-2 rounded-full bg-neural-cyan animate-pulse"></div>
            </div>
        </div>

      </div>
    </div>
  );
};