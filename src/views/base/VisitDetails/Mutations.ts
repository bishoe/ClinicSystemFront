import { gql } from '@apollo/client'

export const CREATE_TREATMENT_PLAN = gql`
  mutation CreateTreatmentPlan($input: CreateTreatmentPlanInput!) {
    createTreatmentPlan(input: $input) {
      success
      error
      data {
        planID planTitle planType status startDate
        patientName doctorName initialWeight targetWeight
      }
    }
  }
`

export const UPDATE_TREATMENT_PLAN = gql`
  mutation UpdateTreatmentPlan($input: UpdateTreatmentPlanInput!) {
    updateTreatmentPlan(input: $input) {
      success
      error
      data {
        planID planTitle status targetDate targetWeight
        completionDate completionNotes
      }
    }
  }
`

export const DELETE_TREATMENT_PLAN = gql`
  mutation DeleteTreatmentPlan($planId: Int!, $deletedBy: Int!) {
    deleteTreatmentPlan(planId: $planId, deletedBy: $deletedBy) {
      success
      error
    }
  }
`

export const CHANGE_PLAN_STATUS = gql`
  mutation ChangePlanStatus(
    $planId: Int!
    $newStatus: String!
    $notes: String
    $updatedBy: Int!
  ) {
    changePlanStatus(
      planId: $planId
      newStatus: $newStatus
      notes: $notes
      updatedBy: $updatedBy
    ) {
      success
      error
    }
  }
`

export const CREATE_VISIT_DETAIL = gql`
  mutation CreateVisitDetail($input: CreateVisitDetailInput!) {
    createVisitDetail(input: $input) {
      success
      error
      data {
        visitDetailID recordID planID
        weight height bmi
        weightChangeSinceLastVisit weightChangeSincePlanStart
        createdAt
      }
    }
  }
`

export const UPDATE_VISIT_DETAIL = gql`
  mutation UpdateVisitDetail($visitDetailId: Int!, $input: CreateVisitDetailInput!) {
    updateVisitDetail(visitDetailId: $visitDetailId, input: $input) {
      success
      error
      data {
        visitDetailID weight height bmi
        dietCompliance exerciseCompliance medicationCompliance
        nextVisitDate
      }
    }
  }
`

export const CREATE_ATTACHMENT = gql`
  mutation CreateAttachment($input: CreateAttachmentInput!) {
    createAttachment(input: $input) {
      success
      error
      data {
        attachmentID recordID fileName
        attachmentType createdAt
      }
    }
  }
`

export const DELETE_ATTACHMENT = gql`
  mutation DeleteAttachment($attachmentId: Int!, $deletedBy: Int!) {
    deleteAttachment(attachmentId: $attachmentId, deletedBy: $deletedBy) {
      success
      error
    }
  }
`
export const ADD_VISIT_LAB_RESULT = gql`
  mutation AddVisitLabResult($input: AddVisitLabResultInput!) {
    addVisitLabResult(input: $input) {
      success error
      data { resultID labTestID testName result unit referenceRange attachmentPath }
    }
  }

`
export const DELETE_VISIT_LAB_RESULT = gql`
  mutation DeleteVisitLabResult($resultId: Int!) {
    deleteVisitLabResult(resultId: $resultId) { success error }
  }

`