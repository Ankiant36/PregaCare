import React from 'react';

export default function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="pc-card px-6 py-10 text-center">
      <h3 className="font-display text-lg font-semibold text-[#24192C]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#5C4C68] leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction ? (
        <div className="mt-5">
          <button type="button" onClick={onAction} className="pc-btn-primary">
            {actionLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
