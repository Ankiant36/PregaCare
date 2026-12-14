import React from 'react';

export default function MetricTile({ label, value, detail, action }) {
  return (
    <div className="pc-card p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-[#7D6D89]">{label}</p>
        {action || null}
      </div>
      <div>
        <p className="font-mono-nums text-2xl font-semibold tracking-tight text-[#24192C]">
          {value}
        </p>
        {detail ? (
          <p className="mt-1 text-xs text-[#5C4C68] leading-snug">{detail}</p>
        ) : null}
      </div>
    </div>
  );
}
