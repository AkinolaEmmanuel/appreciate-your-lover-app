import React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "" }) => {
  return (
    <div className={`${className}`}>
      <img 
        src="/appreciate_bg-clean.png" 
        alt="Appreciate Logo" 
        className="h-fit w-fit object-cover" 
      />
    </div>
  );
};
