import React from 'react';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  className?: string;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  onClick, 
  children, 
  variant = 'primary', 
  disabled = false, 
  className = '',
  fullWidth = false
}) => {
  const baseStyles = "py-4 px-6 rounded-xl font-bold text-lg transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none shadow-lg";
  
  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/30",
    secondary: "bg-gray-700 hover:bg-gray-600 text-white shadow-black/20",
    danger: "bg-red-600 hover:bg-red-500 text-white shadow-red-500/30",
    ghost: "bg-transparent hover:bg-gray-800 text-gray-300 shadow-none border-2 border-gray-700"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  );
};