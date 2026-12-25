import type { ReactNode } from "react";

/** Icon frame. Hovering it plays the `icon-*` animations in app/global.css. */
export const AnimatedIcon = ({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div className="animated-icon cursor-pointer select-none rounded-md flex items-center justify-center">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  </div>
);
