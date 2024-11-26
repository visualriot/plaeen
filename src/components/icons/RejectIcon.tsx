import React from "react";

const RejectIcon = ({ className }: { className?: string }) => (
  <svg
    id="Layer_1"
    enable-background="new 0 0 512 512"
    height="512"
    viewBox="0 0 512 512"
    width="512"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <g clip-rule="evenodd" fill-rule="evenodd">
      <path
        d="m256 0c-141.2 0-256 114.8-256 256s114.8 256 256 256 256-114.8 256-256-114.8-256-256-256z"
        fill="#f34235"
      />
      <path
        d="m346.9 346.9c-6.2 6.2-16.4 6.2-22.6 0l-68.3-68.3-68.2 68.3c-6.2 6.2-16.4 6.2-22.6 0s-6.2-16.4 0-22.6l68.3-68.2-68.3-68.2c-6.2-6.2-6.2-16.4 0-22.6s16.4-6.2 22.6 0l68.2 68.2 68.2-68.2c6.2-6.2 16.4-6.2 22.6 0s6.2 16.4 0 22.6l-68.2 68.1 68.2 68.2c6.3 6.3 6.3 16.4.1 22.7z"
        fill="#fff"
      />
    </g>
  </svg>
);

export default RejectIcon;
