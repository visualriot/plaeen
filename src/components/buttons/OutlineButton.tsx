import React from "react";
import { Button } from "@nextui-org/react";

type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  onPress?: () => void;
  className?: string;
  color?: string;
  hoverColor?: string;
};

const OutlineButton: React.FC<ButtonProps> = ({
  children,
  onClick,
  onPress,
  className = "",
  color = "lightGrey",
  hoverColor = "lightPurple",
}) => {
  const borderColor = `border-${color}`;
  const hoverBorderColor = `hover:border-${hoverColor}`;
  const textColor = `text-${color}`;
  const hoverTextColor = `hover:text-${hoverColor}`;

  return (
    <Button
      className={`btn bg-transparent ${borderColor} ${hoverBorderColor} ${textColor} ${hoverTextColor} border-2 rounded-lg h-12 pb-1 px-3 ease-in-out duration-300 ${className}`}
      onClick={onClick}
      onPress={onPress}
    >
      {children}
    </Button>
  );
};

export default OutlineButton;
