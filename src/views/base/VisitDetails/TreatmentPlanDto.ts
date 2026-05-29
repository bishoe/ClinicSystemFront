 export interface TreatmentPlanDto {
  planID: number
  patientID: number
  patientName: string
  doctorID: number
  doctorName: string
  planType: string
  planTitle: string
  description?: string
  startDate: string
  targetDate?: string
  initialWeight?: number
  targetWeight?: number
  initialBMI?: number
  initialWaist?: number
  status: string
  completionDate?: string
  completionNotes?: string
  visitCount: number
  currentWeight?: number
  totalWeightLoss?: number
}

export interface VisitDetailDto {
  visitDetailID: number
  recordID: number
  planID?: number
  planTitle?: string
  appointmentID?: number
  weight?: number
  height?: number
  bmi?: number
  waistCircumference?: number
  hipCircumference?: number
  armCircumference?: number
  weightChangeSinceLastVisit?: number
  weightChangeSincePlanStart?: number
  dietCompliance?: string
  exerciseCompliance?: string
  medicationCompliance?: string
  visitSummary?: string
  doctorNotes?: string
  patientComplaints?: string
  dietPlan?: string
  exercisePlan?: string
  recommendations?: string
  nextVisitDate?: string
  nextVisitNotes?: string
  bloodSugar?: number
  hbA1c?: number
  cholesterol?: number
  triglycerides?: number
  createdAt: string
}

export interface MedicalAttachmentDto {
  attachmentID: number
  recordID: number
  fileName: string
  storedFileName: string
  filePath: string
  fileExtension?: string
  fileSizeKB?: number
  attachmentType: string
  description?: string
  attachmentDate?: string
  thumbnailPath?: string
  createdAt: string
}

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

export interface MutationPayload<T> {
  success: boolean
  data?: T
  error?: string
}
 