import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="container page">
        <div className="panel">جاري التحقق من الجلسة...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="container page">
        <div className="alert alert-error">
          <strong>403 — وصول غير مصرح به:</strong> هذه الصفحة مخصصة لأدوار ({allowedRoles.join(', ')}) فقط.
          التحقق من الصلاحيات مفروض أيضاً على مستوى الخادم الخلفي (Backend).
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
