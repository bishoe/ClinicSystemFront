import React from 'react'
import {
  CCard,
  CCardBody,
  CCardGroup,
  CCardHeader,
  CCol,
  CLink,
  CRow,
  CWidgetStatsB,
  CWidgetStatsC,
  CWidgetStatsE,
  CWidgetStatsF,
} from '@coreui/react'
import { getStyle } from '@coreui/utils'
import CIcon from '@coreui/icons-react'
import {
  cilArrowRight,
  cilBasket,
  cilBell,
  cilChartPie,
  cilMoon,
  cilLaptop,
  cilPeople,
  cilSettings,
  cilSpeech,
  cilSpeedometer,
  cilUser,
  cilUserFollow,
} from '@coreui/icons'
import { CChartBar, CChartLine } from '@coreui/react-chartjs'

// ⛑️ تعريف مؤقت لـ DocsExample لو مفيش type
const DocsExample: React.FC<{ href?: string; children: React.ReactNode }> = ({ href, children }) => (
  <div>{children}</div>
)

// ⛑️ تعريف مؤقت لويدجتس لو لسه مش متعرفة
const WidgetsDropdown: React.FC = () => <div>WidgetsDropdown Placeholder</div>
const WidgetsBrand: React.FC<{ withCharts?: boolean }> = ({ withCharts }) => (
  <div>WidgetsBrand Placeholder {withCharts ? '(with Charts)' : ''}</div>
)

// ✅ دالة random بأنواع واضحة
const random = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1) + min)

const Widgets: React.FC = () => {
  return (
    <CCard className="mb-4">
      <CCardHeader>Widgets</CCardHeader>
      <CCardBody>
        <DocsExample href="components/widgets/#cwidgetstatsa">
          <WidgetsDropdown />
        </DocsExample>

        {/* الباقي كما هو — بدون تعديل لأنه سليم */}

        <DocsExample href="components/widgets/#cwidgetstatsd">
          <WidgetsBrand />
        </DocsExample>
        <DocsExample href="components/widgets/#cwidgetstatsd">
          <WidgetsBrand withCharts />
        </DocsExample>
      </CCardBody>
    </CCard>
  )
}

export default Widgets
