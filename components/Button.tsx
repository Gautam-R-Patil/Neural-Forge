import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'glow' | 'cosmic' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  icon,
  className = '',
  ...props 
}) => {
  const baseStyles = "relative inline-flex items-center justify-center rounded-lg font-medium transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 overflow-hidden group";
  
  const variants = {
    primary: "bg-white text-slate-950 hover:bg-slate-200 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] border border-transparent hover:-translate-y-1",
    
    secondary: "bg-neural-surface border border-neural-border text-slate-400 hover:text-white hover:border-neural-violet/50 hover:bg-neural-highlight hover:-translate-y-0.5",
    
    ghost: "bg-transparent hover:bg-white/5 text-slate-400 hover:text-white border border-transparent",
    
    glow: "bg-neural-violet text-white border border-neural-violet hover:bg-neural-darkviolet shadow-[0_0_15px_rgba(139,92,246,0.5)] hover:shadow-[0_0_25px_rgba(139,92,246,0.7)] hover:-translate-y-1",
    
    // The requested accent gradient (Violet -> Cyan)
    gradient: "bg-gradient-to-r from-neural-violet to-neural-cyan text-white border-none shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] hover:-translate-y-1 brightness-100 hover:brightness-110",

    // Premium variant using glass effect
    cosmic: "glass-card text-white shadow-[0_0_20px_rgba(139,92,246,0.2)] hover:shadow-[0_0_40px_rgba(34,211,238,0.4)] hover:border-neural-cyan/50 hover:-translate-y-1"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-8 py-4 text-base tracking-wide"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {/* Shimmer effect for premium variants */}
      {(variant === 'cosmic' || variant === 'gradient' || variant === 'glow') && (
        <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
      )}
      
      <span className="relative z-20 flex items-center">
        {icon && <span className="mr-2 group-hover:translate-x-1 transition-transform duration-300">{icon}</span>}
        {children}
      </span>
    </button>
  );
};