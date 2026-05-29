import { gql } from '@apollo/client'

export const GET_PATIENT_LAB_HISTORY = gql`
  query GetPatientLabHistory($patientId: Int!, $first: Int = 20, $after: String) {
    patientLabHistory(patientId: $patientId, first: $first, after: $after) {
      nodes {
        patientLabResultID
        recordID
        labTestID
        resultValue
        doctorNotes
        attachmentID
        createdAt
        isActive
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`

export const GET_PATIENT_IMAGING_HISTORY = gql`
  query GetPatientImagingHistory($patientId: Int!, $first: Int = 20, $after: String) {
    patientImagingHistory(patientId: $patientId, first: $first, after: $after) {
      nodes {
        imagingResultID
        recordID
        imagingTypeID
        findingDescription
        attachmentID
        createdAt
        isActive
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`
 
 

export const GET_STANDARD_TREATMENT_PLANS = gql`
  query GetStandardTreatmentPlans {
    standardTreatmentPlans {
      standardPlanID
      planName
      description
      defaultDurationDays
      targetServiceType
      createdAt
      updatedAt
      isActive
      isDeleted
    }
  }
`

export const GET_LAB_TESTS = gql`
  query GetLabTests {
    labTests {
      labTestID
      testName
      unit
      referenceRange
      category
    }
  }
`

export const GET_IMAGING_TYPES = gql`
  query GetImagingTypes {
    imagingTypes {
      imagingTypeID
      typeName
      description
    }
  }
`

export const CREATE_PATIENT_VISIT = gql`
  mutation CreatePatientVisit($input: CreateVisitInput!) {
    createPatientVisit(input: $input) {
      recordID
      patientID
      appointmentID
      chiefComplaint
      diagnosis
      recordDate
      createdAt
    }
  }
`

export const UPDATE_PATIENT_LAB_VALUE = gql`
  mutation UpdatePatientLabValue($labResultId: Int!, $newValue: String!, $notes: String!) {
    updatePatientLabValue(labResultId: $labResultId, newValue: $newValue, notes: $notes) {
      patientLabResultID
      resultValue
      doctorNotes
      createdAt
    }
  }
`

export const CREATE_STANDARD_TREATMENT_PLAN = gql`
  mutation CreateStandardTreatmentPlan($input: CreateStandardPlanInput!) {
    createStandardTreatmentPlan(input: $input) {
      standardPlanID
      planName
      description
      targetServiceType
      isActive
    }
  }
`

export const UPDATE_STANDARD_TREATMENT_PLAN = gql`
  mutation UpdateStandardTreatmentPlan($input: UpdateStandardPlanInput!) {
    updateStandardTreatmentPlan(input: $input) {
      standardPlanID
      planName
      description
      targetServiceType
      isActive
      updatedAt
    }
  }
`

export const DELETE_STANDARD_TREATMENT_PLAN = gql`
  mutation DeleteStandardTreatmentPlan($planId: Int!) {
    deleteStandardTreatmentPlan(planId: $planId)
  }
`
export const GET_PATIENT_INBODY_HISTORY = gql`
  query GetPatientInBodyHistory($patientId: Int!, $first: Int = 20, $after: String) {
    patientInBodyHistory(patientId: $patientId, first: $first, after: $after) {
      nodes {
        inBodyResultID
        recordID
        patientID
        weight
        bodyType
        gender
        age
        clothesWeight
        skeletalMuscleMass
        bodyFatMass
        ffm
        muscleMass
        totalBodyWater
        tbwPercent
        boneMass
        bmi
        percentBodyFat
        basalMetabolicRate
        metabolicAge
        visceralFatLevel
        idealBodyWeight
        degreeOfObesity
        desirableRangeFatPct
        desirableRangeFatMass
        indicatorFatPct
        indicatorBMI
        indicatorVisceralFat
        indicatorMuscleMass
        indicatorBMR
        impedance
        createdAt
        isActive
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`

export const GET_LATEST_INBODY = gql`
  query GetLatestInBody($patientId: Int!) {
    latestInBody(patientId: $patientId) {
      inBodyResultID
      recordID
      patientID
      weight
      bodyType
      gender
      age
      clothesWeight
      skeletalMuscleMass
      bodyFatMass
      ffm
      muscleMass
      totalBodyWater
      tbwPercent
      boneMass
      bmi
      percentBodyFat
      basalMetabolicRate
      metabolicAge
      visceralFatLevel
      idealBodyWeight
      degreeOfObesity
      desirableRangeFatPct
      desirableRangeFatMass
      indicatorFatPct
      indicatorBMI
      indicatorVisceralFat
      indicatorMuscleMass
      indicatorBMR
      impedance
      createdAt
      isActive
    }
  }
`