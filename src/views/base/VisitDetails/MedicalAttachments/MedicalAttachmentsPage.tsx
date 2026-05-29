import React, { useState, useRef } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import {
  CCard, CCardBody, CCol, CRow, CButton, CBadge,
  CSpinner, CAlert, CModal, CModalHeader, CModalTitle, CModalBody,
  CModalFooter, CFormInput, CFormLabel, CFormSelect, CForm,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilTrash, cilReload, cilCloudDownload } from '@coreui/icons'
import { CREATE_ATTACHMENT, DELETE_ATTACHMENT } from '../Mutations'
 
import { GET_RECORD_ATTACHMENTS } from '../Queries'
import { MedicalAttachmentDto } from '../TreatmentPlanDto'

const TYPE_ICON: Record<string, string> = {
  LabResult: 'fas fa-vial', XRay: 'fas fa-radiation', MRI: 'fas fa-brain',
  CTScan: 'fas fa-lungs', Ultrasound: 'fas fa-wave-square', ECG: 'fas fa-heartbeat',
  Prescription: 'fas fa-prescription', Other: 'fas fa-paperclip',
}
const TYPE_COLOR: Record<string, string> = {
  LabResult: '#e74c3c', XRay: '#8e44ad', MRI: '#2980b9',
  CTScan: '#16a085', Ultrasound: '#d35400', ECG: '#c0392b',
  Prescription: '#27ae60', Other: '#7f8c8d',
}
const TYPE_LABELS: Record<string, string> = {
  LabResult: 'تحليل', XRay: 'أشعة سينية', MRI: 'رنين مغناطيسي',
  CTScan: 'أشعة مقطعية', Ultrasound: 'سونار', ECG: 'رسم قلب',
  Prescription: 'روشتة', Other: 'أخرى',
}
const ALL_TYPES = Object.keys(TYPE_LABELS)

interface Props { recordID: number }

