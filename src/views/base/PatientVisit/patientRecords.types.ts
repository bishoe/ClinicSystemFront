export type Maybe<T> = T | null | undefined

export interface PageInfo {
  hasNextPage: boolean
  hasPreviousPage: boolean
  startCursor?: Maybe<string>
  endCursor?: Maybe<string>
}

export interface PatientLabResult {
  patientLabResultID: number
  recordID?: Maybe<number>
  labTestID?: Maybe<number>
  resultValue?: Maybe<string>
  doctorNotes?: Maybe<string>
  attachmentID?: Maybe<number>
  createdAt?: Maybe<string>
  isActive?: Maybe<boolean>
}

export interface PatientImagingResult {
  imagingResultID: number
  recordID?: Maybe<number>
  imagingTypeID?: Maybe<number>
  findingDescription?: Maybe<string>
  attachmentID?: Maybe<number>
  createdAt?: Maybe<string>
  isActive?: Maybe<boolean>
}

export interface PatientInBodyResult {
  inBodyResultID: number
  recordID?: Maybe<number>
  patientID?: Maybe<number>
  weight?: Maybe<number>
  skeletalMuscleMass?: Maybe<number>
  bodyFatMass?: Maybe<number>
  bmi?: Maybe<number>
  percentBodyFat?: Maybe<number>
  totalBodyWater?: Maybe<number>
  visceralFatLevel?: Maybe<number>
  basalMetabolicRate?: Maybe<number>
  createdAt?: Maybe<string>
  isActive?: Maybe<boolean>
}

export interface StandardTreatmentPlan {
  standardPlanID: number
  planName: string
  description?: Maybe<string>
  defaultDurationDays?: Maybe<number>
  targetServiceType?: Maybe<string>
  createdAt?: Maybe<string>
  updatedAt?: Maybe<string>
  isActive: boolean
  isDeleted?: Maybe<boolean>
}

export interface LabTest {
  labTestID: number
  testName: string
  unit?: Maybe<string>
  referenceRange?: Maybe<string>
  category?: Maybe<string>
  isActive: boolean
}

export interface ImagingType {
  imagingTypeID: number
  typeName: string
  description?: Maybe<string>
  isActive: boolean
}

export interface Connection<TNode> {
  nodes: TNode[]
  pageInfo?: Maybe<PageInfo>
}

export interface VitalInput {
  bloodPressure?: Maybe<number>
  heartRate?: Maybe<number>
  weight?: Maybe<number>
  height?: Maybe<number>
  waistCircumference?: Maybe<number>
  hipCircumference?: Maybe<number>
}

export interface InBodyInput {
  weight: number
  bmi?: Maybe<number>
  percentBodyFat?: Maybe<number>
  skeletalMuscleMass?: Maybe<number>
  bodyFatMass?: Maybe<number>
  ffm?: Maybe<number>
  muscleMass?: Maybe<number>
  totalBodyWater?: Maybe<number>
  tbwPercent?: Maybe<number>
  boneMass?: Maybe<number>
  basalMetabolicRate?: Maybe<number>
  metabolicAge?: Maybe<number>
  visceralFatLevel?: Maybe<number>
  idealBodyWeight?: Maybe<number>
  degreeOfObesity?: Maybe<number>
  desirableRangeFatPct?: Maybe<string>
  desirableRangeFatMass?: Maybe<string>
  indicatorFatPct?: Maybe<string>
  indicatorBMI?: Maybe<string>
  indicatorVisceralFat?: Maybe<string>
  indicatorMuscleMass?: Maybe<string>
  indicatorBMR?: Maybe<string>
  impedance?: Maybe<number>
}

export interface LabResultInput {
  labTestID: number
  resultValue: string
  doctorNotes?: Maybe<string>
  attachmentID?: Maybe<number>
}

export interface ImagingResultInput {
  imagingTypeID: number
  findingDescription: string
  attachmentID?: Maybe<number>
}

export interface TreatmentPlanInput {
  standardPlanID?: Maybe<number>
  startDate: string
  endDate: string
  status: string
  customNotes?: Maybe<string>
}

export interface CreateVisitInput {
  patientID: number
  appointmentID?: Maybe<number>
  chiefComplaint?: Maybe<string>
  diagnosis?: Maybe<string>
  doctorID: number
  vitals?: Maybe<VitalInput>
  inBody?: Maybe<InBodyInput>
  labs?: Maybe<LabResultInput[]>
  imagings?: Maybe<ImagingResultInput[]>
  plan?: Maybe<TreatmentPlanInput>
}

export interface CreateStandardPlanInput {
  planName: string
  description: string
  targetCase: string
}

export interface UpdateStandardPlanInput extends CreateStandardPlanInput {
  standardPlanID: number
  isActive: boolean
}
