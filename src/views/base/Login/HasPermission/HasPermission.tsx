// components/HasPermission.tsx
import React from 'react';

interface Props {
  permission: string;
  children: React.ReactNode;
}

const HasPermission: React.FC<Props> = ({ permission, children }) => {
  // بنجيب الصلاحيات اللي حفظناها وقت اللوجن
  const userPermissions: string[] = JSON.parse(localStorage.getItem('permissions') || '[]');
  
  if (!userPermissions.includes(permission)) {
    return null; // لو معندوش الصلاحية مش هنعرض حاجة
  }

  return <>{children}</>;
};

export default HasPermission;