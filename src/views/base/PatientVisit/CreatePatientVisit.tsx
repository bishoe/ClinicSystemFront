import React, { FormEvent, useMemo, useState } from 'react'
 import { useMutation, useQuery } from '@apollo/client'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CFormInput,
  CFormLabel,
  CFormTextarea,
  CRow,
} from '@coreui/react'
import { CREATE_PATIENT_VISIT, GET_IMAGING_TYPES, GET_LAB_TESTS, GET_STANDARD_TREATMENT_PLANS } from './patientRecords.graphql'
import type { CreateVisitInput, ImagingResultInput, ImagingType, LabResultInput, LabTest, StandardTreatmentPlan } from './patientRecords.types'
import './patientRecords.css'

type SelectedLab = {
  labTestID: number
  testName: string
  unit?: string | null
  referenceRange?: string | null
  resultValue: string
  doctorNotes: string
  attachmentFile?: File | null
}

type SelectedImaging = {
  imagingTypeID: number
  typeName: string
  description?: string | null
  findingDescription: string
  attachmentFile?: File | null
}

const fallbackLabTests: LabTest[] = [
  { labTestID: 1, testName: 'CBC', unit: null, referenceRange: null, category: 'Blood', isActive: true },
  { labTestID: 2, testName: 'Fasting Blood Sugar', unit: 'mg/dL', referenceRange: '70-100', category: 'Diabetes', isActive: true },
  { labTestID: 3, testName: 'HbA1c', unit: '%', referenceRange: '< 5.7', category: 'Diabetes', isActive: true },
  { labTestID: 4, testName: 'Lipid Profile', unit: null, referenceRange: null, category: 'Cardiac', isActive: true },
  { labTestID: 5, testName: 'TSH', unit: 'mIU/L', referenceRange: '0.4-4.0', category: 'Hormones', isActive: true },
]

const fallbackImagingTypes: ImagingType[] = [
  { imagingTypeID: 1, typeName: 'X-Ray', description: 'Plain radiography', isActive: true },
  { imagingTypeID: 2, typeName: 'Ultrasound', description: 'Sonography scan', isActive: true },
  { imagingTypeID: 3, typeName: 'CT Scan', description: 'Computed tomography', isActive: true },
  { imagingTypeID: 4, typeName: 'MRI', description: 'Magnetic resonance imaging', isActive: true },
]

const toNumber = (value: any) => {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  return str === '' ? undefined : Number(str);
}

const toText = (value: any) => {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  return str === '' ? undefined : str;
}
const toDateTime = (value: string) => `${value}T00:00:00.000Z`
// const readParam = (name: string) => new URLSearchParams(window.location.search).get(name) ?? ''
const readParam = (name: string) => {
  const fullUrl = window.location.href;
  const queryString = fullUrl.split('?')[1] || '';
  const searchParams = new URLSearchParams(queryString);
  return searchParams.get(name) ?? '';
}
const normalize = (value?: string | null) => (value ?? '').toLowerCase().trim()
const apiBaseUrl = 'http://localhost:11787'

