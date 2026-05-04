import React, { useRef, useState } from 'react'
import {
  CCard,
  CCardHeader,
  CCardBody,
  CButton,
  CRow,
  CCol,
  CToast,
  CToastBody,
  CToastClose,
  CToastHeader,
  CToaster,
} from '@coreui/react'

const Toasts = () => {
  const [toasts, setToasts] = useState<React.ReactElement[]>([])
  const toasterRef = useRef<HTMLDivElement>(null)

  const exampleToast = (
    <CToast>
      <CToastHeader closeButton>
        <svg
          className="rounded me-2"
          width="20"
          height="20"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
          role="img"
        >
          <rect width="100%" height="100%" fill="#007aff"></rect>
        </svg>
        <strong className="me-auto">CoreUI for React.js</strong>
        <small>7 min ago</small>
      </CToastHeader>
      <CToastBody>Hello, world! This is a toast message.</CToastBody>
    </CToast>
  )

  const handleClick = () => {
    setToasts([...toasts, exampleToast])
  }

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>React Toast</strong> <small>Example</small>
          </CCardHeader>
          <CCardBody>
            <CButton color="primary" onClick={handleClick}>
              Send a toast
            </CButton>
           </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default Toasts
