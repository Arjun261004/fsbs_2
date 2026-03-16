import React from "react";
import "./MovingBorder.css";

export function MovingBorder({
  children,
  borderRadius = "20px",
  className = "",
  containerClassName = "",
  duration = 3000,
  borderClassName = "",
  ...otherProps
}) {
  return (
    <div
      className={`moving-border-container ${containerClassName}`}
      style={{
        borderRadius: borderRadius,
      }}
      {...otherProps}
    >
      <div
        className={`moving-border-background ${borderClassName}`}
        style={{
          borderRadius: borderRadius,
          animationDuration: `${duration}ms`,
        }}
      />
      <div
        className={`moving-border-content ${className}`}
        style={{
          borderRadius: `calc(${borderRadius} - 1px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
