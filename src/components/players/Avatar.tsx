import React from "react";

type ButtonProps = {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
};

const Avatar: React.FC<ButtonProps> = ({
  children,
  onClick,
  className = "",
}) => {
  return (
    <button
      className={`btn relative overflow-hidden bg-transparent rounded-tl-xl rounded-br-xl rounded-tr-xl ${className}`}
      onClick={onClick}
      style={{ padding: 0 }} // Remove padding to ensure the image can fill the button
    >
      <div className="absolute inset-0">
        {children} {/* Assuming children might be an <img /> element */}
      </div>
    </button>
  );
};

export default Avatar;
