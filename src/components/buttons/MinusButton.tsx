import React from "react";

type ButtonProps = {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
};

const MinusButton: React.FC<ButtonProps> = ({
  children,
  onClick,
  className = "",
}) => {
  return (
    <button
      className={`btn bg-pink-purple rounded-lg text-black py-1 px-1 inline-flex items-center ${className}`}
      onClick={onClick}
    >
      <svg
        className="w-4 h-4 mr-2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path d="M5 12h14"></path>
      </svg>
      {children}
    </button>
  );
};

export default MinusButton;
