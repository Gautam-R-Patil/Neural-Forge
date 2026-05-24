import React from 'react';

interface LogoProps {
  className?: string;
  color?: string;
  monochrome?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = "w-8 h-8", color = "white" }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill={color}
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Realistic Claw Hammer Head (No Handle) 
        - Claw on Left
        - Striking Face on Right
        - Metal Socket extending down in middle
    */}
    <path d="M2.5 16.5C4.5 9.5 9.5 4.5 15 4.5H21.5V11.5H17L16 16H12L11 11.5C8 11.5 5 13.5 2.5 16.5Z" />
  </svg>
);