import React from "react";

export const MotionBlur: React.FC<{ px: number; vertical?: boolean; id?: string; w?: number; h?: number; children: React.ReactNode }> = ({ px, vertical = false, id = "kit3d-whip", w = 1080, h = 1920, children }) => {
  const sd = Math.max(0, px) / 2.2;
  const on = sd > 0.4;
  const over = on ? 1 + (6 * sd) / (vertical ? h : w) : 1;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, filter: on ? `url(#${id})` : undefined }}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <defs>
            <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
              <feGaussianBlur stdDeviation={vertical ? `0 ${sd.toFixed(2)}` : `${sd.toFixed(2)} 0`} edgeMode="duplicate" />
            </filter>
          </defs>
        </svg>
        <div style={{ position: "absolute", inset: 0, transform: on ? (vertical ? `scaleY(${over.toFixed(4)})` : `scaleX(${over.toFixed(4)})`) : undefined }}>
          {children}
        </div>
      </div>
    </div>
  );
};
