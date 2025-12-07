import React from "react";

type ButtonProps = {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
};

const GreenButton: React.FC<ButtonProps> = ({
  children,
  onClick,
  className = "",
  disabled = false,
}) => {
  return (
    <button
      className={`btn bg-neonGreen rounded-lg font-semiBold text-black py-3 px-6 opacity-70 hover:opacity-100 hover:scale-[98%] transition-all duration-300 ease-in-out  ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default GreenButton;
