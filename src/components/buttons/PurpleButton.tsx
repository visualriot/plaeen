import React from "react";

type ButtonProps = {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
};

const PurpleButton: React.FC<ButtonProps> = ({
  children,
  onClick,
  className = "",
}) => {
  return (
    <button
      className={`btn bg-lightPurple bg-opacity-70 hover:bg-opacity-90 hover:scale-95 rounded-lg text-black py-2 px-4 transition-all duration-300 ease-in-out ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default PurpleButton;
