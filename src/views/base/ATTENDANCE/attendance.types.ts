export interface Attendance {
  attendanceID: number;
  employeeID: number;
  clockIn: string;
  clockOut?: string | null;
  notes?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface AttendancePayload {
  success: boolean;
  error?: string | null;
  attendance?: Attendance | null;
}

export interface DeleteAttendancePayload {
  success: boolean;
  message: string;
}

export interface CreateAttendanceInput {
  employeeID: number;
  clockIn: string;
  clockOut?: string;
  notes?: string;
  createdBy?: number;
}

export interface UpdateAttendanceInput {
  attendanceID: number;
  clockIn?: string;
  clockOut?: string;
  notes?: string;
  updatedBy?: number;
}

export interface ClockOutInput {
  attendanceID: number;
  clockOut: string;
  notes?: string;
  updatedBy?: number;
}

export interface AttendanceFilterInput {
  employeeID?: number;
  fromDate?: string;
  toDate?: string;
  isActive?: boolean;
}

export type AttendanceStatus = "present" | "absent" | "late" | "half-day";

export interface AttendanceSummary {
  totalDays: number;
  presentDays: number;
  lateDays: number;
  totalHours: number;
}
