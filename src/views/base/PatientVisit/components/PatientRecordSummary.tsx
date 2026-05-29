import React from 'react'
import { CCard, CCardBody, CCol, CRow } from '@coreui/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDumbbell, faFileMedical, faFlask, faXRay } from '@fortawesome/free-solid-svg-icons'
import type { PatientInBodyResult } from '../patientRecords.types'

interface PatientRecordSummaryProps {
  patientId: number
  labsCount: number
  imagingCount: number
  inBodyCount: number
  latestInBody?: PatientInBodyResult | null
}

const PatientRecordSummary = ({
  patientId,
  labsCount,
  imagingCount,
  inBodyCount,
  latestInBody,
}: PatientRecordSummaryProps) => {
  const items = [
    { label: 'رقم المريض', value: patientId, icon: faFileMedical, color: '#126581' },
    { label: 'التحاليل', value: labsCount, icon: faFlask, color: '#20967a' },
    { label: 'الأشعة', value: imagingCount, icon: faXRay, color: '#d97706' },
    { label: 'قراءات InBody', value: inBodyCount, icon: faDumbbell, color: '#7c3aed' },
  ]

  return (
    <>
      <CCard className="medical-hero mb-4">
        <CCardBody className="p-4 p-lg-5">
          <div className="d-flex flex-column flex-lg-row justify-content-between gap-4">
            <div>
              <div className="text-white-50 mb-2">الملف الطبي</div>
              <h2 className="mb-2">متابعة نتائج المريض #{patientId}</h2>
              <p className="mb-0 text-white-50">
                التحاليل، الأشعة، قياسات InBody، والخطط العلاجية في شاشة واحدة.
              </p>
            </div>
            <div className="text-lg-end">
              <div className="text-white-50">آخر وزن مسجل</div>
              <div className="display-6 fw-bold">
                {latestInBody?.weight ? `${latestInBody.weight} kg` : 'غير متاح'}
              </div>
            </div>
          </div>
        </CCardBody>
      </CCard>

      <CRow className="g-3 mb-4">
        {items.map((item) => (
          <CCol sm={6} xl={3} key={item.label}>
            <CCard className="metric-card">
              <CCardBody>
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <div className="text-medium-emphasis small">{item.label}</div>
                    <div className="fs-3 fw-bold">{item.value}</div>
                  </div>
                  <span className="metric-icon" style={{ background: item.color }}>
                    <FontAwesomeIcon icon={item.icon} />
                  </span>
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        ))}
      </CRow>
    </>
  )
}

export default PatientRecordSummary
