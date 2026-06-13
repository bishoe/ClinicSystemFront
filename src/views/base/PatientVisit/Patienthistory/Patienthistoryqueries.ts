import { gql } from "@apollo/client";

// ════════════════════════════════════════════════════════════════
//  GraphQL Queries
// ════════════════════════════════════════════════════════════════

export const GET_PATIENTS = gql`
  query GetPatients($search: String, $page: Int, $pageSize: Int) {
    patients(search: $search, page: $page, pageSize: $pageSize) {
      patientID
      fullName
      gender
      phoneNumber
      age
      lastVisitDate
    }
  }
`;

export const GET_PATIENT_HISTORY = gql`
  query GetPatientHistory($patientId: Int!) {
    patientHistory(patientId: $patientId) {
      patientID
      fullName
      gender
      dateOfBirth
      age
      phoneNumber
      address
      medicationAllergies
      medicalHistory
      visits {
        recordID
        recordDate
        chiefComplaint
        diagnosis
        vitals {
          weight
          height
          bloodPressure
          heartRate
          temperature
          oxygenSaturation
          respiratoryRate
          waistCircumference
          hipCircumference
        }
        inBody {
          weight
          bmi
          bodyFatMass
          skeletalMuscleMass
          percentBodyFat
          visceralFatLevel
          basalMetabolicRate
          idealBodyWeight
          totalBodyWater
          indicatorBMI
          indicatorFatPct
          indicatorMuscleMass
        }
        labs {
          testName
          category
          resultValue
          referenceRange
          unit
          doctorNotes
          attachmentPath
        }
        imagings {
          typeName
          findingDescription
          attachmentPath
        }
        attachments {
          attachmentID
          fileName
          filePath
          attachmentType
          fileSizeKB
        }
        prescriptions {
          prescriptionDate
          items {
            drugName
            dosage
            frequency
            duration
            notes
          }
        }
      }
    }
  }
`;

// ════════════════════════════════════════════════════════════════
//  TypeScript Interfaces
// ════════════════════════════════════════════════════════════════

export interface PatientListItem {
  patientID: number;
  fullName: string;
  gender: string;
  phoneNumber?: string;
  age: number;
  lastVisitDate?: string;
}

export interface Vitals {
  weight?: number;
  height?: number;
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  oxygenSaturation?: number;
  respiratoryRate?: number;
  waistCircumference?: number;
  hipCircumference?: number;
}

export interface InBody {
  weight: number;
  bmi?: number;
  bodyFatMass?: number;
  skeletalMuscleMass?: number;
  percentBodyFat?: number;
  visceralFatLevel?: number;
  basalMetabolicRate?: number;
  idealBodyWeight?: number;
  totalBodyWater?: number;
  indicatorBMI?: string;
  indicatorFatPct?: string;
  indicatorMuscleMass?: string;
}

export interface LabResult {
  testName: string;
  category?: string;
  resultValue: string;
  referenceRange?: string;
  unit?: string;
  doctorNotes?: string;
  attachmentPath?: string;
}

export interface ImagingResult {
  typeName: string;
  findingDescription: string;
  attachmentPath?: string;
}

export interface Attachment {
  attachmentID: number;
  fileName: string;
  filePath: string;
  attachmentType: string;
  fileSizeKB?: number;
}

export interface PrescriptionItem {
  drugName: string;
  dosage: string;
  frequency: string;
  duration: string;
  notes?: string;
}

export interface Prescription {
  prescriptionDate: string;
  items: PrescriptionItem[];
}

export interface VisitSummary {
  recordID: number;
  recordDate: string;
  chiefComplaint?: string;
  diagnosis?: string;
  vitals?: Vitals;
  inBody?: InBody;
  labs: LabResult[];
  imagings: ImagingResult[];
  attachments: Attachment[];
  prescriptions: Prescription[];
}

export interface PatientHistory {
  patientID: number;
  fullName: string;
  gender: string;
  dateOfBirth: string;
  age: number;
  phoneNumber?: string;
  address?: string;
  medicationAllergies?: string;
  medicalHistory?: string;
  visits: VisitSummary[];
}

// ════════════════════════════════════════════════════════════════
//  Query Response Types
// ════════════════════════════════════════════════════════════════

export interface GetPatientsData {
  patients: PatientListItem[];
}

export interface GetPatientsVars {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface GetPatientHistoryData {
  patientHistory: PatientHistory | null;
}

export interface GetPatientHistoryVars {
  patientId: number;
}