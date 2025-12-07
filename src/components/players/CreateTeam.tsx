import React from "react";

type ButtonProps = {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
};

const CreateTeam: React.FC<ButtonProps> = ({
  children,
  onClick,
  className = "",
}) => {
  return (
    <button
      className={`btn bg-violet text-white rounded-tl-xl rounded-br-xl rounded-tr-xl inline-flex items-center ${className}`}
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
        <path d="M12 5v14m7-7H5"></path>
      </svg>
      {children}
    </button>
  );
};

export default CreateTeam;