const MedicalAttachmentsPage: React.FC<Props> = ({ recordID }) => {
  const [showModal, setShowModal] = useState(false)
  const [deleteId, setDeleteId]   = useState<number|null>(null)
  const [filterType, setFilterType] = useState('')
  const [alert, setAlert]         = useState<{type:'success'|'danger';msg:string}|null>(null)
  const [form, setForm] = useState({
    fileName: '', storedFileName: '', filePath: '',
    fileExtension: '', fileSizeKB: '', attachmentType: 'Other',
    description: '', attachmentDate: '', thumbnailPath: '',
  })
  const fileRef = useRef<HTMLInputElement>(null)

  const { data, loading, refetch } = useQuery(GET_RECORD_ATTACHMENTS, {
    variables: { recordId: recordID },
    fetchPolicy: 'cache-and-network',
  })

  const [createAttachment, { loading: creating }] = useMutation(CREATE_ATTACHMENT, {
    onCompleted: d => {
      if (d.createAttachment.success) {
        setAlert({ type: 'success', msg: 'تم رفع المرفق' })
        setShowModal(false)
        setForm({ fileName:'', storedFileName:'', filePath:'', fileExtension:'', fileSizeKB:'', attachmentType:'Other', description:'', attachmentDate:'', thumbnailPath:'' })
        refetch()
      } else setAlert({ type: 'danger', msg: d.createAttachment.error })
    },
  })

  const [deleteAttachment] = useMutation(DELETE_ATTACHMENT, {
    onCompleted: () => { setDeleteId(null); refetch() },
  })

  const items: MedicalAttachmentDto[] = (data?.getRecordAttachments ?? [])
    .filter((a: MedicalAttachmentDto) => !filterType || a.attachmentType === filterType)

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }))

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const ext = file.name.split('.').pop() ?? ''
    setForm(prev => ({
      ...prev,
      fileName: file.name,
      storedFileName: `${crypto.randomUUID()}.${ext}`,
      fileExtension: `.${ext}`,
      fileSizeKB: String(Math.round(file.size / 1024)),
      filePath: `uploads/${recordID}/${file.name}`,
    }))
  }

  const handleSubmit = () => {
    createAttachment({ variables: { input: {
      recordID,
      fileName: form.fileName, storedFileName: form.storedFileName,
      filePath: form.filePath, fileExtension: form.fileExtension || undefined,
      fileSizeKB: form.fileSizeKB ? Number(form.fileSizeKB) : undefined,
      attachmentType: form.attachmentType,
      description: form.description || undefined,
      attachmentDate: form.attachmentDate ? new Date(form.attachmentDate).toISOString() : undefined,
      thumbnailPath: form.thumbnailPath || undefined,
      createdBy: 1,
    }}})
  }

  const fmtSize = (kb?: number) =>
    !kb ? '—' : kb >= 1024 ? `${(kb/1024).toFixed(1)} MB` : `${kb} KB`

  return (
    <div className="ma-page">
      {alert && <CAlert color={alert.type} dismissible onClose={() => setAlert(null)}>{alert.msg}</CAlert>}

      <CRow className="mb-4 align-items-center">
        <CCol>
          <h4 className="ma-title">
            <i className="fas fa-paperclip me-2" />المرفقات الطبية
          </h4>
        </CCol>
        <CCol xs="auto" className="d-flex gap-2 align-items-center">
          <CFormSelect size="sm" className="ma-filter-select" value={filterType}
            onChange={e => setFilterType(e.target.value)}>
            <option value="">كل الأنواع</option>
            {ALL_TYPES.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
          </CFormSelect>
          <CButton color="light" variant="outline" size="sm" onClick={() => refetch()}>
            <CIcon icon={cilReload} />
          </CButton>
          <CButton color="primary" size="sm" onClick={() => setShowModal(true)}>
            <CIcon icon={cilPlus} className="me-1" />رفع ملف
          </CButton>
        </CCol>
      </CRow>

      {loading ? (
        <div className="ma-loading"><CSpinner color="primary" /></div>
      ) : items.length === 0 ? (
        <div className="ma-empty">
          <i className="fas fa-folder-open fa-3x mb-3" />
          <p>لا توجد مرفقات</p>
        </div>
      ) : (
        <CRow className="g-3">
          {items.map(a => (
            <CCol key={a.attachmentID} md={4} lg={3}>
              <div className="ma-card">
                <div className="ma-card-icon" style={{ background: `${TYPE_COLOR[a.attachmentType]}18`, color: TYPE_COLOR[a.attachmentType] }}>
                  <i className={`${TYPE_ICON[a.attachmentType] ?? 'fas fa-file'} fa-2x`} />
                </div>
                <div className="ma-card-body">
                  <div className="ma-file-name" title={a.fileName}>{a.fileName}</div>
                  <CBadge className="ma-type-badge" style={{ background: TYPE_COLOR[a.attachmentType] }}>
                    {TYPE_LABELS[a.attachmentType] ?? a.attachmentType}
                  </CBadge>
                  {a.description && <div className="ma-desc">{a.description}</div>}
                  <div className="ma-meta">
                    <span><i className="fas fa-hdd me-1" />{fmtSize(a.fileSizeKB)}</span>
                    {a.attachmentDate && (
                      <span><i className="fas fa-calendar me-1" />
                        {new Date(a.attachmentDate).toLocaleDateString('ar-EG')}
                      </span>
                    )}
                  </div>
                </div>
                <div className="ma-card-actions">
                  <CButton size="sm" color="primary" variant="ghost" title="تحميل">
                    <CIcon icon={cilCloudDownload} />
                  </CButton>
                  <CButton size="sm" color="danger" variant="ghost" title="حذف"
                    onClick={() => setDeleteId(a.attachmentID)}>
                    <CIcon icon={cilTrash} />
                  </CButton>
                </div>
              </div>
            </CCol>
          ))}
        </CRow>
      )}

      <CModal visible={showModal} onClose={() => setShowModal(false)} size="lg" alignment="center">
        <CModalHeader className="ma-modal-header">
          <CModalTitle><i className="fas fa-cloud-upload-alt me-2" />رفع مرفق طبي</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="ma-dropzone" onClick={() => fileRef.current?.click()}>
              <input ref={fileRef} type="file" hidden onChange={handleFileChange} />
              {form.fileName ? (
                <div className="ma-selected-file">
                  <i className="fas fa-file-alt fa-2x mb-2" />
                  <div>{form.fileName}</div>
                  <small className="text-muted">{fmtSize(Number(form.fileSizeKB))}</small>
                </div>
              ) : (
                <>
                  <i className="fas fa-cloud-upload-alt fa-3x mb-2" />
                  <div>اضغط لاختيار ملف</div>
                  <small className="text-muted">PDF, JPG, PNG, DICOM</small>
                </>
              )}
            </div>
            <CRow className="g-3 mt-1">
              <CCol md={6}>
                <CFormLabel>نوع المرفق</CFormLabel>
                <CFormSelect value={form.attachmentType} onChange={f('attachmentType')}>
                  {ALL_TYPES.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                </CFormSelect>
              </CCol>
              <CCol md={6}>
                <CFormLabel>تاريخ التحليل / الأشعة</CFormLabel>
                <CFormInput type="date" value={form.attachmentDate} onChange={f('attachmentDate')} />
              </CCol>
              <CCol xs={12}>
                <CFormLabel>وصف (اختياري)</CFormLabel>
                <CFormInput placeholder="مثال: تحليل HbA1c قبل الزيارة" value={form.description} onChange={f('description')} />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setShowModal(false)}>إلغاء</CButton>
          <CButton color="primary" onClick={handleSubmit} disabled={creating || !form.fileName}>
            {creating && <CSpinner size="sm" className="me-1" />}
            <CIcon icon={cilCloudDownload} className="me-1" />رفع
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={deleteId !== null} onClose={() => setDeleteId(null)} alignment="center">
        <CModalHeader><CModalTitle>تأكيد الحذف</CModalTitle></CModalHeader>
        <CModalBody>هل أنت متأكد من حذف هذا المرفق؟</CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setDeleteId(null)}>إلغاء</CButton>
          <CButton color="danger" onClick={() => deleteId && deleteAttachment({ variables: { attachmentId: deleteId, deletedBy: 1 } })}>
            <CIcon icon={cilTrash} className="me-1" />حذف
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  )
}

export default MedicalAttachmentsPage
