import React from 'react'
import { CBadge, CCard, CCardBody, CCardHeader, CSpinner } from '@coreui/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faImage, faPaperclip } from '@fortawesome/free-solid-svg-icons'
import type { PatientImagingResult } from '../patientRecords.types'

interface PatientImagingTimelineProps {
  imagings: PatientImagingResult[]
  loading?: boolean
}

const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString('ar-EG') : '-')

const PatientImagingTimeline = ({ imagings, loading }: PatientImagingTimelineProps) => (
  <CCard className="soft-panel h-100">
    <CCardHeader className="d-flex align-items-center justify-content-between bg-white">
      <strong>سجل الأشعة</strong>
      {loading && <CSpinner size="sm" />}
    </CCardHeader>
    <CCardBody>
      {imagings.length === 0 && <div className="text-center text-medium-emphasis py-4">لا توجد أشعة مسجلة.</div>}
      <div className="timeline">
        {imagings.map((item) => (
          <div className="timeline-item" key={item.imagingResultID}>
            <div className="d-flex align-items-start justify-content-between gap-3">
              <div>
                <div className="fw-bold">
                  <FontAwesomeIcon icon={faImage} className="ms-2 text-info" />
                  نوع الأشعة #{item.imagingTypeID ?? '-'}
                </div>
                <div className="text-medium-emphasis small mb-2">{formatDate(item.createdAt)}</div>
                <div>{item.findingDescription || 'لا توجد ملاحظات.'}</div>
              </div>
              {item.attachmentID && (
                <CBadge color="info" className="d-inline-flex align-items-center gap-2">
                  <FontAwesomeIcon icon={faPaperclip} />
                  مرفق
                </CBadge>
              )}
            </div>
          </div>
        ))}
      </div>
    </CCardBody>
  </CCard>
)

export default PatientImagingTimeline
