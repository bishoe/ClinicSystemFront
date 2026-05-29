// src/apollo/appointmentQueries.ts
import { gql } from "@apollo/client";

export const APPOINTMENT_FIELDS = gql`
  fragment AppointmentFields on AppointmentDto {
    appointmentID
    patientID
    patientName
    doctorID
    doctorName
    clinicID
    clinicName
    appointmentTypeID
    appointmentTypeName
    appointmentDateTime
    durationMinutes
    status
    reason
    checkInTime
    checkOutTime
    cancellationReason
    createdAt
    isActive
  }
`;

export const GET_APPOINTMENTS = gql`
  ${APPOINTMENT_FIELDS}
query GetAppointments($filter: AppointmentFilterInput!) {
  appointments(filter: $filter) {
      items { ...AppointmentFields }
      totalCount
      page
      pageSize
      totalPages
    }
  }
`;

export const GET_APPOINTMENT_BY_ID = gql`
  ${APPOINTMENT_FIELDS}
 query GetAppointmentById($id: Int!) {
  appointmentById(id: $id) {
  ...AppointmentFields 
  }
  }
`;

export const GET_TODAY_APPOINTMENTS = gql`
  ${APPOINTMENT_FIELDS}
query GetTodayAppointments($doctorId: Int) {
  todayAppointments(doctorId: $doctorId) {
 
      items { ...AppointmentFields }
      totalCount
    }
  }
`;

export const CREATE_APPOINTMENT = gql`
  ${APPOINTMENT_FIELDS}
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      success
      errors
      appointment { ...AppointmentFields }
    }
  }
`;

export const UPDATE_APPOINTMENT = gql`
  ${APPOINTMENT_FIELDS}
  mutation UpdateAppointment($input: UpdateAppointmentInput!) {
    updateAppointment(input: $input) {
      success
      errors
      appointment { ...AppointmentFields }
    }
  }
`;

export const DELETE_APPOINTMENT = gql`
  mutation DeleteAppointment($id: Int!) {
    deleteAppointment(id: $id) { success errors }
  }
`;

export const CANCEL_APPOINTMENT = gql`
  ${APPOINTMENT_FIELDS}
  mutation CancelAppointment($id: Int!, $reason: String!) {
    cancelAppointment(id: $id, cancellationReason: $reason) {
      success errors
      appointment { ...AppointmentFields }
    }
  }
`;

export const CHECKIN_APPOINTMENT = gql`
  ${APPOINTMENT_FIELDS}
  mutation CheckIn($id: Int!) {
    checkInAppointment(id: $id) {
      success errors
      appointment { ...AppointmentFields }
    }
  }
`;

export const CHECKOUT_APPOINTMENT = gql`
  ${APPOINTMENT_FIELDS}
  mutation CheckOut($id: Int!) {
    checkOutAppointment(id: $id) {
      success errors
      appointment { ...AppointmentFields }
    }
  }
`;