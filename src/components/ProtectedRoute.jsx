import React from 'react';
import { useAuth } from '../services/authContext';

export default function ProtectedRoute({ allowedRoles, fallback, children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return fallback || null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="pc-card p-8 text-center">
        <h2 className="font-display text-xl font-semibold text-[#24192C]">
          Access Restricted
        </h2>
        <p className="mt-2 text-sm text-[#5C4C68]">
          Your current account role ({user.role}) does not have permission to view this
          module.
        </p>
      </div>
    );
  }

  return children;
}
