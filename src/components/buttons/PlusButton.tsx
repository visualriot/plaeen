import React from "react";

interface PlusButtonProps {
  isOpen: boolean;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

const PlusButton: React.FC<PlusButtonProps> = ({
  isOpen,
  onClick,
  className,
}) => {
  return (
    <button
      onClick={onClick}
      className={`bg-pink-purple rounded-lg flex items-center justify-center w-10 h-10 ${className}`}
    >
      <span className="text-plum text-[38px] font-light flex items-center justify-center leading-none mb-3">
        {isOpen ? "−" : "+"}
      </span>
    </button>
  );
};

export default PlusButton;
