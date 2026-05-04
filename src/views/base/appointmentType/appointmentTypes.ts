import { gql } from "@apollo/client";

// ─── Fragment ─────────────────────────────────────────────────────────────────
export const APPOINTMENT_TYPE_FIELDS = gql`
  fragment AppointmentTypeFields on AppointmentTypeDto {
    appointmentTypeID
    typeName
    defaultDurationMinutes
    isActive
    isDeleted
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

// ─── Queries ──────────────────────────────────────────────────────────────────
export const GET_APPOINTMENT_TYPES = gql`
  ${APPOINTMENT_TYPE_FIELDS}
  query GetAppointmentTypes {
    appointmentTypes {
      ...AppointmentTypeFields
    }
  }
`;

export const GET_APPOINTMENT_TYPE = gql`
  ${APPOINTMENT_TYPE_FIELDS}
  query GetAppointmentType($id: Int!) {
    appointmentType(id: $id) {
      ...AppointmentTypeFields
    }
  }
`;

export const SEARCH_APPOINTMENT_TYPES = gql`
  ${APPOINTMENT_TYPE_FIELDS}
  query SearchAppointmentTypes($keyword: String!) {
    searchAppointmentTypes(keyword: $keyword) {
      ...AppointmentTypeFields
    }
  }
`;

// ─── Mutations ────────────────────────────────────────────────────────────────
export const CREATE_APPOINTMENT_TYPE = gql`
  ${APPOINTMENT_TYPE_FIELDS}
  mutation CreateAppointmentType($input: CreateAppointmentTypeInput!) {
    createAppointmentType(input: $input) {
      appointmentType { ...AppointmentTypeFields }
      error
    }
  }
`;

export const UPDATE_APPOINTMENT_TYPE = gql`
  ${APPOINTMENT_TYPE_FIELDS}
  mutation UpdateAppointmentType($input: UpdateAppointmentTypeInput!) {
    updateAppointmentType(input: $input) {
      appointmentType { ...AppointmentTypeFields }
      error
    }
  }
`;

export const DELETE_APPOINTMENT_TYPE = gql`
  mutation DeleteAppointmentType($input: DeleteAppointmentTypeInput!) {
    deleteAppointmentType(input: $input) {
      success
      error
    }
  }
`;

export const TOGGLE_APPOINTMENT_TYPE_ACTIVE = gql`
  ${APPOINTMENT_TYPE_FIELDS}
  mutation ToggleAppointmentTypeActive($input: ToggleAppointmentTypeActiveInput!) {
    toggleAppointmentTypeActive(input: $input) {
      appointmentType { ...AppointmentTypeFields }
      error
    }
  }
`;
