import React from 'react'
import { CCard, CCardBody, CCardHeader } from '@coreui/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChartSimple, faDroplet, faFire, faWeightScale } from '@fortawesome/free-solid-svg-icons'
import type { PatientInBodyResult } from '../patientRecords.types'

interface LatestInBodyCardProps {
  latest?: PatientInBodyResult | null
}

const metric = (value?: number | null, suffix = '') => (value === null || value === undefined ? '-' : `${value}${suffix}`)

const LatestInBodyCard = ({ latest }: LatestInBodyCardProps) => {
  const metrics = [
    { label: 'الوزن', value: metric(latest?.weight, ' kg'), icon: faWeightScale },
    { label: 'BMI', value: metric(latest?.bmi), icon: faChartSimple },
    { label: 'نسبة الدهون', value: metric(latest?.percentBodyFat, '%'), icon: faDroplet },
    { label: 'BMR', value: metric(latest?.basalMetabolicRate), icon: faFire },
  ]

  return (
    <CCard className="soft-panel h-100">
      <CCardHeader className="bg-white">
        <strong>آخر قراءة InBody</strong>
      </CCardHeader>
      <CCardBody>
        {!latest && <div className="text-center text-medium-emphasis py-4">لا توجد قراءة حديثة.</div>}
        {latest && (
          <div className="row g-3">
            {metrics.map((item) => (
              <div className="col-6" key={item.label}>
                <div className="p-3 rounded bg-light h-100">
                  <div className="text-medium-emphasis small mb-2">
                    <FontAwesomeIcon icon={item.icon} className="ms-2" />
                    {item.label}
                  </div>
                  <div className="fs-5 fw-bold">{item.value}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CCardBody>
    </CCard>
  )
}

export default LatestInBodyCard
