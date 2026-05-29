import { gql } from '@apollo/client';

// ─────────────────────────────────────────────────────────────────
//  Queries
// ─────────────────────────────────────────────────────────────────
export const GET_TREATMENT_PLANS = gql`
  query GetTreatmentPlans {
    treatmentPlans {
      planID
      patientID
      doctorID
      planType
      planTitle
      description
      startDate
      targetDate
      initialWeight
      targetWeight
      initialBMI
      initialWaist
      status
      completionDate
      completionNotes
      createdAt
      createdBy
      updatedAt
      updatedBy
      isDeleted
      isActive
    }
  }
`;

export const GET_TREATMENT_PLAN_BY_ID = gql`
  query GetTreatmentPlanById($planId: Int!) {
    treatmentPlanById(planId: $planId) {
      planID
      patientID
      doctorID
      planType
      planTitle
      description
      startDate
      targetDate
      initialWeight
      targetWeight
      initialBMI
      initialWaist
      status
      completionDate
      completionNotes
      createdAt
      createdBy
      updatedAt
      updatedBy
      isDeleted
      isActive
    }
  }
`;

export const GET_TREATMENT_PLANS_BY_PATIENT = gql`
  query GetTreatmentPlansByPatient($patientId: Int!) {
    treatmentPlansByPatient(patientId: $patientId) {
      planID
      patientID
      doctorID
      planType
      planTitle
      startDate
      targetDate
      status
      isActive
    }
  }
`;

export const GET_TREATMENT_PLANS_BY_DOCTOR = gql`
  query GetTreatmentPlansByDoctor($doctorId: Int!) {
    treatmentPlansByDoctor(doctorId: $doctorId) {
      planID
      patientID
      doctorID
      planType
      planTitle
      startDate
      targetDate
      status
      isActive
    }
  }
`;

export const GET_TREATMENT_PLANS_PAGED = gql`
  query GetTreatmentPlansPaged($pageNumber: Int!, $pageSize: Int!, $searchTerm: String, $status: String) {
    treatmentPlansPaged(pageNumber: $pageNumber, pageSize: $pageSize, searchTerm: $searchTerm, status: $status) {
      items {
        planID
        patientID
        doctorID
        planType
        planTitle
        status
        startDate
        targetDate
        isActive
      }
      totalCount
      pageNumber
      pageSize
    }
  }
`;

// ─────────────────────────────────────────────────────────────────
//  Mutations
// ─────────────────────────────────────────────────────────────────
export const CREATE_TREATMENT_PLAN = gql`
  mutation CreateTreatmentPlan($input: CreateTreatmentPlanInput!) {
    createTreatmentPlan(input: $input) {
      planID
      patientID
      doctorID
      planType
      planTitle
      status
      isActive
    }
  }
`;

export const UPDATE_TREATMENT_PLAN = gql`
  mutation UpdateTreatmentPlan($input: UpdateTreatmentPlanInput!) {
    updateTreatmentPlan(input: $input) {
      planID
      patientID
      doctorID
      planType
      planTitle
      status
      isActive
    }
  }
`;

export const SOFT_DELETE_TREATMENT_PLAN = gql`
  mutation SoftDeleteTreatmentPlan($input: DeleteTreatmentPlanInput!) {
    softDeleteTreatmentPlan(input: $input)
  }
`;

export const TOGGLE_TREATMENT_PLAN_ACTIVE = gql`
  mutation ToggleTreatmentPlanActive($input: ToggleActiveInputsInput!) {
    toggleTreatmentPlanActive(input: $input) {
      planID
      isActive
      status
    }
  }
`;