// types/auth.types.ts
export interface LoginPayload {
  token: string;
  user: {
    userID: number;
    username: string;
    email: string;
    fullName: string;
    branchId: string | null;   // null = Admin فوق كل الفروع
    employeeId: string | null;
    roleId: string;
    permissions: string[];
  };
}

export interface AuthState {
  token: string | null;
  user: LoginPayload["user"] | null;
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  isAdmin: () => boolean;
}

// ثوابت الـ Permissions — نفس اللي في الباك اند
export const Permissions = {
  Users: {
    View:   "Users.View",
    Create: "Users.Create",
    Update: "Users.Update",
    Delete: "Users.Delete",
  },
  Appointments: {
    View:   "Appointments.View",
    Create: "Appointments.Create",
    Update: "Appointments.Update",
    Delete: "Appointments.Delete",
  },
  MedicalRecords: {
    View:   "MedicalRecords.View",
    Create: "MedicalRecords.Create",
  },
  Invoices: {
    View:   "Invoices.View",
    Create: "Invoices.Create",
  },
} as const;