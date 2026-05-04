import { gql } from "@apollo/client";

// ─── Fragments ────────────────────────────────────────────────────────────────
export const CLINIC_FIELDS = gql`
  fragment ClinicFields on ClinicDto {
    clinicID
    clinicName
    address
    phoneNumber
    isActive
    isDeleted
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

// ─── Queries ──────────────────────────────────────────────────────────────────
export const GET_CLINICS = gql`
  ${CLINIC_FIELDS}
  query GetClinics {
    clinics {
      ...ClinicFields
    }
  }
`;

export const GET_CLINIC = gql`
  ${CLINIC_FIELDS}
  query GetClinic($id: Int!) {
    clinic(id: $id) {
      ...ClinicFields
    }
  }
`;

export const SEARCH_CLINICS = gql`
  ${CLINIC_FIELDS}
  query SearchClinics($keyword: String!) {
    searchClinics(keyword: $keyword) {
      ...ClinicFields
    }
  }
`;

// ─── Mutations ────────────────────────────────────────────────────────────────
export const CREATE_CLINIC = gql`
  ${CLINIC_FIELDS}
  mutation CreateClinic($input: CreateClinicInput!) {
    createClinic(input: $input) {
      clinic { ...ClinicFields }
      error
    }
  }
`;

export const UPDATE_CLINIC = gql`
  ${CLINIC_FIELDS}
  mutation UpdateClinic($input: UpdateClinicInput!) {
    updateClinic(input: $input) {
      clinic { ...ClinicFields }
      error
    }
  }
`;

export const DELETE_CLINIC = gql`
  mutation DeleteClinic($input: DeleteClinicInput!) {
    deleteClinic(input: $input) {
      success
      error
    }
  }
`;

export const TOGGLE_CLINIC_ACTIVE = gql`
  ${CLINIC_FIELDS}
  mutation ToggleClinicActive($input: ToggleActiveInput!) {
    toggleClinicActive(input: $input) {
      clinic { ...ClinicFields }
      error
    }
  }
`;
