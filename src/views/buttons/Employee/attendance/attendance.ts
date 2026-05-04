
import { gql } from '@apollo/client';

 

export const GET_ATTENDANCE_SUMMARY = gql`
  query GetAttendanceSummary($employeeId: Int!, $month: Int!, $year: Int!) {
    attendanceSummary(employeeId: $employeeId, month: $month, year: $year) {
      fullName
      presentDays
      annualLeaveDays
      sickLeaveDays
      unauthorizedDays
      emergencyDays
      avgWorkMinutes
    }
  }
`;

export const RECORD_ATTENDANCE = gql`
  mutation RecordAttendance(
    $employeeId: Int!, $attendanceDate: DateTime!,
    $checkIn: String, $checkOut: String,
    $notes: String, $branchId: Int
  ) {
    recordAttendance(
      employeeId: $employeeId, attendanceDate: $attendanceDate,
      checkIn: $checkIn, checkOut: $checkOut,
      notes: $notes, branchId: $branchId
    )
  }
`;

export const RECORD_ABSENCE = gql`
  mutation RecordAbsence(
    $employeeId: Int!, $absenceDate: DateTime!,
    $absenceType: String!, $reason: String, $branchId: Int
  ) {
    recordAbsence(
      employeeId: $employeeId, absenceDate: $absenceDate,
      absenceType: $absenceType, reason: $reason, branchId: $branchId
    )
  }
`;



export const GET_ATTENDANCE = gql`
  query GetAttendance(
    $employeeId: Int, $fromDate: DateTime, $toDate: DateTime
  ) {
    attendance(employeeId: $employeeId, fromDate: $fromDate, toDate: $toDate) {
      attendanceID
      employeeID
      employeeName
      branchName
      attendanceDate
      checkIn
      checkOut
      status
      notes
      workMinutes
      absenceID
      absenceType
      absenceReason
      isApproved
    }
  }
`;

 

export const DELETE_ATTENDANCE = gql`
  mutation DeleteAttendance($attendanceId: Int!) {
    deleteAttendance(attendanceId: $attendanceId)
  }
`;



 

export const DELETE_ABSENCE = gql`
  mutation DeleteAbsenceRecord($absenceId: Int!) {
    deleteAbsenceRecord(absenceId: $absenceId)
  }
`;

export const APPROVE_ABSENCE = gql`
  mutation ApproveAbsence($absenceId: Int!) {
    approveAbsence(absenceId: $absenceId)
  }
`;


export const UPDATE_ATTENDANCE = gql`
  mutation UpdateAttendance(
    $attendanceId: Int!,
    $checkIn: String,
    $checkOut: String,
    $status: String,
    $notes: String
  ) {
    updateAttendance(
      attendanceId: $attendanceId,
      checkIn: $checkIn,
      checkOut: $checkOut,
      status: $status,
      notes: $notes
    )
  }
`;

export const UPDATE_ABSENCE = gql`
  mutation UpdateAbsenceRecord(
    $absenceId: Int!,
    $absenceType: String!,
    $reason: String
  ) {
    updateAbsenceRecord(
      absenceId: $absenceId,
      absenceType: $absenceType,
      reason: $reason
    )
  }
`;