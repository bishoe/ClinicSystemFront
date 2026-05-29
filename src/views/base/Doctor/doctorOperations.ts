import { gql } from "@apollo/client";

// ─────────────────────────────────────────────
//  Fragments
// ─────────────────────────────────────────────

export const DOCTOR_LIST_FRAGMENT = gql`
  fragment DoctorListFields on DoctorListDto {
    doctorID
    fullName
    specialization
    specializationID
    medicalLicenseNumber
    isActive
  }
`;

export const DOCTOR_DETAIL_FRAGMENT = gql`
  fragment DoctorDetailFields on DoctorDto {
    doctorID
    employeeID
    employeeFullName
    firstName
    lastName
    specialization
    specializationID
    specializationName
    medicalLicenseNumber
    jobTitle
    createdAt
    isActive
  }
`;

export const DROPDOWN_FRAGMENT = gql`
  fragment DropdownFields on DropdownItem {
    value
    label
  }
`;

// ─────────────────────────────────────────────
//  Queries
// ─────────────────────────────────────────────

export const GET_DOCTORS = gql`
  query GetDoctors($filter: DoctorFilterInput!) {
    doctors(filter: $filter) {
      items { ...DoctorListFields }
      totalCount
      page
      pageSize
      totalPages
    }
  }
  ${DOCTOR_LIST_FRAGMENT}
`;

export const GET_DOCTOR_BY_ID = gql`
  query GetDoctorById($doctorId: Int!) {
    doctorById(doctorId: $doctorId) {
      ...DoctorDetailFields
    }
  }
  ${DOCTOR_DETAIL_FRAGMENT}
`;

export const GET_EMPLOYEES_DROPDOWN = gql`
  query GetEmployeesDropdown {
    employeesDropdown {
      ...DropdownFields
    }
  }
  ${DROPDOWN_FRAGMENT}
`;

export const GET_SPECIALIZATIONS_DROPDOWN = gql`
  query GetSpecializationsDropdown {
    specializationsDropdown {
      ...DropdownFields
    }
  }
  ${DROPDOWN_FRAGMENT}
`;

// ─────────────────────────────────────────────
//  Mutations
// ─────────────────────────────────────────────

export const CREATE_DOCTOR = gql`
  mutation CreateDoctor($input: CreateDoctorInput!) {
    createDoctor(input: $input) { ...DoctorDetailFields }
  }
  ${DOCTOR_DETAIL_FRAGMENT}
`;

export const UPDATE_DOCTOR = gql`
  mutation UpdateDoctor($input: UpdateDoctorInput!) {
    updateDoctor(input: $input) { ...DoctorDetailFields }
  }
  ${DOCTOR_DETAIL_FRAGMENT}
`;

export const DELETE_DOCTOR = gql`
  mutation DeleteDoctor($doctorId: Int!) {
    deleteDoctor(doctorId: $doctorId)
  }
`;

export const TOGGLE_DOCTOR_STATUS = gql`
  mutation ToggleDoctorStatus($doctorId: Int!) {
    toggleDoctorStatus(doctorId: $doctorId)
  }
`;