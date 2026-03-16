import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./HoverEffect.css";

export const HoverEffect = ({
  items,
  className,
}) => {
  let [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <div className={`hover-effect-grid ${className}`}>
      {items.map((item, idx) => (
        <Link
          to={item?.link}
          key={item?.link}
          className="hover-card-link"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {hoveredIndex === idx && (
            <div className="hover-active-bg" />
          )}
          <div className="hover-card glass-card">
            <div className="hover-card-content">
              <div className="hover-card-icon">
                {item.icon}
              </div>
              <div className="hover-card-title">{item.title}</div>
              <div className="hover-card-description">
                {item.description}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};
