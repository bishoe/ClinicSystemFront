// src/components/PermissionGuard.tsx
import React from "react";
import { useAuth } from "./AuthContext";
 
interface Props {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const PermissionGuard: React.FC<Props> = ({ permission, children, fallback = null }) => {
  const { hasPermission } = useAuth();
  return hasPermission(permission) ? <>{children}</> : <>{fallback}</>;
};

export default PermissionGuard;