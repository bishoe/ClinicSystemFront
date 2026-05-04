import { gql } from "@apollo/client";

// استخدام Bootstrap و Font Awesome
export const ROLES_QUERY = gql`
  query GetRoles {
    roles {
      RoleId
      name
      isActive
    }
  }
`;

 
 
// جلب جميع الأدوار
export const GET_ROLES = gql`
  query GetRoles {
    roles {
      RoleId
      name
      isActive
    }
  }
`;

// إضافة دور جديد
export const CREATE_ROLE = gql`
  mutation CreateRole($name: String!) {
    createRole(name: $name) {
      RoleId
      name
    }
  }
`;

// تحديث دور
export const UPDATE_ROLE = gql`
  mutation UpdateRole($id: Int!, $name: String, $isActive: Boolean) {
    updateRole(id: $id, name: $name, isActive: $isActive) {
      RoleId
      name
      isActive
    }
  }
`;

// حذف دور (Soft Delete كما هو في السيرفر)
export const DELETE_ROLE = gql`
  mutation DeleteRole($id: Int!) {
    deleteRole(id: $id)
  }
`;