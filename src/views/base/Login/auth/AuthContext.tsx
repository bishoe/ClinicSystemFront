 
// import { useApolloClient, gql } from "@apollo/client";
// import { createContext, useContext, useState, useCallback, useMemo, useEffect  } from "react";
// import React from 'react'
 
// const GET_MY_PERMISSIONS = gql`
//   query GetMyPermissions {
//     myPermissions
//   }
// `;

// interface User {
//   userID: number;
//   username: string;
//   email: string;
//   fullName: string;
//   branchId: number | null;
//   employeeId: number | null;
//   roleId: number | null;
//   // ← شيلنا permissions من هنا
// }

// interface AuthContextType {
//   user: User | null;
//   permissions: string[];
//   isAuthenticated: boolean;
//   login: (user: User) => void;
//   logout: () => void;
//   hasPermission: (permission: string) => boolean;
//   isAdmin: () => boolean;
// }

// const AuthContext = createContext<AuthContextType | null>(null);

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(() => {
//     const saved = sessionStorage.getItem("user");
//     return saved ? JSON.parse(saved) : null;
//   });

//   const [permissions, setPermissions] = useState<string[]>(() => {
//     const saved = sessionStorage.getItem("permissions");
//     return saved ? JSON.parse(saved) : [];
//   });

//   const apolloClient = useApolloClient();

//   // جيب الـ permissions من الـ DB عند كل login أو refresh
//  const fetchPermissions = useCallback(async () => {
//   console.log("🔄 fetching permissions...");
//   try {
//     const { data } = await apolloClient.query({
//       query: GET_MY_PERMISSIONS,
//       fetchPolicy: "network-only",
//     });
//     console.log("✅ permissions:", data);
//     const perms: string[] = data?.myPermissions ?? [];
//     setPermissions(perms);
//     sessionStorage.setItem("permissions", JSON.stringify(perms));
//   } catch(err) {
//     console.error("❌ permissions error:", err);
//     setPermissions([]);
//   }
// }, [apolloClient]); 

//   // لما في user محفوظ في sessionStorage، جيب الـ permissions
//   useEffect(() => {
//     if (user) {
//       fetchPermissions();
//     }
//   }, [user, fetchPermissions]);

//   const login = useCallback(async (userData: User) => {
//     sessionStorage.setItem("user", JSON.stringify(userData));
//     setUser(userData);
//     // الـ permissions هتتجيب أوتوماتيك من الـ useEffect
//   }, []);

//   const logout = useCallback(async () => {
//     await fetch("http://localhost:11787/graphql", {
//       method: "POST",
//       credentials: "include",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ query: "mutation { logout }" }),
//     }).catch(() => {});
//     sessionStorage.clear();
//     setUser(null);
//     setPermissions([]);
//     window.location.href = "/#/login";
//   }, []);

//   const hasPermission = useCallback(
//     (permission: string) => permissions.includes(permission),
//     [permissions]
//   );

//   const isAdmin = useCallback(() => !user?.branchId, [user]);

//   const value = useMemo(
//     () => ({ user, permissions, isAuthenticated: !!user, login, logout, hasPermission, isAdmin }),
//     [user, permissions, login, logout, hasPermission, isAdmin]
//   );

//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// };

// export const useAuth = () => {
//   const ctx = useContext(AuthContext);
//   if (!ctx) throw new Error("useAuth must be inside AuthProvider");
//   return ctx;
// }; 
import { useApolloClient, gql } from "@apollo/client";
import { createContext, useContext, useState, useCallback, useMemo, useEffect  } from "react";
import React from 'react'
 
const GET_MY_PERMISSIONS = gql`
  query GetMyPermissions {
    myPermissions
  }
`;

interface User {
  userID: number;
  username: string;
  email: string;
  fullName: string;
  branchId: number | null;
  employeeId: number | null;
  roleId: number | null;
  // ← شيلنا permissions من هنا
}

interface AuthContextType {
  user: User | null;
  permissions: string[];
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [permissions, setPermissions] = useState<string[]>(() => {
    const saved = sessionStorage.getItem("permissions");
    return saved ? JSON.parse(saved) : [];
  });

  const apolloClient = useApolloClient();

  // جيب الـ permissions من الـ DB عند كل login أو refresh
 const fetchPermissions = useCallback(async () => {
  console.log("🔄 fetching permissions...");
  try {
    const { data } = await apolloClient.query({
      query: GET_MY_PERMISSIONS,
      fetchPolicy: "network-only",
    });
    console.log("✅ permissions:", data);
    const perms: string[] = data?.myPermissions ?? [];
    setPermissions(perms);
    sessionStorage.setItem("permissions", JSON.stringify(perms));
  } catch(err) {
    console.error("❌ permissions error:", err);
    setPermissions([]);
  }
}, [apolloClient]); 

  // لما في user محفوظ في sessionStorage، جيب الـ permissions
  useEffect(() => {
    if (user) {
      fetchPermissions();
    }
  }, [user, fetchPermissions]);

  const login = useCallback(async (userData: User) => {
    sessionStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    // الـ permissions هتتجيب أوتوماتيك من الـ useEffect
  }, []);

  const logout = useCallback(async () => {
    await fetch("http://localhost:11787/graphql", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "mutation { logout }" }),
    }).catch(() => {});
    sessionStorage.clear();
    setUser(null);
    setPermissions([]);
    window.location.href = "/#/login";
  }, []);

  const hasPermission = useCallback(
    (permission: string) => permissions.includes(permission),
    [permissions]
  );

  const isAdmin = useCallback(() => !user?.branchId, [user]);

  const value = useMemo(
    () => ({ user, permissions, isAuthenticated: !!user, login, logout, hasPermission, isAdmin }),
    [user, permissions, login, logout, hasPermission, isAdmin]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};