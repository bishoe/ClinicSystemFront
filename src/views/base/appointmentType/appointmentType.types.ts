// ─── Entity ───────────────────────────────────────────────────────────────────
export interface AppointmentType {
  appointmentTypeID: number;
  typeName: string;
  defaultDurationMinutes: number;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  createdBy?: number;
  updatedAt?: string;
  updatedBy?: number;
}

// ─── Payloads ─────────────────────────────────────────────────────────────────
export interface AppointmentTypePayload {
  appointmentType?: AppointmentType;
  error?: string;
}
export interface DeleteAppointmentTypePayload {
  success: boolean;
  error?: string;
}

// ─── Inputs ───────────────────────────────────────────────────────────────────
export interface CreateAppointmentTypeInput {
  typeName: string;
  defaultDurationMinutes: number;
  createdBy: number;
}
export interface UpdateAppointmentTypeInput {
  appointmentTypeID: number;
  typeName?: string;
  defaultDurationMinutes?: number;
  updatedBy: number;
}
export interface DeleteAppointmentTypeInput {
  appointmentTypeID: number;
  deletedBy: number;
}
export interface ToggleAppointmentTypeActiveInput {
  appointmentTypeID: number;
  updatedBy: number;
}

// ─── Query / Mutation wrappers ────────────────────────────────────────────────
export interface GetAppointmentTypesData   { appointmentTypes: AppointmentType[] }
export interface GetAppointmentTypeData    { appointmentType: AppointmentType | null }
export interface SearchAppointmentTypesData { searchAppointmentTypes: AppointmentType[] }
export interface CreateAppointmentTypeData  { createAppointmentType: AppointmentTypePayload }
export interface UpdateAppointmentTypeData  { updateAppointmentType: AppointmentTypePayload }
export interface DeleteAppointmentTypeData  { deleteAppointmentType: DeleteAppointmentTypePayload }
export interface ToggleAppointmentTypeData  { toggleAppointmentTypeActive: AppointmentTypePayload }
