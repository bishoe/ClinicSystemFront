import React, { useEffect, useState } from 'react'
import {
  CButton,
  CFormInput,
  CFormLabel,
  CFormTextarea,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
} from '@coreui/react'
import type { PatientLabResult } from '../patientRecords.types'

interface LabEditModalProps {
  lab?: PatientLabResult | null
  visible: boolean
  saving?: boolean
  onClose: () => void
  onSave: (labResultId: number, newValue: string, notes: string) => Promise<void> | void
}

const LabEditModal = ({ lab, visible, saving, onClose, onSave }: LabEditModalProps) => {
  const [newValue, setNewValue] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    setNewValue(lab?.resultValue ?? '')
    setNotes(lab?.doctorNotes ?? '')
  }, [lab])

  const handleSave = async () => {
    if (!lab) return
    await onSave(lab.patientLabResultID, newValue, notes)
  }

  return (
    <CModal visible={visible} onClose={onClose} alignment="center">
      <CModalHeader>
        <CModalTitle>تعديل نتيجة التحليل</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <div className="mb-3">
          <CFormLabel>النتيجة الجديدة</CFormLabel>
          <CFormInput value={newValue} onChange={(event) => setNewValue(event.target.value)} />
        </div>
        <div>
          <CFormLabel>ملاحظات الطبيب</CFormLabel>
          <CFormTextarea rows={4} value={notes} onChange={(event) => setNotes(event.target.value)} />
        </div>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" variant="outline" onClick={onClose}>
          إلغاء
        </CButton>
        <CButton color="primary" disabled={saving || !newValue.trim()} onClick={handleSave}>
          {saving ? 'جاري الحفظ...' : 'حفظ التعديل'}
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

export default LabEditModal