const CreatePatientVisit = () => {
  
const navigate = useNavigate()
const location = useLocation()
const state = location.state as any ?? {}
console.log('location:', location)
console.log('location.state:', location.state)
console.log('window.location.href:', window.location.href)
const patientID = state.patientID ?? ''
const doctorID = state.doctorID ?? ''
const appointmentID = state.appointmentID ?? ''
const patientName = state.patientName ?? ''
const doctorName = state.doctorName ?? ''
const clinicName = state.clinicName ?? ''
  const [chiefComplaint, setChiefComplaint] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  // InBody — الخانات الجديدة
const [bodyType, setBodyType] = useState('')
const [gender, setGender] = useState('')
const [age, setAge] = useState('')
const [clothesWeight, setClothesWeight] = useState('')
const [bodyFatMass, setBodyFatMass] = useState('')
const [ffm, setFfm] = useState('')
const [muscleMass, setMuscleMass] = useState('')
const [tbw, setTbw] = useState('')
const [tbwPercent, setTbwPercent] = useState('')
const [boneMass, setBoneMass] = useState('')
const [metabolicAge, setMetabolicAge] = useState('')
const [visceralFatLevel, setVisceralFatLevel] = useState('')
const [idealBodyWeight, setIdealBodyWeight] = useState('')
const [degreeOfObesity, setDegreeOfObesity] = useState('')
const [desirableRangeFatPct, setDesirableRangeFatPct] = useState('')
const [desirableRangeFatMass, setDesirableRangeFatMass] = useState('')
const [indicatorFatPct, setIndicatorFatPct] = useState('')
const [indicatorBMI, setIndicatorBMI] = useState('')
const [indicatorVisceralFat, setIndicatorVisceralFat] = useState('')
const [indicatorMuscleMass, setIndicatorMuscleMass] = useState('')
const [indicatorBMR, setIndicatorBMR] = useState('')
const [impedance, setImpedance] = useState('')
  const [waistCircumference, setWaistCircumference] = useState('')
  const [hipCircumference, setHipCircumference] = useState('')
  const [inBodyWeight, setInBodyWeight] = useState('')
  const [bmi, setBmi] = useState('')
  const [percentBodyFat, setPercentBodyFat] = useState('')
  const [skeletalMuscleMass, setSkeletalMuscleMass] = useState('')
  const [labSearch, setLabSearch] = useState('')
  const [isLabMenuOpen, setIsLabMenuOpen] = useState(false)
  const [selectedLabs, setSelectedLabs] = useState<SelectedLab[]>([])
  const [imagingSearch, setImagingSearch] = useState('')
  const [isImagingMenuOpen, setIsImagingMenuOpen] = useState(false)
  const [selectedImagings, setSelectedImagings] = useState<SelectedImaging[]>([])
const [selectedPlan, setSelectedPlan] = useState<StandardTreatmentPlan | null>(null)
const [planSearch, setPlanSearch] = useState('')
const [isPlanMenuOpen, setIsPlanMenuOpen] = useState(false) 
 const [planStatus, setPlanStatus] = useState('Active')
  const [planStartDate, setPlanStartDate] = useState('')
  const [planEndDate, setPlanEndDate] = useState('')
  const [customNotes, setCustomNotes] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [isUploadingFiles, setIsUploadingFiles] = useState(false)

  const labTestsQuery = useQuery<{ labTests: LabTest[] }>(GET_LAB_TESTS, { errorPolicy: 'all' })
  const imagingTypesQuery = useQuery<{ imagingTypes: ImagingType[] }>(GET_IMAGING_TYPES, { errorPolicy: 'all' })
  const plansQuery = useQuery<{ standardTreatmentPlans: StandardTreatmentPlan[] }>(GET_STANDARD_TREATMENT_PLANS, { errorPolicy: 'all' })
  const [createVisit, createVisitState] = useMutation(CREATE_PATIENT_VISIT)

  const labTests = useMemo(
    () => (labTestsQuery.data?.labTests?.length ? labTestsQuery.data.labTests : fallbackLabTests).filter((test) => test.isActive !== false),
    [labTestsQuery.data],
  )

  const imagingTypes = useMemo(
    () =>
      (imagingTypesQuery.data?.imagingTypes?.length ? imagingTypesQuery.data.imagingTypes : fallbackImagingTypes).filter(
        (type) => type.isActive !== false,
      ),
    [imagingTypesQuery.data],
  )

  const filteredLabs = useMemo(() => {
    const search = normalize(labSearch)
    return labTests
      .filter((test) => !selectedLabs.some((selected) => selected.labTestID === test.labTestID))
      .filter((test) => {
        if (!search) return true
        return [test.testName, test.category, test.unit, test.referenceRange].some((field) => normalize(field).includes(search))
      })
      .slice(0, 10)
  }, [labSearch, labTests, selectedLabs])

  const filteredImagings = useMemo(() => {
    const search = normalize(imagingSearch)
    return imagingTypes
      .filter((type) => !selectedImagings.some((selected) => selected.imagingTypeID === type.imagingTypeID))
      .filter((type) => {
        if (!search) return true
        return [type.typeName, type.description].some((field) => normalize(field).includes(search))
      })
      .slice(0, 10)
  }, [imagingSearch, imagingTypes, selectedImagings])
const filteredPlans = useMemo(() => {
  const search = (planSearch ?? '').toLowerCase().trim()
  const plans = plansQuery.data?.standardTreatmentPlans ?? []
  return plans
    .filter((p) => !selectedPlan || p.standardPlanID !== selectedPlan.standardPlanID)
    .filter((p) => {
      if (!search) return true
      return [p.planName, p.targetServiceType, p.description].some((f) =>
        (f ?? '').toLowerCase().includes(search)
      )
    })
    .slice(0, 10)
}, [planSearch, plansQuery.data, selectedPlan])
  const addLab = (test: LabTest) => {
    setSelectedLabs((current) => [
      ...current,
      {
        labTestID: test.labTestID,
        testName: test.testName,
        unit: test.unit,
        referenceRange: test.referenceRange,
        resultValue: '',
        doctorNotes: '',
        attachmentFile: null,
      },
    ])
    setLabSearch('')
    setIsLabMenuOpen(false)
  }

  const updateLab = (labTestID: number, field: 'resultValue' | 'doctorNotes', value: string) => {
    setSelectedLabs((current) =>
      current.map((lab) => (lab.labTestID === labTestID ? { ...lab, [field]: value } : lab)),
    )
  }

  const updateLabFile = (labTestID: number, file?: File | null) => {
    setSelectedLabs((current) =>
      current.map((lab) => (lab.labTestID === labTestID ? { ...lab, attachmentFile: file ?? null } : lab)),
    )
  }

  const removeLab = (labTestID: number) => {
    setSelectedLabs((current) => current.filter((lab) => lab.labTestID !== labTestID))
  }

  const addImaging = (type: ImagingType) => {
    setSelectedImagings((current) => [
      ...current,
      {
        imagingTypeID: type.imagingTypeID,
        typeName: type.typeName,
        description: type.description,
        findingDescription: '',
        attachmentFile: null,
      },
    ])
    setImagingSearch('')
    setIsImagingMenuOpen(false)
  }

  const updateImaging = (imagingTypeID: number, findingDescription: string) => {
    setSelectedImagings((current) =>
      current.map((imaging) => (imaging.imagingTypeID === imagingTypeID ? { ...imaging, findingDescription } : imaging)),
    )
  }

  const updateImagingFile = (imagingTypeID: number, file?: File | null) => {
    setSelectedImagings((current) =>
      current.map((imaging) => (imaging.imagingTypeID === imagingTypeID ? { ...imaging, attachmentFile: file ?? null } : imaging)),
    )
  }

  const removeImaging = (imagingTypeID: number) => {
    setSelectedImagings((current) => current.filter((imaging) => imaging.imagingTypeID !== imagingTypeID))
  }

  const uploadVisitFile = async (
    recordID: number,
    file: File,
    attachmentType: 'LabResult' | 'Imaging',
    ids: { labTestID?: number; imagingTypeID?: number },
  ) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('recordId', String(recordID))
    formData.append('attachmentType', attachmentType)
    formData.append('description', attachmentType === 'LabResult' ? 'Lab result attachment' : 'Imaging attachment')

    if (ids.labTestID) formData.append('labTestId', String(ids.labTestID))
    if (ids.imagingTypeID) formData.append('imagingTypeId', String(ids.imagingTypeID))

    const response = await fetch(`${apiBaseUrl}/api/attachments/upload-visit-file`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    })

    if (!response.ok) {
      const body = await response.text()
      throw new Error(body || 'Upload failed')
    }

    return response.json()
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setUploadError('')

    const labs: LabResultInput[] = selectedLabs
      .filter((lab) => lab.resultValue.trim())
      .map((lab) => ({
        labTestID: lab.labTestID,
        resultValue: lab.resultValue.trim(),
        doctorNotes: toText(lab.doctorNotes),
      }))

    const imagings: ImagingResultInput[] = selectedImagings
      .filter((imaging) => imaging.findingDescription.trim())
      .map((imaging) => ({
        imagingTypeID: imaging.imagingTypeID,
        findingDescription: imaging.findingDescription.trim(),
      }))

 const input: CreateVisitInput = {
      patientID: Number(patientID),
      doctorID: Number(doctorID),
      appointmentID: toNumber(appointmentID),
      chiefComplaint: toText(chiefComplaint),
      diagnosis: toText(diagnosis),
      vitals: {
        weight: toNumber(weight),
        height: toNumber(height),
        waistCircumference: toNumber(waistCircumference),
        hipCircumference: toNumber(hipCircumference),
      },
      inBody: inBodyWeight
        ? {
            weight: Number(inBodyWeight),
            bmi: toNumber(bmi),
            percentBodyFat: toNumber(percentBodyFat),
            skeletalMuscleMass: toNumber(skeletalMuscleMass),
            bodyFatMass: toNumber(bodyFatMass),
            ffm: toNumber(ffm),
            muscleMass: toNumber(muscleMass),
            totalBodyWater: toNumber(tbw),
            tbwPercent: toNumber(tbwPercent),
            boneMass: toNumber(boneMass),
            basalMetabolicRate: toNumber(indicatorBMR), 
            metabolicAge: toNumber(metabolicAge),
            visceralFatLevel: toNumber(visceralFatLevel),
            idealBodyWeight: toNumber(idealBodyWeight),
            degreeOfObesity: toNumber(degreeOfObesity),
            desirableRangeFatPct: toText(desirableRangeFatPct),
            desirableRangeFatMass: toText(desirableRangeFatMass),
            indicatorFatPct: toText(indicatorFatPct),
            indicatorBMI: toText(indicatorBMI),
            indicatorVisceralFat: toText(indicatorVisceralFat),
            indicatorMuscleMass: toText(indicatorMuscleMass),
            indicatorBMR: toText(indicatorBMR),
            impedance: toNumber(impedance),
          }
        : undefined,
      labs,
      imagings,
      plan:
        planStartDate && planEndDate
          ? {
standardPlanID: selectedPlan?.standardPlanID ?? undefined,
              startDate: toDateTime(planStartDate),
              endDate: toDateTime(planEndDate),
              status: planStatus,
              customNotes: toText(customNotes),
            }
          : undefined,
    }

    const result = await createVisit({ variables: { input } })
    const recordID = result.data?.createPatientVisit?.recordID

    if (!recordID) return

    const labFiles = selectedLabs.filter((lab) => lab.attachmentFile)
    const imagingFiles = selectedImagings.filter((imaging) => imaging.attachmentFile)

    if (labFiles.length || imagingFiles.length) {
      setIsUploadingFiles(true)
      try {
        await Promise.all([
          ...labFiles.map((lab) =>
            uploadVisitFile(recordID, lab.attachmentFile as File, 'LabResult', { labTestID: lab.labTestID }),
          ),
          ...imagingFiles.map((imaging) =>
            uploadVisitFile(recordID, imaging.attachmentFile as File, 'Imaging', { imagingTypeID: imaging.imagingTypeID }),
          ),
        ])
      } catch {
        setUploadError('تم حفظ الزيارة، لكن تعذر رفع بعض الصور.')
      } finally {
        setIsUploadingFiles(false)
      }
    }
    setTimeout(() => {
      navigate('/base/AppointmentsPage')
    }, 1500) // تأخير ثانية ونص علشان المريض يلحق يشوف رسالة النجاح الخضرا
  }

  return (
    <div className="patient-records visit-builder">
      <CCard className="visit-hero border-0 mb-4">
        <CCardBody className="p-4 p-lg-5">
          <div className="d-flex flex-column flex-lg-row justify-content-between gap-4">
            <div>
              <CBadge color="light" className="text-dark mb-3">زيارة جديدة</CBadge>
              <h2 className="mb-2">تسجيل تفاصيل الزيارة</h2>
              <p className="mb-0 text-white-50">
                بيانات المريض والطبيب قادمة من الموعد، ابدأ مباشرة بتسجيل الشكوى والتشخيص والقياسات.
              </p>
            </div>
         <div className="visit-hero-summary">
  <span style={{ background: 'rgba(99,153,34,0.18)', color: '#73e20b' }}>
    المريض: {patientName || `#${patientID || '-'}`}
  </span>
  <span style={{ background: 'rgba(23,130,180,0.18)', color: '#7cf' }}>
    الطبيب: {doctorName || `#${doctorID || '-'}`}
  </span>
  <span style={{ background: 'rgba(186,117,23,0.18)', color: '#fa0' }}>
    الموعد #{appointmentID || '-'}{clinicName ? ` — ${clinicName}` : ''}
  </span>
</div>
          </div>
        </CCardBody>
      </CCard>

      {!patientID || !doctorID ? (
        <CAlert color="warning">افتح هذه الصفحة من زر تسجيل تفاصيل الزيارة داخل صفحة المواعيد.</CAlert>
      ) : null}
      {createVisitState.error && <CAlert color="danger">تعذر حفظ الزيارة. راجع البيانات وحاول مرة أخرى.</CAlert>}
      {createVisitState.data && <CAlert color="success">تم حفظ الزيارة الطبية بنجاح.</CAlert>}
      {uploadError && <CAlert color="warning">{uploadError}</CAlert>}

      <form onSubmit={handleSubmit}>
        <CCard className="soft-panel mb-4">
          <CCardHeader className="bg-white">
            <strong>بيانات الموعد</strong>
          </CCardHeader>
          <CCardBody>
            <CRow className="g-3">
              <CCol md={4}>
                <div className="visit-readonly-card">
                  <small>المريض</small>
                  <strong>{patientName || `مريض #${patientID || '-'}`}</strong>
                </div>
              </CCol>
              <CCol md={4}>
                <div className="visit-readonly-card">
                  <small>الطبيب</small>
                  <strong>{doctorName || `طبيب #${doctorID || '-'}`}</strong>
                </div>
              </CCol>
              <CCol md={4}>
                <div className="visit-readonly-card">
                  <small>الموعد والعيادة</small>
                  <strong>#{appointmentID || '-'}</strong>
                  {clinicName && <span>{clinicName}</span>}
                </div>
              </CCol>
              <CCol md={6}>
                <CFormLabel>الشكوى الرئيسية</CFormLabel>
                <CFormTextarea rows={4} value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} />
              </CCol>
              <CCol md={6}>
                <CFormLabel>التشخيص</CFormLabel>
                <CFormTextarea rows={4} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        <CRow className="g-4">
          <CCol xl={6}>
            <CCard className="soft-panel h-100">
              <CCardHeader className="bg-white"><strong>القياسات الحيوية</strong></CCardHeader>
              <CCardBody>
                <CRow className="g-3">
                  <CCol md={6}>
                    <CFormLabel>الوزن</CFormLabel>
                    <CFormInput value={weight} onChange={(e) => setWeight(e.target.value)} />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel>الطول</CFormLabel>
                    <CFormInput value={height} onChange={(e) => setHeight(e.target.value)} />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel>محيط الخصر</CFormLabel>
                    <CFormInput value={waistCircumference} onChange={(e) => setWaistCircumference(e.target.value)} />
                  </CCol>
                  <CCol md={6}>
                    <CFormLabel>محيط الحوض</CFormLabel>
                    <CFormInput value={hipCircumference} onChange={(e) => setHipCircumference(e.target.value)} />
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>
          </CCol>

          <CCol xl={6}>
          <CCard className="soft-panel h-100">
  <CCardHeader className="bg-white"><strong>قياسات InBody</strong></CCardHeader>
  <CCardBody>
    <CRow className="g-3">
      {/* 1 */ }
      <CCol md={6}><CFormLabel>Body Type</CFormLabel><CFormInput value={bodyType} onChange={e => setBodyType(e.target.value)} /></CCol>
      {/* 2 */}
      <CCol md={6}><CFormLabel>Gender</CFormLabel><CFormInput value={gender} onChange={e => setGender(e.target.value)} /></CCol>
      {/* 3 */}
      <CCol md={6}><CFormLabel>Age</CFormLabel><CFormInput type="number" value={age} onChange={e => setAge(e.target.value)} /></CCol>
      {/* 4 */}
      <CCol md={6}><CFormLabel>Clothes Weight (kg)</CFormLabel><CFormInput value={clothesWeight} onChange={e => setClothesWeight(e.target.value)} /></CCol>
      {/* 5 */}
      <CCol md={6}><CFormLabel>Weight (kg)</CFormLabel><CFormInput value={inBodyWeight} onChange={e => setInBodyWeight(e.target.value)} /></CCol>
      {/* 6 */}
      <CCol md={6}><CFormLabel>Fat % </CFormLabel><CFormInput value={percentBodyFat} onChange={e => setPercentBodyFat(e.target.value)} /></CCol>
      {/* 7 */}
      <CCol md={6}><CFormLabel>Fat Mass (kg)</CFormLabel><CFormInput value={bodyFatMass} onChange={e => setBodyFatMass(e.target.value)} /></CCol>
      {/* 8 */}
      <CCol md={6}><CFormLabel>FFM (kg)</CFormLabel><CFormInput value={ffm} onChange={e => setFfm(e.target.value)} /></CCol>
      {/* 9 */}
      <CCol md={6}><CFormLabel>Muscle Mass (kg)</CFormLabel><CFormInput value={muscleMass} onChange={e => setMuscleMass(e.target.value)} /></CCol>
      {/* 10 */}
      <CCol md={6}><CFormLabel>TBW (L)</CFormLabel><CFormInput value={tbw} onChange={e => setTbw(e.target.value)} /></CCol>
      {/* 11 */}
      <CCol md={6}><CFormLabel>TBW %</CFormLabel><CFormInput value={tbwPercent} onChange={e => setTbwPercent(e.target.value)} /></CCol>
      {/* 12 */}
      <CCol md={6}><CFormLabel>Bone Mass (kg)</CFormLabel><CFormInput value={boneMass} onChange={e => setBoneMass(e.target.value)} /></CCol>
      {/* 13 */}
      <CCol md={6}><CFormLabel>BMR (kcal)</CFormLabel><CFormInput value={skeletalMuscleMass} onChange={e => setSkeletalMuscleMass(e.target.value)} /></CCol>
      {/* 14 */}
      <CCol md={6}><CFormLabel>Metabolic Age</CFormLabel><CFormInput type="number" value={metabolicAge} onChange={e => setMetabolicAge(e.target.value)} /></CCol>
      {/* 15 */}
      <CCol md={6}><CFormLabel>Visceral Fat Rating</CFormLabel><CFormInput type="number" value={visceralFatLevel} onChange={e => setVisceralFatLevel(e.target.value)} /></CCol>
      {/* 16 */}
      <CCol md={6}><CFormLabel>BMI</CFormLabel><CFormInput value={bmi} onChange={e => setBmi(e.target.value)} /></CCol>
      {/* 17 */}
      <CCol md={6}><CFormLabel>Ideal Body Weight (kg)</CFormLabel><CFormInput value={idealBodyWeight} onChange={e => setIdealBodyWeight(e.target.value)} /></CCol>
      {/* 18 */}
      <CCol md={6}><CFormLabel>Degree of Obesity (%)</CFormLabel><CFormInput value={degreeOfObesity} onChange={e => setDegreeOfObesity(e.target.value)} /></CCol>
      {/* 19 */}
      <CCol md={6}><CFormLabel>Desirable Range Fat %</CFormLabel><CFormInput placeholder="e.g. 18-28" value={desirableRangeFatPct} onChange={e => setDesirableRangeFatPct(e.target.value)} /></CCol>
      {/* 20 */}
      <CCol md={6}><CFormLabel>Desirable Range Fat Mass</CFormLabel><CFormInput placeholder="e.g. 12-20 kg" value={desirableRangeFatMass} onChange={e => setDesirableRangeFatMass(e.target.value)} /></CCol>
      {/* 21 */}
      <CCol md={6}><CFormLabel>Indicator Fat %</CFormLabel><CFormInput placeholder="Normal / High / Low" value={indicatorFatPct} onChange={e => setIndicatorFatPct(e.target.value)} /></CCol>
      {/* 22 */}
      <CCol md={6}><CFormLabel>Indicator BMI</CFormLabel><CFormInput placeholder="Normal / High / Low" value={indicatorBMI} onChange={e => setIndicatorBMI(e.target.value)} /></CCol>
      {/* 23 */}
      <CCol md={6}><CFormLabel>Indicator Visceral Fat Rating</CFormLabel><CFormInput placeholder="Normal / High" value={indicatorVisceralFat} onChange={e => setIndicatorVisceralFat(e.target.value)} /></CCol>
      {/* 24 */}
      <CCol md={6}><CFormLabel>Indicator Muscle Mass</CFormLabel><CFormInput placeholder="Normal / Low / High" value={indicatorMuscleMass} onChange={e => setIndicatorMuscleMass(e.target.value)} /></CCol>
      {/* 25 */}
      <CCol md={6}><CFormLabel>Indicator BMR</CFormLabel><CFormInput placeholder="Normal / Low" value={indicatorBMR} onChange={e => setIndicatorBMR(e.target.value)} /></CCol>
      {/* 26 */}
      <CCol md={6}><CFormLabel>Impedance (Ω)</CFormLabel><CFormInput value={impedance} onChange={e => setImpedance(e.target.value)} /></CCol>
    </CRow>
  </CCardBody>
