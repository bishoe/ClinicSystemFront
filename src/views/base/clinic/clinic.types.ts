export interface Clinic {
  clinicID: number;
  clinicName: string;
  address?: string;
  phoneNumber?: string;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  createdBy?: number;
  updatedAt?: string;
  updatedBy?: number;
}

export interface ClinicPayload {
  clinic?: Clinic;
  error?: string;
}

export interface DeleteClinicPayload {
  success: boolean;
  error?: string;
}

// ─── Input Types ──────────────────────────────────────────────────────────────
export interface CreateClinicInput {
  clinicName: string;
  address?: string;
  phoneNumber?: string;
  createdBy: number;
}

export interface UpdateClinicInput {
  clinicID: number;
  clinicName?: string;
  address?: string;
  phoneNumber?: string;
  updatedBy: number;
}

export interface DeleteClinicInput {
  clinicID: number;
  deletedBy: number;
}

export interface ToggleActiveInput {
  clinicID: number;
  updatedBy: number;
}

// ─── Query / Mutation Response Wrappers ───────────────────────────────────────
export interface GetClinicsData   { clinics: Clinic[] }
export interface GetClinicData    { clinic: Clinic | null }
export interface SearchClinicsData { searchClinics: Clinic[] }

export interface CreateClinicData  { createClinic:       ClinicPayload }
export interface UpdateClinicData  { updateClinic:       ClinicPayload }
export interface DeleteClinicData  { deleteClinic:       DeleteClinicPayload }
export interface ToggleActiveData  { toggleClinicActive: ClinicPayload }
