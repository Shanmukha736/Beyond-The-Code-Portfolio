import { forwardRef } from "react";

export const Milestone = forwardRef(function Milestone(
  {
    id,
    number,
    label,
    x,
    y,
    stemHeight = 32,
    fontSize = 24,
    pinRadius = 3.2,
    labelOffsetY = -12,
    onSelect,
    onHoverChange,
  },
  ref
) {
  const topY = y - stemHeight;
  const labelY = topY + labelOffsetY;

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect?.(id);
    }
  };

  return (
    <g
      ref={ref}
      className="milestone-node is-upcoming"
      role="button"
      tabIndex={0}
      aria-label={`${number} ${label}`}
      onClick={() => onSelect?.(id)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHoverChange?.(id)}
      onMouseLeave={() => onHoverChange?.(null)}
      onFocus={() => onHoverChange?.(id)}
      onBlur={() => onHoverChange?.(null)}
    >
      {/* Generous invisible hit area for effortless click & hover */}
      <rect
        x={x - 58}
        y={labelY - 22}
        width={116}
        height={stemHeight + 48}
        fill="transparent"
      />

      {/* Anchor contact glow seated directly on the exact SVG path point */}
      <circle
        cx={x}
        cy={y}
        r="14"
        fill="url(#milestoneContactGlow)"
        className="milestone-node__flare"
      />
      <circle
        cx={x}
        cy={y}
        r="3"
        fill="#ffffff"
        className="milestone-node__anchor"
      />

      {/* Thin vertical connector stem originating from the path */}
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={topY}
        stroke="#ffffff"
        strokeWidth="1.05"
        className="milestone-node__stem"
      />

      {/* Glowing pinhead dot at stem endpoint */}
      <circle
        cx={x}
        cy={topY}
        r={pinRadius}
        fill="#ffffff"
        filter="url(#pinGlow)"
        className="milestone-node__dot"
      />

      {/* Editorial white serif label */}
      <text
        x={x}
        y={labelY}
        textAnchor="middle"
        className="milestone-node__label"
        style={{ fontSize: `${fontSize}px` }}
      >
        {label}
      </text>
    </g>
  );
});
