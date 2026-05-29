import { gql } from "@apollo/client";

// ══════════════════════════════════════════════════════════════
//  FRAGMENTS
// ══════════════════════════════════════════════════════════════

export const MEDICAL_RECORD_FRAGMENT = gql`
  fragment MedicalRecordFields on MedicalRecordDto {
    recordID
    patientID
    patientFullName
    appointmentID
    recordDate
    chiefComplaint
    diagnosis
    isActive
    isDeleted
    createdAt
    createdBy
    updatedAt
    updatedBy
  }
`;

export const VITALS_FRAGMENT = gql`
  fragment VitalsFields on PatientVitalsDto {
    vitalsID
    recordID
    bloodPressure
    heartRate
    temperature
    respiratoryRate
    oxygenSaturation
    isActive
    createdAt
    updatedAt
  }
`;

export const PRESCRIPTION_FRAGMENT = gql`
  fragment PrescriptionFields on PrescriptionSummaryDto {
    prescriptionID
    doctorID
    doctorName
    prescriptionDate
    items {
      prescriptionItemID
      drugName
      dosage
      frequency
      duration
      notes
    }
  }
`;

// ══════════════════════════════════════════════════════════════
//  QUERIES
// ══════════════════════════════════════════════════════════════

export const GET_MEDICAL_RECORD_BY_ID = gql`
  ${MEDICAL_RECORD_FRAGMENT}
  query GetMedicalRecordById($recordId: Int!) {
    medicalRecordById(recordId: $recordId) {
      ...MedicalRecordFields
    }
  }
`;

export const GET_MEDICAL_RECORDS_BY_PATIENT = gql`
  ${MEDICAL_RECORD_FRAGMENT}
  query GetMedicalRecordsByPatient($patientId: Int!) {
    medicalRecordsByPatient(patientId: $patientId) {
      ...MedicalRecordFields
    }
  }
`;

export const GET_MEDICAL_RECORDS_PAGED = gql`
  ${MEDICAL_RECORD_FRAGMENT}
  query GetMedicalRecordsPaged(
    $pageNumber: Int!
    $pageSize: Int!
    $searchTerm: String
    $patientId: Int
    $fromDate: DateTime
    $toDate: DateTime
  ) {
    medicalRecordsPaged(
      pageNumber: $pageNumber
      pageSize: $pageSize
      searchTerm: $searchTerm
      patientId: $patientId
      fromDate: $fromDate
      toDate: $toDate
    ) {
      items {
        ...MedicalRecordFields
      }
      totalCount
      pageNumber
      pageSize
      totalPages
    }
  }
`;

export const GET_MEDICAL_RECORD_FULL_DETAIL = gql`
  ${VITALS_FRAGMENT}
  ${PRESCRIPTION_FRAGMENT}
  query GetMedicalRecordFullDetail($recordId: Int!) {
    medicalRecordFullDetail(recordId: $recordId) {
      recordID
      patientID
      patientFullName
      appointmentID
      recordDate
      chiefComplaint
      diagnosis
      isActive
      isDeleted
      createdAt
      createdBy
      updatedAt
      updatedBy

      vitals {
        ...VitalsFields
      }

      prescriptions {
        ...PrescriptionFields
      }
    }
  }
`;

// ══════════════════════════════════════════════════════════════
//  MUTATIONS
// ══════════════════════════════════════════════════════════════

export const CREATE_MEDICAL_RECORD = gql`
  ${MEDICAL_RECORD_FRAGMENT}
  mutation CreateMedicalRecord($input: CreateMedicalRecordInput!) {
    createMedicalRecord(input: $input) {
      data {
        ...MedicalRecordFields
      }
      success
      message
    }
  }
`;
// bishoebackup1@gmail.com

export const UPDATE_MEDICAL_RECORD = gql`
  ${MEDICAL_RECORD_FRAGMENT}
  mutation UpdateMedicalRecord($input: UpdateMedicalRecordInput!) {
    updateMedicalRecord(input: $input) {
      data {
        ...MedicalRecordFields
      }
      success
      message
    }
  }
`;

export const DELETE_MEDICAL_RECORD = gql`
  mutation DeleteMedicalRecord($recordId: Int!, $deletedBy: Int!) {
    deleteMedicalRecord(recordId: $recordId, deletedBy: $deletedBy) {
      data
      success
      message
    }
  }
`;

export const RESTORE_MEDICAL_RECORD = gql`
  mutation RestoreMedicalRecord($recordId: Int!, $restoredBy: Int!) {
    restoreMedicalRecord(recordId: $recordId, restoredBy: $restoredBy) {
      data
      success
      message
    }
  }
`;

export const ADD_VITALS_TO_RECORD = gql`
  ${VITALS_FRAGMENT}
  mutation AddVitalsToRecord($input: AddVitalsInput!) {
    addVitalsToRecord(input: $input) {
      data {
        ...VitalsFields
      }
      success
      message
    }
  }
`;

export const UPDATE_VITALS = gql`
  ${VITALS_FRAGMENT}
  mutation UpdateVitals($input: UpdateVitalsInput!) {
    updateVitals(input: $input) {
      data {
        ...VitalsFields
      }
      success
      message
    }
  }
`;

// ══════════════════════════════════════════════════════════════
//  TYPESCRIPT TYPES (aligned with DTOs)
// ══════════════════════════════════════════════════════════════

export interface MedicalRecordDto {
  recordID: number;
  patientID: number;
  patientFullName: string;
  appointmentID?: number;
  recordDate: string;
  chiefComplaint?: string;
  diagnosis?: string;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  createdBy?: number;
  updatedAt?: string;
  updatedBy?: number;
}

export interface PatientVitalsDto {
  vitalsID: number;
  recordID: number;
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface PrescriptionItemDto {
  prescriptionItemID: number;
  drugName: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export interface PrescriptionSummaryDto {
  prescriptionID: number;
  doctorID: number;
  doctorName: string;
  prescriptionDate: string;
  items: PrescriptionItemDto[];
}

export interface MedicalRecordFullDetailDto extends MedicalRecordDto {
  vitals?: PatientVitalsDto;
  prescriptions: PrescriptionSummaryDto[];
}

export interface MedicalRecordPagedResult {
  items: MedicalRecordDto[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface MutationResultDto<T> {
  data?: T;
  success: boolean;
  message: string;
}

// Input types
export interface CreateMedicalRecordInput {
  patientID: number;
  appointmentID?: number;
  recordDate: string;
  chiefComplaint?: string;
  diagnosis?: string;
  createdBy: number;
  vitals?: AddVitalsInput;
}

export interface UpdateMedicalRecordInput {
  recordID: number;
  recordDate?: string;
  chiefComplaint?: string;
  diagnosis?: string;
  isActive?: boolean;
  updatedBy: number;
}

export interface AddVitalsInput {
  recordID: number;
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  createdBy: number;
}

export interface UpdateVitalsInput {
  vitalsID: number;
  recordID: number;
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  updatedBy: number;
}
