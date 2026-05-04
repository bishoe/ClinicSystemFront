import React, { useEffect, useRef } from 'react'
import {
  CRow,
  CCol,
  CDropdown,
  CDropdownMenu,
  CDropdownItem,
  CDropdownToggle,
  CWidgetStatsA,
} from '@coreui/react'
import { getStyle } from '@coreui/utils'
import { CChartBar, CChartLine } from '@coreui/react-chartjs'
import CIcon from '@coreui/icons-react'
import { cilArrowBottom, cilArrowTop, cilOptions } from '@coreui/icons'

interface WidgetsDropdownProps {
  className?: string
  withCharts?: boolean
}

const WidgetsDropdown: React.FC<WidgetsDropdownProps> = ({ className }) => {
  const widgetChartRef1 = useRef<any>(null)
  const widgetChartRef2 = useRef<any>(null)

  useEffect(() => {
    document.documentElement.addEventListener('ColorSchemeChange', () => {
      if (widgetChartRef1.current) {
        setTimeout(() => {
          widgetChartRef1.current.data.datasets[0].pointBackgroundColor = getStyle('--cui-primary')
          widgetChartRef1.current.update()
        })
      }

      if (widgetChartRef2.current) {
        setTimeout(() => {
          widgetChartRef2.current.data.datasets[0].pointBackgroundColor = getStyle('--cui-info')
          widgetChartRef2.current.update()
        })
      }
    })
  }, [])

  return (
    <CRow className={className} xs={{ gutter: 4 }}>
      {/* ... نفس مكونات CCol بدون تغيير ... */}
      {/* الكود داخل الـ return مش متغير، فقط عرفنا الـ props والـ ref بأنواع واضحة */}
    </CRow>
  )
}

export default WidgetsDropdown
