import { gql } from "@apollo/client";

// â”€â”€ Queries â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// HotChocolate converts: GetPatients â†’ patients, GetPatient â†’ patient

export const GET_PATIENTS = gql`
  query GetPatients($filter: PatientSearchFilterInput) {
    patients(filter: $filter) {
      items {
        patientID
        fullName
        phoneNumber
        gender
        age
        branchID
        branchName
        isActive
      }
      totalCount
      page
      pageSize
      totalPages
    }
  }
`;
//bishoebackup2@gmail.com

export const GET_PATIENT = gql`
  query GetPatient($patientId: Int!) {
    patient(patientId: $patientId) {
      patientID
      firstName
      lastName
      fullName
      dateOfBirth
      age
      gender
      phoneNumber
      address
      medicationAllergies
      history
      branchID
      branchName
      createdAt
      isActive
    }
  }
`;

// â”€â”€ Mutations â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// HotChocolate converts: CreatePatient â†’ createPatient, etc.

export const CREATE_PATIENT = gql`
  mutation CreatePatient($input: CreatePatientInput!) {
    createPatient(input: $input) {
      success
      error
      patient {
        patientID
        firstName
        lastName
        fullName
        dateOfBirth
        age
        gender
        phoneNumber
        address
        medicationAllergies
        history
        branchID
        branchName
        createdAt
        isActive
      }
    }
  }
`;

export const UPDATE_PATIENT = gql`
  mutation UpdatePatient($input: UpdatePatientInput!) {
    updatePatient(input: $input) {
      success
      error
      patient {
        patientID
        firstName
        lastName
        fullName
        dateOfBirth
        age
        gender
        phoneNumber
        address
        medicationAllergies
        history
        branchID
        branchName
        createdAt
        isActive
      }
    }
  }
`;

export const DELETE_PATIENT = gql`
  mutation DeletePatient($patientId: Int!) {
    deletePatient(patientId: $patientId) {
      success
      error
    }
  }
`;

export const TOGGLE_PATIENT_STATUS = gql`
  mutation TogglePatientStatus($patientId: Int!) {
    togglePatientStatus(patientId: $patientId) {
      success
      isActive
      error
    }
  }
`;
