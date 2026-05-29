import React, { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@apollo/client'
import { CAlert, CCol, CRow } from '@coreui/react'
import {
  GET_LATEST_INBODY,
  GET_PATIENT_IMAGING_HISTORY,
  GET_PATIENT_INBODY_HISTORY,
  GET_PATIENT_LAB_HISTORY,
  UPDATE_PATIENT_LAB_VALUE,
} from './patientRecords.graphql'
import type { Connection, PatientImagingResult, PatientInBodyResult, PatientLabResult } from './patientRecords.types'
import PatientRecordSummary from './components/PatientRecordSummary'
import PatientLabsTable from './components/PatientLabsTable'
import PatientImagingTimeline from './components/PatientImagingTimeline'
import PatientInBodyHistory from './components/PatientInBodyHistory'
import LatestInBodyCard from './components/LatestInBodyCard'
import LabEditModal from './components/LabEditModal'
import './patientRecords.css'

interface PatientRecordsDashboardProps {
  patientId?: number
}

const readPatientId = (patientId?: number) => {
  if (patientId) return patientId
  const params = new URLSearchParams(window.location.search)
  return Number(params.get('patientId') || 0)
}

const PatientRecordsDashboard = ({ patientId: patientIdProp }: PatientRecordsDashboardProps) => {
  const patientId = readPatientId(patientIdProp)
  const [selectedLab, setSelectedLab] = useState<PatientLabResult | null>(null)

  const labsQuery = useQuery<{ patientLabHistory: Connection<PatientLabResult> }>(GET_PATIENT_LAB_HISTORY, {
    variables: { patientId, first: 20 },
    skip: !patientId,
  })
  const imagingQuery = useQuery<{ patientImagingHistory: Connection<PatientImagingResult> }>(
    GET_PATIENT_IMAGING_HISTORY,
    { variables: { patientId, first: 20 }, skip: !patientId },
  )
  const inBodyQuery = useQuery<{ patientInBodyHistory: Connection<PatientInBodyResult> }>(
    GET_PATIENT_INBODY_HISTORY,
    { variables: { patientId, first: 20 }, skip: !patientId },
  )
  const latestQuery = useQuery<{ latestInBody: PatientInBodyResult }>(GET_LATEST_INBODY, {
    variables: { patientId },
    skip: !patientId,
  })

  const [updateLab, updateLabState] = useMutation(UPDATE_PATIENT_LAB_VALUE, {
    refetchQueries: [{ query: GET_PATIENT_LAB_HISTORY, variables: { patientId, first: 20 } }],
  })

  const labs = useMemo(() => labsQuery.data?.patientLabHistory?.nodes ?? [], [labsQuery.data])
  const imagings = useMemo(() => imagingQuery.data?.patientImagingHistory?.nodes ?? [], [imagingQuery.data])
  const inBodyItems = useMemo(() => inBodyQuery.data?.patientInBodyHistory?.nodes ?? [], [inBodyQuery.data])

  const error = labsQuery.error || imagingQuery.error || inBodyQuery.error || latestQuery.error

  const handleSaveLab = async (labResultId: number, newValue: string, notes: string) => {
    await updateLab({ variables: { labResultId, newValue, notes } })
    setSelectedLab(null)
  }

  if (!patientId) {
    return (
      <div className="patient-records">
        <CAlert color="warning">برجاء تمرير patientId في الرابط، مثال: ?patientId=1</CAlert>
      </div>
    )
  }

  return (
    <div className="patient-records">
      {error && <CAlert color="danger">حدث خطأ أثناء تحميل بيانات الملف الطبي.</CAlert>}
      <PatientRecordSummary
        patientId={patientId}
        labsCount={labs.length}
        imagingCount={imagings.length}
        inBodyCount={inBodyItems.length}
        latestInBody={latestQuery.data?.latestInBody}
      />

      <CRow className="g-4">
        <CCol xl={8}>
          <PatientLabsTable labs={labs} loading={labsQuery.loading} onEdit={setSelectedLab} />
        </CCol>
        <CCol xl={4}>
          <LatestInBodyCard latest={latestQuery.data?.latestInBody} />
        </CCol>
        <CCol xl={6}>
          <PatientImagingTimeline imagings={imagings} loading={imagingQuery.loading} />
        </CCol>
        <CCol xl={6}>
          <PatientInBodyHistory items={inBodyItems} loading={inBodyQuery.loading} />
        </CCol>
      </CRow>

      <LabEditModal
        lab={selectedLab}
        visible={Boolean(selectedLab)}
        saving={updateLabState.loading}
        onClose={() => setSelectedLab(null)}
        onSave={handleSaveLab}
      />
    </div>
  )
}

export default PatientRecordsDashboard
