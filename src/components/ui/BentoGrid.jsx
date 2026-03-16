import React from "react";
import "./BentoGrid.css";

export const BentoGrid = ({
  className,
  children,
}) => {
  return (
    <div className={`bento-grid ${className}`}>
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
}) => {
  return (
    <div className={`bento-grid-item glass-card ${className}`}>
      {header}
      <div className="bento-info">
        {icon}
        <div className="bento-title">
          {title}
        </div>
        <div className="bento-description">
          {description}
        </div>
      </div>
    </div>
  );
};
