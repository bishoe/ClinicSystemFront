 import React, { Suspense } from "react";
import { CSpinner } from "@coreui/react";

import { useAuth } from './views/base/Login/auth/AuthContext'
interface Props {
  element: React.ElementType;
  permission?: string;
}

const AppRoute: React.FC<Props> = ({ element: Element, permission }) => {
  const { hasPermission, user, isAuthenticated } = useAuth();
  
  console.log("=== AppRoute ===");
  //console.log("user:", user);
  console.log("isAuthenticated:", isAuthenticated);
  console.log("permission:", permission);
  console.log("hasPermission result:", permission ? hasPermission(permission) : "none");
  console.log("================");
   if (permission && !hasPermission(permission)) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <i className="fas fa-ban fa-3x text-danger mb-3" />
        <h5 className="text-danger">ليس لديك صلاحية للوصول لهذه الصفحة</h5>
      </div>
    );
  }
 
  return (
    <Suspense fallback={<CSpinner color="primary" />}>
      <Element />
    </Suspense>
  );
};

export default AppRoute;