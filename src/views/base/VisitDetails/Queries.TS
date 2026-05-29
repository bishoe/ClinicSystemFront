import { gql } from '@apollo/client'

export const GET_TREATMENT_PLAN = gql`
  query GetTreatmentPlan($planId: Int!) {
    getTreatmentPlan(planId: $planId) {
      planID planTitle planType patientName doctorName status
      startDate targetDate initialWeight targetWeight initialBMI
      currentWeight totalWeightLoss visitCount description
    }
  }
`

export const GET_PATIENT_PLANS = gql`
  query GetPatientPlans($patientId: Int!) {
    getPatientPlans(patientId: $patientId) {
      planID planTitle planType status startDate targetDate
      initialWeight targetWeight currentWeight totalWeightLoss
      visitCount patientName doctorName
    }
  }
`

export const GET_DOCTOR_PLANS = gql`
  query GetDoctorPlans($doctorId: Int!, $status: String) {
    getDoctorPlans(doctorId: $doctorId, status: $status) {
      planID planTitle planType status startDate targetDate
      initialWeight targetWeight currentWeight totalWeightLoss
      visitCount patientName
    }
  }
`

export const GET_TREATMENT_PLANS = gql`
 query GetTreatmentPlans($page: Int!, $pageSize: Int!, $status: String, $planType: String) {
  treatmentPlans(page: $page, pageSize: $pageSize, status: $status, planType: $planType) {
    items {
      planID
      planTitle
      status
      startDate
    }
    totalPages
    totalCount
  }
}
`

export const GET_PLAN_VISITS = gql`
  query GetPlanVisits($planId: Int) {
    planVisits(planId: $planId) {
      visitDetailID recordID planID weight height bmi
      waistCircumference hipCircumference armCircumference
      weightChangeSinceLastVisit weightChangeSincePlanStart
      dietCompliance exerciseCompliance medicationCompliance
      visitSummary doctorNotes patientComplaints
      dietPlan exercisePlan recommendations
      nextVisitDate nextVisitNotes
      bloodSugar hbA1c cholesterol triglycerides
      fatPercentage fatMass muscleMass bodyWater
      visceralFatLevel boneMass bmr metabolicAge
      createdAt
    }
  }
`

export const GET_VISIT_DETAIL = gql`
  query GetVisitDetail($visitDetailId: Int!) {
    getVisitDetail(visitDetailId: $visitDetailId) {
      visitDetailID recordID planID planTitle weight height bmi
      waistCircumference hipCircumference armCircumference
      weightChangeSinceLastVisit weightChangeSincePlanStart
      dietCompliance exerciseCompliance medicationCompliance
      visitSummary doctorNotes patientComplaints
      dietPlan exercisePlan recommendations
      nextVisitDate nextVisitNotes
      bloodSugar hbA1c cholesterol triglycerides createdAt
    }
  }
`

export const GET_VISIT_BY_RECORD = gql`
  query GetVisitByRecord($recordId: Int!) {
    getVisitByRecord(recordId: $recordId) {
      visitDetailID recordID planID weight height bmi
      dietCompliance exerciseCompliance medicationCompliance
      visitSummary nextVisitDate createdAt
    }
  }
`

export const GET_UPCOMING_VISITS = gql`
  query GetUpcomingVisits {
    getUpcomingVisits {
      visitDetailID recordID planID planTitle
      nextVisitDate nextVisitNotes createdAt
    }
  }
`

export const GET_ATTACHMENT = gql`
  query GetAttachment($attachmentId: Int!) {
    getAttachment(attachmentId: $attachmentId) {
      attachmentID recordID fileName storedFileName filePath
      fileExtension fileSizeKB attachmentType description
      attachmentDate thumbnailPath createdAt
    }
  }
`

export const GET_RECORD_ATTACHMENTS = gql`
  query GetRecordAttachments($recordId: Int!) {
    getRecordAttachments(recordId: $recordId) {
      attachmentID recordID fileName fileExtension fileSizeKB
      attachmentType description attachmentDate thumbnailPath createdAt
    }
  }
`

export const GET_ATTACHMENTS_BY_TYPE = gql`
  query GetAttachmentsByType($recordId: Int!, $attachmentType: String!) {
    getAttachmentsByType(recordId: $recordId, attachmentType: $attachmentType) {
      attachmentID fileName fileExtension fileSizeKB
      attachmentType description attachmentDate thumbnailPath createdAt
    }
  }
`// Queries.ts — أضف
export const GET_LAB_TESTS = gql`
  query labTests {
    labTests {
      labTestID testName unit referenceRange category
    }
  }
  
`
export const GET_IMAGING_TYPES = gql`
  query GetImagingTypes {
    imagingTypes {
      imagingTypeID typeName description
    }
  }
`
export const GET_VISIT_LAB_RESULTS = gql`
  query GetVisitLabResults($visitDetailId: Int!) {
    visitLabResults(visitDetailId: $visitDetailId) {
      resultID visitDetailID labTestID testName category
      result unit referenceRange notes attachmentID attachmentPath createdAt
    }
  }
`
export const GET_VISIT_IMAGING_RESULTS = gql`
  query GetVisitImagingResults($visitDetailId: Int!) {
    visitImagingResults(visitDetailId: $visitDetailId) {
      imagingResultID visitDetailID imagingTypeID typeName
      findings attachmentID attachmentPath createdAt
    }
  }
`

// Mutations.ts — أضف

export const ADD_VISIT_IMAGING_RESULT = gql`
  mutation AddVisitImagingResult($input: AddVisitImagingResultInput!) {
    addVisitImagingResult(input: $input) {
      success error
      data { imagingResultID imagingTypeID typeName findings attachmentPath }
    }
  }

`
export const DELETE_VISIT_IMAGING_RESULT = gql`
  mutation DeleteVisitImagingResult($imagingResultId: Int!) {
    deleteVisitImagingResult(imagingResultId: $imagingResultId) { success error }
  }

`
