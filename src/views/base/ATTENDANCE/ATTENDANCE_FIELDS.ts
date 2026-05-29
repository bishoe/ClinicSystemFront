import { gql } from "@apollo/client";

// ─── Fragments ────────────────────────────────────────────────
export const ATTENDANCE_FIELDS = gql`
  fragment AttendanceFields on Attendances {
    attendanceID
    employeeID
    clockIn
    clockOut
    notes
    isActive
    createdAt
    updatedAt
  }
`;

// ─── Queries ──────────────────────────────────────────────────
export const GET_ATTENDANCES = gql`
  ${ATTENDANCE_FIELDS}
  query GetAttendances($filter: AttendanceFilterInput) {
    attendances(filter: $filter) {
      ...AttendanceFields
    }
  }
`;

export const GET_ATTENDANCE_BY_ID = gql`
  ${ATTENDANCE_FIELDS}
  query GetAttendanceById($id: Int!) {
    attendanceById(id: $id) {
      ...AttendanceFields
    }
  }
`;

export const GET_ATTENDANCES_BY_EMPLOYEE = gql`
  ${ATTENDANCE_FIELDS}
  query GetAttendancesByEmployee($employeeId: Int!, $from: DateTime, $to: DateTime) {
    attendancesByEmployee(employeeId: $employeeId, from: $from, to: $to) {
      ...AttendanceFields
    }
  }
`;

export const GET_TODAY_ATTENDANCE = gql`
  ${ATTENDANCE_FIELDS}
  query GetTodayAttendance($employeeId: Int!) {
    todayAttendance(employeeId: $employeeId) {
      ...AttendanceFields
    }
  }
`;

// ─── Mutations ────────────────────────────────────────────────
export const CREATE_ATTENDANCE = gql`
  ${ATTENDANCE_FIELDS}
  mutation CreateAttendance($input: CreateAttendanceInput!) {
    createAttendance(input: $input) {
      success
      error
      attendance {
        ...AttendanceFields
      }
    }
  }
`;

export const UPDATE_ATTENDANCE = gql`
  ${ATTENDANCE_FIELDS}
  mutation UpdateAttendance($input: UpdateAttendanceInput!) {
    updateAttendance(input: $input) {
      success
      error
      attendance {
        ...AttendanceFields
      }
    }
  }
`;

export const CLOCK_OUT = gql`
  ${ATTENDANCE_FIELDS}
  mutation ClockOut($input: ClockOutInput!) {
    clockOut(input: $input) {
      success
      error
      attendance {
        ...AttendanceFields
      }
    }
  }
`;

export const DELETE_ATTENDANCE = gql`
  mutation DeleteAttendance($id: Int!) {
    deleteAttendance(id: $id) {
      success
      message
    }
  }
`;
// ─── Employees Dropdown ───────────────────────────────────────
export const GET_EMPLOYEES_DROPDOWN = gql`
  query GetEmployeesDropdown {
    employees(filter: { isActive: true, page: 1, pageSize: 1000 }) {
      items {
        employeeID
        fullName
        jobTitle
      }
    }
  }
`;