</CCard>
          </CCol>

          <CCol xl={6}>
            <CCard className="soft-panel h-100">
              <CCardHeader className="bg-white"><strong>التحاليل</strong></CCardHeader>
              <CCardBody>
                <CFormLabel>اختيار التحليل</CFormLabel>
                <div className="smart-select mb-3">
                  <div className="smart-select-control">
                    <CFormInput
                      placeholder="ابحث باسم التحليل"
                      value={labSearch}
                      onFocus={() => setIsLabMenuOpen(true)}
                      onChange={(e) => {
                        setLabSearch(e.target.value)
                        setIsLabMenuOpen(true)
                      }}
                    />
                    <button className="smart-select-clear" type="button" onClick={() => setIsLabMenuOpen((open) => !open)}>
                      {isLabMenuOpen ? '×' : '⌄'}
                    </button>
                  </div>
                  {isLabMenuOpen && (
                    <div className="smart-select-menu">
                      {filteredLabs.map((test) => (
                        <button className="smart-select-option" key={test.labTestID} type="button" onMouseDown={() => addLab(test)}>
                          <span>
                            <strong>{test.testName}</strong>
                            <small>{[test.category, test.unit, test.referenceRange].filter(Boolean).join(' - ')}</small>
                          </span>
                          <CBadge color="info">اختيار</CBadge>
                        </button>
                      ))}
                      {filteredLabs.length === 0 && <div className="smart-select-empty">لا توجد نتائج</div>}
                    </div>
                  )}
                </div>

                {selectedLabs.map((lab) => (
                  <div className="visit-readonly-card mb-3" key={lab.labTestID}>
                    <div className="d-flex justify-content-between gap-2">
                      <div>
                        <small>التحليل</small>
                        <strong>{lab.testName}</strong>
                        <span>{[lab.unit, lab.referenceRange].filter(Boolean).join(' - ')}</span>
                      </div>
                      <CButton color="light" size="sm" type="button" onClick={() => removeLab(lab.labTestID)}>حذف</CButton>
                    </div>
                    <CFormLabel className="mt-3">النتيجة / النسبة</CFormLabel>
                    <CFormInput className="mb-3" value={lab.resultValue} onChange={(e) => updateLab(lab.labTestID, 'resultValue', e.target.value)} />
                    <CFormLabel>ملاحظات الطبيب</CFormLabel>
                    <CFormTextarea rows={3} value={lab.doctorNotes} onChange={(e) => updateLab(lab.labTestID, 'doctorNotes', e.target.value)} />
                    <CFormLabel className="mt-3">صورة التحليل</CFormLabel>
                    <CFormInput
                      type="file"
                      accept="image/*,.pdf,.dcm"
                      onChange={(e) => updateLabFile(lab.labTestID, e.target.files?.[0])}
                    />
                  </div>
                ))}
              </CCardBody>
            </CCard>
          </CCol>

          <CCol xl={6}>
            <CCard className="soft-panel h-100">
              <CCardHeader className="bg-white"><strong>الأشعات</strong></CCardHeader>
              <CCardBody>
                <CFormLabel>اختيار الأشعة</CFormLabel>
                <div className="smart-select mb-3">
                  <div className="smart-select-control">
                    <CFormInput
                      placeholder="ابحث باسم الأشعة"
                      value={imagingSearch}
                      onFocus={() => setIsImagingMenuOpen(true)}
                      onChange={(e) => {
                        setImagingSearch(e.target.value)
                        setIsImagingMenuOpen(true)
                      }}
                    />
                    <button className="smart-select-clear" type="button" onClick={() => setIsImagingMenuOpen((open) => !open)}>
                      {isImagingMenuOpen ? '×' : '⌄'}
                    </button>
                  </div>
                  {isImagingMenuOpen && (
                    <div className="smart-select-menu">
                      {filteredImagings.map((type) => (
                        <button className="smart-select-option" key={type.imagingTypeID} type="button" onMouseDown={() => addImaging(type)}>
                          <span>
                            <strong>{type.typeName}</strong>
                            <small>{type.description}</small>
                          </span>
                          <CBadge color="info">اختيار</CBadge>
                        </button>
                      ))}
                      {filteredImagings.length === 0 && <div className="smart-select-empty">لا توجد نتائج</div>}
                    </div>
                  )}
                </div>

                {selectedImagings.map((imaging) => (
                  <div className="visit-readonly-card mb-3" key={imaging.imagingTypeID}>
                    <div className="d-flex justify-content-between gap-2">
                      <div>
                        <small>الأشعة</small>
                        <strong>{imaging.typeName}</strong>
                        <span>{imaging.description}</span>
                      </div>
                      <CButton color="light" size="sm" type="button" onClick={() => removeImaging(imaging.imagingTypeID)}>حذف</CButton>
                    </div>
                    <CFormLabel className="mt-3">وصف النتيجة والملاحظات</CFormLabel>
                    <CFormTextarea rows={5} value={imaging.findingDescription} onChange={(e) => updateImaging(imaging.imagingTypeID, e.target.value)} />
                    <CFormLabel className="mt-3">صورة الأشعة</CFormLabel>
                    <CFormInput
                      type="file"
                      accept="image/*,.pdf,.dcm"
                      onChange={(e) => updateImagingFile(imaging.imagingTypeID, e.target.files?.[0])}
                    />
                  </div>
                ))}
              </CCardBody>
            </CCard>
          </CCol>

    <CCol xs={12}>
  <CCard className="soft-panel">
    <CCardHeader className="bg-white"><strong>الخطة العلاجية</strong></CCardHeader>
    <CCardBody>
      <CRow className="g-3">
        <CCol md={6}>
          <CFormLabel>الخطة القياسية</CFormLabel>
          <div className="smart-select mb-1">
            <div className="smart-select-control">
              <CFormInput
                placeholder="ابحث باسم الخطة أو نوع الخدمة"
                value={selectedPlan ? selectedPlan.planName : planSearch}
                onFocus={() => { setPlanSearch(''); setIsPlanMenuOpen(true) }}
                onChange={(e) => {
                  setSelectedPlan(null)
                  setPlanSearch(e.target.value)
                  setIsPlanMenuOpen(true)
                }}
              />
              {selectedPlan && (
                <button
                  className="smart-select-clear"
                  type="button"
                  onClick={() => { setSelectedPlan(null); setPlanSearch('') }}
                >×</button>
              )}
              {!selectedPlan && (
                <button className="smart-select-clear" type="button" onClick={() => setIsPlanMenuOpen((o) => !o)}>
                  {isPlanMenuOpen ? '×' : '⌄'}
                </button>
              )}
            </div>
            {isPlanMenuOpen && !selectedPlan && (
              <div className="smart-select-menu">
                {filteredPlans.map((plan) => (
                  <button
                    className="smart-select-option"
                    key={plan.standardPlanID}
                    type="button"
                    onMouseDown={() => {
                      setSelectedPlan(plan)
                      setPlanSearch('')
                      setIsPlanMenuOpen(false)
                    }}
                  >
                    <span>
                      <strong>{plan.planName}</strong>
                      <small>{plan.targetServiceType}</small>
                    </span>
                    <CBadge color="info">اختيار</CBadge>
                  </button>
                ))}
                {filteredPlans.length === 0 && (
                  <div className="smart-select-empty">لا توجد خطط متاحة</div>
                )}
              </div>
            )}
          </div>
          {selectedPlan?.description && (
            <small style={{ color: 'var(--color-text-secondary)' }}>{selectedPlan.description}</small>
          )}
        </CCol>

        <CCol md={3}>
          <CFormLabel>تاريخ البداية</CFormLabel>
          <CFormInput type="date" value={planStartDate} onChange={(e) => setPlanStartDate(e.target.value)} />
        </CCol>
        <CCol md={3}>
          <CFormLabel>تاريخ النهاية</CFormLabel>
          <CFormInput type="date" value={planEndDate} onChange={(e) => setPlanEndDate(e.target.value)} />
        </CCol>

        <CCol xs={12}>
          <CFormLabel>الحالة</CFormLabel>
          <div className="d-flex gap-2 flex-wrap mt-1">
            {(['Active', 'Pending', 'Completed', 'Cancelled'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setPlanStatus(s)}
                style={{
                  padding: '6px 18px',
                  borderRadius: 'var(--border-radius-md)',
                  border: '0.5px solid',
                  fontSize: '14px',
                  cursor: 'pointer',
                  borderColor: planStatus === s ? 'transparent' : 'var(--color-border-secondary)',
                  background: planStatus === s
                    ? s === 'Active' ? 'var(--color-background-success)'
                      : s === 'Pending' ? 'var(--color-background-warning)'
                      : s === 'Completed' ? 'var(--color-background-info)'
                      : 'var(--color-background-danger)'
                    : 'var(--color-background-secondary)',
                  color: planStatus === s
                    ? s === 'Active' ? 'var(--color-text-success)'
                      : s === 'Pending' ? 'var(--color-text-warning)'
                      : s === 'Completed' ? 'var(--color-text-info)'
                      : 'var(--color-text-danger)'
                    : 'var(--color-text-secondary)',
                }}
              >
                {s === 'Active' ? 'نشطة' : s === 'Pending' ? 'معلقة' : s === 'Completed' ? 'منتهية' : 'ملغاة'}
              </button>
            ))}
          </div>
        </CCol>

        <CCol xs={12}>
          <CFormLabel>ملاحظات مخصصة</CFormLabel>
          <CFormTextarea rows={3} value={customNotes} onChange={(e) => setCustomNotes(e.target.value)} />
        </CCol>
      </CRow>
    </CCardBody>
  </CCard>
</CCol>
        </CRow>

        <div className="visit-savebar">
          <div>
            <strong>جاهز للحفظ؟</strong>
            <span>سيتم إنشاء زيارة وربطها بالموعد الحالي.</span>
          </div>
          <CButton color="primary" type="submit" disabled={createVisitState.loading || isUploadingFiles || !patientID || !doctorID}>
            {createVisitState.loading || isUploadingFiles ? 'جاري الحفظ...' : 'حفظ الزيارة'}
          </CButton>
        </div>
      </form>
    </div>
  )
}

export default CreatePatientVisit
