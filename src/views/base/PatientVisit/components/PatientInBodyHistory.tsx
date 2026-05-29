import React from 'react'
import { CCard, CCardBody, CCardHeader, CSpinner, CTable } from '@coreui/react'
import type { PatientInBodyResult } from '../patientRecords.types'

interface PatientInBodyHistoryProps {
  items: PatientInBodyResult[]
  loading?: boolean
}

const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString('ar-EG') : '-')
const metric = (value?: number | null) => (value === null || value === undefined ? '-' : value)

const PatientInBodyHistory = ({ items, loading }: PatientInBodyHistoryProps) => (
  <CCard className="soft-panel h-100">
    <CCardHeader className="d-flex align-items-center justify-content-between bg-white">
      <strong>تاريخ InBody</strong>
      {loading && <CSpinner size="sm" />}
    </CCardHeader>
    <CCardBody className="p-0">
      <CTable responsive hover className="mb-0 align-middle">
        <thead>
          <tr>
            <th>التاريخ</th>
            <th>الوزن</th>
            <th>BMI</th>
            <th>العضلات</th>
            <th>الدهون</th>
            <th>المياه</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center text-medium-emphasis py-4">
                لا توجد قراءات InBody.
              </td>
            </tr>
          )}
          {items.map((item) => (
            <tr key={item.inBodyResultID}>
              <td>{formatDate(item.createdAt)}</td>
              <td>{metric(item.weight)}</td>
              <td>{metric(item.bmi)}</td>
              <td>{metric(item.skeletalMuscleMass)}</td>
              <td>{metric(item.bodyFatMass)}</td>
              <td>{metric(item.totalBodyWater)}</td>
            </tr>
          ))}
        </tbody>
      </CTable>
    </CCardBody>
  </CCard>
)

export default PatientInBodyHistory
