import React from "react";

interface IconProps {
  className?: string;
}

const baseProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.25,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  viewBox: "0 0 24 24",
  "aria-hidden": true as const,
};

export const ChatBubbleIcon: React.FC<IconProps> = ({ className = "h-6 w-6" }) => (
  <svg {...baseProps} className={className}>
    <path d="M4 5h16v11H9l-5 4V5Z" />
    <path d="M8.5 9.5h7M8.5 12.5h4.5" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = "h-5 w-5" }) => (
  <svg {...baseProps} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const SendIcon: React.FC<IconProps> = ({ className = "h-4 w-4" }) => (
  <svg {...baseProps} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const StopIcon: React.FC<IconProps> = ({ className = "h-4 w-4" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <rect x="6" y="6" width="12" height="12" />
  </svg>
);

export const CopyIcon: React.FC<IconProps> = ({ className = "h-3.5 w-3.5" }) => (
  <svg {...baseProps} className={className}>
    <rect x="9" y="9" width="11" height="11" />
    <path d="M5 15H4V4h11v1" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = "h-3.5 w-3.5" }) => (
  <svg {...baseProps} className={className}>
    <path d="M5 13l4 4L19 7" />
  </svg>
);

export const ThumbUpIcon: React.FC<IconProps> = ({ className = "h-3.5 w-3.5" }) => (
  <svg {...baseProps} className={className}>
    <path d="M7 11v9H4v-9h3Zm0 0 4-7h2l-1 6h8l-2 10H7" />
  </svg>
);

export const ThumbDownIcon: React.FC<IconProps> = ({ className = "h-3.5 w-3.5" }) => (
  <svg {...baseProps} className={className}>
    <path d="M17 13V4h3v9h-3Zm0 0-4 7h-2l1-6H4l2-10h11" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ className = "h-4 w-4" }) => (
  <svg {...baseProps} className={className}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
  </svg>
);

export const ExpandIcon: React.FC<IconProps> = ({ className = "h-4 w-4" }) => (
  <svg {...baseProps} className={className}>
    <path d="M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6" />
  </svg>
);

export const CollapseIcon: React.FC<IconProps> = ({ className = "h-4 w-4" }) => (
  <svg {...baseProps} className={className}>
    <path d="M20 10h-6V4M4 14h6v6M14 10l6-6M10 14l-6 6" />
  </svg>
);

export const RefreshIcon: React.FC<IconProps> = ({ className = "h-3.5 w-3.5" }) => (
  <svg {...baseProps} className={className}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6L20 9" />
    <path d="M20 4v5h-5" />
  </svg>
);

export const ArrowDownIcon: React.FC<IconProps> = ({ className = "h-4 w-4" }) => (
  <svg {...baseProps} className={className}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
);

export const BookIcon: React.FC<IconProps> = ({ className = "h-3.5 w-3.5" }) => (
  <svg {...baseProps} className={className}>
    <path d="M4 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4V5Z" />
    <path d="M20 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7V5Z" />
  </svg>
);
