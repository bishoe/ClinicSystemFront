import React from 'react'
import { CBadge, CButton, CCard, CCardBody, CCardHeader, CSpinner, CTable } from '@coreui/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons'
import type { PatientLabResult } from '../patientRecords.types'

interface PatientLabsTableProps {
  labs: PatientLabResult[]
  loading?: boolean
  onEdit: (lab: PatientLabResult) => void
}

const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString('ar-EG') : '-')

const PatientLabsTable = ({ labs, loading, onEdit }: PatientLabsTableProps) => (
  <CCard className="soft-panel h-100">
    <CCardHeader className="d-flex align-items-center justify-content-between bg-white">
      <strong>نتائج التحاليل</strong>
      {loading && <CSpinner size="sm" />}
    </CCardHeader>
    <CCardBody className="p-0">
      <CTable responsive hover className="mb-0 align-middle">
        <thead>
          <tr>
            <th>كود التحليل</th>
            <th>النتيجة</th>
            <th>ملاحظات الطبيب</th>
            <th>التاريخ</th>
            <th>الحالة</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {labs.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center text-medium-emphasis py-4">
                لا توجد تحاليل مسجلة.
              </td>
            </tr>
          )}
          {labs.map((lab) => (
            <tr key={lab.patientLabResultID}>
              <td>{lab.labTestID ?? '-'}</td>
              <td className="fw-semibold">{lab.resultValue || '-'}</td>
              <td>{lab.doctorNotes || '-'}</td>
              <td>{formatDate(lab.createdAt)}</td>
              <td>
                <CBadge color={lab.isActive === false ? 'secondary' : 'success'}>
                  {lab.isActive === false ? 'غير نشط' : 'نشط'}
                </CBadge>
              </td>
              <td className="text-end">
                <CButton color="primary" variant="ghost" size="sm" onClick={() => onEdit(lab)}>
                  <FontAwesomeIcon icon={faPenToSquare} />
                </CButton>
              </td>
            </tr>
          ))}
        </tbody>
      </CTable>
    </CCardBody>
  </CCard>
)

export default PatientLabsTable
