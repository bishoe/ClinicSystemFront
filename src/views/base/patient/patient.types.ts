// ── Output Types ─────────────────────────────────────────────

export interface PatientListDto {
  patientID: number;
  fullName: string;
  gender: string;
  phoneNumber?: string;
  age: number;
  branchID?: number;
  branchName?: string;
  isActive: boolean;
  lastVisitDate?: string;
}

export interface PatientDto {
  patientID: number;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  phoneNumber?: string;
  address?: string;
  medicationAllergies?: string;
  history?: string;
  branchID?: number;
  branchName?: string;
  createdAt: string;
  isActive: boolean;
}

export interface PaginatedPatients {
  items: PatientListDto[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ── Input Types ──────────────────────────────────────────────

export interface PatientFilterInput {
  searchTerm?: string;
  gender?: string;
  branchID?: number;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
}

export interface CreatePatientInput {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phoneNumber?: string;
  address?: string;
  medicationAllergies?: string;
  history?: string;
}

export interface UpdatePatientInput {
  patientID: number;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  phoneNumber?: string;
  address?: string;
  medicationAllergies?: string;
  history?: string;
}

// ── Query/Mutation Response Types ────────────────────────────

export interface GetPatientsQuery {
  patients: PatientListDto[];
}


export interface GetPatientQuery {
  patient: PatientDto | null;
}

export interface PatientPayload {
  success: boolean;
  error?: string;
  patient?: PatientDto;
}

export interface DeletePayload {
  success: boolean;
  error?: string;
}

export interface TogglePayload {
  success: boolean;
  isActive: boolean;
  error?: string;
}

export interface CreatePatientMutation {
  createPatient: PatientPayload;
}

export interface UpdatePatientMutation {
  updatePatient: PatientPayload;
}

export interface DeletePatientMutation {
  deletePatient: DeletePayload;
}

export interface TogglePatientMutation {
  togglePatientStatus: TogglePayload;
}

// ── Auth Context (for permission check) ──────────────────────

export interface AuthUser {
  userId: number;
  username: string;
  roleId: number;
  roleName: string;
  branchID?: number;
  branchName?: string;
  permissions: string[];
}