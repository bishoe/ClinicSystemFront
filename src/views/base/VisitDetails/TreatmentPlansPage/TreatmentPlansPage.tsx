 import React, { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import { useNavigate } from 'react-router-dom'
import {
  CCard, CCardBody, CCardHeader, CCol, CRow, CButton, CBadge,
  CSpinner, CAlert, CModal, CModalHeader, CModalTitle, CModalBody,
  CModalFooter, CFormInput, CFormLabel, CFormSelect, CForm,
  CFormTextarea, CInputGroup, CInputGroupText, CTable, CTableHead,
  CTableRow, CTableHeaderCell, CTableBody, CTableDataCell,
  CPagination, CPaginationItem, CTooltip,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
 
import './TreatmentPlans.css'
import { cilReload, cilPlus, cilFilter, cilArrowRight, cilPencil, cilNotes, cilTrash, cilCheck, cilX } from '@coreui/icons'
import { CREATE_TREATMENT_PLAN, UPDATE_TREATMENT_PLAN, DELETE_TREATMENT_PLAN, CHANGE_PLAN_STATUS } from '../Mutations'
import { GET_TREATMENT_PLANS } from '../Queries'
import { TreatmentPlanDto } from '../TreatmentPlanDto'

const STATUS_MAP: Record<string, { label: string; color: 'success'|'warning'|'danger'|'secondary' }> = {
  Active:    { label: 'نشط',   color: 'success'   },
  Completed: { label: 'مكتمل', color: 'secondary' },
  Suspended: { label: 'موقوف', color: 'warning'   },
  Cancelled: { label: 'ملغي',  color: 'danger'    },
}

const PLAN_TYPES = ['WeightLoss','Diabetes','Hypertension','General','Other']
const STATUSES   = ['Active','Completed','Suspended','Cancelled']

const emptyForm = {
  patientID: '', doctorID: '', planType: 'WeightLoss', planTitle: '',
  description: '', startDate: '', targetDate: '',
  initialWeight: '', targetWeight: '', initialBMI: '', initialWaist: '',
}

const TreatmentPlansPage: React.FC = () => {
  const navigate = useNavigate()
  const [page, setPage]             = useState(1)
  const [status, setStatus]         = useState<string|undefined>()
  const [planType, setPlanType]     = useState<string|undefined>()
  const [showCreate, setShowCreate] = useState(false)
  const [editItem, setEditItem]     = useState<TreatmentPlanDto|null>(null)
  const [deleteId, setDeleteId]     = useState<number|null>(null)
  const [statusModal, setStatusModal] = useState<{id:number;current:string}|null>(null)
  const [newStatus, setNewStatus]   = useState('')
  const [statusNotes, setStatusNotes] = useState('')
  const [form, setForm]             = useState(emptyForm)
  const [alert, setAlert]           = useState<{type:'success'|'danger';msg:string}|null>(null)

  const { data, loading, refetch } = useQuery(GET_TREATMENT_PLANS, {
    variables: { page, pageSize: 10, status, planType },
    fetchPolicy: 'cache-and-network',
  })

  const [createPlan, { loading: creating }] = useMutation(CREATE_TREATMENT_PLAN, {
    onCompleted: d => {
      if (d.createTreatmentPlan.success) {
        setAlert({ type: 'success', msg: 'تم إنشاء البرنامج' })
        setShowCreate(false); setForm(emptyForm); refetch()
      } else setAlert({ type: 'danger', msg: d.createTreatmentPlan.error })
    },
  })

  const [updatePlan, { loading: updating }] = useMutation(UPDATE_TREATMENT_PLAN, {
    onCompleted: d => {
      if (d.updateTreatmentPlan.success) {
        setAlert({ type: 'success', msg: 'تم التحديث' })
        setEditItem(null); refetch()
      } else setAlert({ type: 'danger', msg: d.updateTreatmentPlan.error })
    },
  })

  const [deletePlan] = useMutation(DELETE_TREATMENT_PLAN, {
    onCompleted: () => { setDeleteId(null); refetch() },
  })

  const [changeStatus] = useMutation(CHANGE_PLAN_STATUS, {
    onCompleted: d => {
      if (d.changePlanStatus.success) {
        setAlert({ type: 'success', msg: 'تم تغيير الحالة' })
        setStatusModal(null); refetch()
      }
    },
  })

  const paged = data?.treatmentPlans
  const items: TreatmentPlanDto[] = paged?.items ?? []

  const f = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) =>
      setForm(prev => ({ ...prev, [k]: e.target.value }))

  const handleCreate = () => {
    createPlan({ variables: { input: {
      patientID: Number(form.patientID), doctorID: Number(form.doctorID),
      planType: form.planType, planTitle: form.planTitle,
      description: form.description || undefined,
startDate: form.startDate
  ? new Date(form.startDate).toISOString()
  : null,

targetDate: form.targetDate
  ? new Date(form.targetDate).toISOString()
  : null,
        initialWeight: form.initialWeight ? Number(form.initialWeight) : undefined,
      targetWeight:  form.targetWeight  ? Number(form.targetWeight)  : undefined,
      initialBMI:    form.initialBMI    ? Number(form.initialBMI)    : undefined,
      initialWaist:  form.initialWaist  ? Number(form.initialWaist)  : undefined,
      createdBy: 1,
    }}})
  }

  const handleUpdate = () => {
    if (!editItem) return
    updatePlan({ variables: { input: {
      planID: editItem.planID,
      planTitle: form.planTitle || undefined,
      description: form.description || undefined,
targetDate: form.targetDate
  ? new Date(form.targetDate).toISOString()
  : null,
        targetWeight: form.targetWeight ? Number(form.targetWeight) : undefined,
      updatedBy: 1,
    }}})
  }

  const openEdit = (p: TreatmentPlanDto) => {
    setEditItem(p)
    setForm({ ...emptyForm,
      planTitle: p.planTitle, description: p.description ?? '',
      targetDate: p.targetDate?.split('T')[0] ?? '',
      targetWeight: String(p.targetWeight ?? ''),
      patientID: String(p.patientID), doctorID: String(p.doctorID),
      planType: p.planType, startDate: p.startDate?.split('T')[0] ?? '',
    })
  }

  return (
    <div className="tp-page">
      {alert && (
        <CAlert color={alert.type} dismissible onClose={() => setAlert(null)}>
          {alert.msg}
        </CAlert>
      )}

      <CRow className="mb-4 align-items-center">
        <CCol>
          <h4 className="tp-title">
            <i className="fas fa-clipboard-list me-2" />برامج العلاج
          </h4>
        </CCol>
        <CCol xs="auto" className="d-flex gap-2">
          <CButton color="light" variant="outline" size="sm" onClick={() => refetch()}>
            <CIcon icon={cilReload} />
          </CButton>
          <CButton color="primary" size="sm" onClick={() => { setShowCreate(true); setForm(emptyForm) }}>
            <CIcon icon={cilPlus} className="me-1" />برنامج جديد
          </CButton>
        </CCol>
      </CRow>

      <CCard className="tp-card shadow-sm mb-3">
        <CCardHeader className="tp-filter-bar">
          <CRow className="g-2 align-items-center">
            <CCol xs="auto">
              <CIcon icon={cilFilter} className="text-muted me-1" />
            </CCol>
            <CCol md={3}>
              <CFormSelect size="sm" value={status ?? ''} onChange={e => { setStatus(e.target.value || undefined); setPage(1) }}>
                <option value="">كل الحالات</option>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_MAP[s].label}</option>)}
              </CFormSelect>
            </CCol>
            <CCol md={3}>
              <CFormSelect size="sm" value={planType ?? ''} onChange={e => { setPlanType(e.target.value || undefined); setPage(1) }}>
                <option value="">كل الأنواع</option>
                {PLAN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </CFormSelect>
            </CCol>
          </CRow>
        </CCardHeader>

        <CCardBody className="p-0">
          {loading ? (
            <div className="tp-loading"><CSpinner color="primary" /></div>
          ) : (
            <>
              <CTable hover responsive className="tp-table mb-0">
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>#</CTableHeaderCell>
                    <CTableHeaderCell>البرنامج</CTableHeaderCell>
                    <CTableHeaderCell>المريض</CTableHeaderCell>
                    <CTableHeaderCell>النوع</CTableHeaderCell>
                    <CTableHeaderCell>الوزن الابتدائي</CTableHeaderCell>
                    <CTableHeaderCell>الهدف</CTableHeaderCell>
                    <CTableHeaderCell>التقدم</CTableHeaderCell>
                    <CTableHeaderCell>الزيارات</CTableHeaderCell>
                    <CTableHeaderCell>الحالة</CTableHeaderCell>
                    <CTableHeaderCell>إجراءات</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {items.length === 0 ? (
                    <CTableRow>
                      <CTableDataCell colSpan={10} className="text-center text-muted py-5">
                        <i className="fas fa-inbox fa-2x mb-2 d-block" />لا توجد بيانات
                      </CTableDataCell>
                    </CTableRow>
                  ) : items.map((p, i) => {
                    const st = STATUS_MAP[p.status] ?? { label: p.status, color: 'secondary' as const }
                    const progress = p.initialWeight && p.targetWeight && p.currentWeight
                      ? Math.min(100, Math.round(((p.initialWeight - p.currentWeight) / (p.initialWeight - p.targetWeight)) * 100))
                      : null
                    return (
                      <CTableRow key={p.planID} className="tp-row">
                        <CTableDataCell className="text-muted small">{(page-1)*10+i+1}</CTableDataCell>
                        <CTableDataCell>
                          <div className="tp-plan-name">{p.planTitle}</div>
                          <small className="text-muted">{new Date(p.startDate).toLocaleDateString('ar-EG')}</small>
                        </CTableDataCell>
                        <CTableDataCell>
                          <i className="fas fa-user-circle me-1 text-primary" />{p.patientName}
                        </CTableDataCell>
                        <CTableDataCell><span className="tp-type-badge">{p.planType}</span></CTableDataCell>
                        <CTableDataCell>{p.initialWeight ? `${p.initialWeight} kg` : '—'}</CTableDataCell>
                        <CTableDataCell>{p.targetWeight  ? `${p.targetWeight} kg`  : '—'}</CTableDataCell>
                        <CTableDataCell>
                          {progress !== null ? (
                            <div className="tp-progress-wrap">
                              <div className="tp-progress-bar">
                                <div className="tp-progress-fill" style={{ width: `${progress}%` }} />
                              </div>
                              <small className="tp-progress-pct">{progress}%</small>
                            </div>
                          ) : '—'}
                        </CTableDataCell>
                        <CTableDataCell>
                          <CBadge color="info" className="tp-visit-badge">
                            <i className="fas fa-calendar-check me-1" />{p.visitCount}
                          </CBadge>
                        </CTableDataCell>
                        <CTableDataCell>
                          <CBadge color={st.color} className="tp-status-badge">{st.label}</CBadge>
                        </CTableDataCell>
                        <CTableDataCell>
                          <div className="d-flex gap-1">
                            <CTooltip content="تفاصيل">
                              <CButton size="sm" color="primary" variant="ghost" onClick={() => navigate(`/treatment-plans/${p.planID}`)}>
                                <CIcon icon={cilArrowRight} />
                              </CButton>
                            </CTooltip>
                            <CTooltip content="تعديل">
                              <CButton size="sm" color="info" variant="ghost" onClick={() => openEdit(p)}>
                                <CIcon icon={cilPencil} />
                              </CButton>
                            </CTooltip>
                            <CTooltip content="تغيير الحالة">
                              <CButton size="sm" color="warning" variant="ghost"
                                onClick={() => { setStatusModal({ id: p.planID, current: p.status }); setNewStatus(p.status) }}>
                                <CIcon icon={cilNotes} />
                              </CButton>
                            </CTooltip>
                            <CTooltip content="حذف">
                              <CButton size="sm" color="danger" variant="ghost" onClick={() => setDeleteId(p.planID)}>
                                <CIcon icon={cilTrash} />
                              </CButton>
                            </CTooltip>
                          </div>
                        </CTableDataCell>
                      </CTableRow>
                    )
                  })}
                </CTableBody>
              </CTable>

              {paged && paged.totalPages > 1 && (
                <div className="d-flex justify-content-center py-3">
                  <CPagination>
                    <CPaginationItem disabled={page <= 1} onClick={() => setPage(p => p-1)}>
                      <i className="fas fa-chevron-right" />
                    </CPaginationItem>
                    {Array.from({ length: paged.totalPages }, (_, i) => (
                      <CPaginationItem key={i+1} active={page===i+1} onClick={() => setPage(i+1)}>{i+1}</CPaginationItem>
                    ))}
                    <CPaginationItem disabled={page >= paged.totalPages} onClick={() => setPage(p => p+1)}>
                      <i className="fas fa-chevron-left" />
                    </CPaginationItem>
                  </CPagination>
                </div>
              )}
            </>
          )}
        </CCardBody>
      </CCard>

      {/* Create Modal */}
      <CModal visible={showCreate} onClose={() => setShowCreate(false)} size="lg" alignment="center">
        <CModalHeader className="tp-modal-header">
          <CModalTitle><i className="fas fa-plus-circle me-2" />برنامج علاجي جديد</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="g-3">
              <CCol md={6}><CFormLabel>عنوان البرنامج *</CFormLabel>
                <CFormInput placeholder="مثال: برنامج تخسيس رمضان" value={form.planTitle} onChange={f('planTitle')} />
              </CCol>
              <CCol md={6}><CFormLabel>نوع البرنامج</CFormLabel>
                <CFormSelect value={form.planType} onChange={f('planType')}>
                  {PLAN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </CFormSelect>
              </CCol>
              <CCol md={6}><CFormLabel>رقم المريض *</CFormLabel>
                <CFormInput type="number" value={form.patientID} onChange={f('patientID')} />
              </CCol>
              <CCol md={6}><CFormLabel>رقم الدكتور *</CFormLabel>
                <CFormInput type="number" value={form.doctorID} onChange={f('doctorID')} />
              </CCol>
              <CCol md={6}><CFormLabel>تاريخ البداية *</CFormLabel>
                <CFormInput type="date" value={form.startDate} onChange={f('startDate')} />
              </CCol>
              <CCol md={6}><CFormLabel>تاريخ الهدف</CFormLabel>
                <CFormInput type="date" value={form.targetDate} onChange={f('targetDate')} />
              </CCol>
              <CCol md={3}><CFormLabel>الوزن الابتدائي</CFormLabel>
                <CInputGroup>
                  <CFormInput type="number" step="0.1" value={form.initialWeight} onChange={f('initialWeight')} />
                  <CInputGroupText>kg</CInputGroupText>
                </CInputGroup>
              </CCol>
              <CCol md={3}><CFormLabel>الوزن المستهدف</CFormLabel>
                <CInputGroup>
                  <CFormInput type="number" step="0.1" value={form.targetWeight} onChange={f('targetWeight')} />
                  <CInputGroupText>kg</CInputGroupText>
                </CInputGroup>
              </CCol>
              <CCol md={3}><CFormLabel>BMI الابتدائي</CFormLabel>
                <CFormInput type="number" step="0.1" value={form.initialBMI} onChange={f('initialBMI')} />
              </CCol>
              <CCol md={3}><CFormLabel>محيط الخصر</CFormLabel>
                <CInputGroup>
                  <CFormInput type="number" step="0.1" value={form.initialWaist} onChange={f('initialWaist')} />
                  <CInputGroupText>cm</CInputGroupText>
                </CInputGroup>
              </CCol>
              <CCol xs={12}><CFormLabel>وصف البرنامج</CFormLabel>
                <CFormTextarea rows={2} value={form.description} onChange={f('description')} />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setShowCreate(false)}>إلغاء</CButton>
          <CButton color="primary" onClick={handleCreate} disabled={creating}>
            {creating && <CSpinner size="sm" className="me-1" />}حفظ
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Edit Modal */}
      <CModal visible={editItem !== null} onClose={() => setEditItem(null)} size="lg" alignment="center">
        <CModalHeader className="tp-modal-header">
          <CModalTitle><CIcon icon={cilPencil} className="me-2" />تعديل البرنامج</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow className="g-3">
              <CCol md={6}><CFormLabel>عنوان البرنامج</CFormLabel>
                <CFormInput value={form.planTitle} onChange={f('planTitle')} />
              </CCol>
              <CCol md={6}><CFormLabel>تاريخ الهدف</CFormLabel>
                <CFormInput type="date" value={form.targetDate} onChange={f('targetDate')} />
              </CCol>
              <CCol md={6}><CFormLabel>الوزن المستهدف (kg)</CFormLabel>
                <CFormInput type="number" step="0.1" value={form.targetWeight} onChange={f('targetWeight')} />
              </CCol>
              <CCol xs={12}><CFormLabel>وصف</CFormLabel>
                <CFormTextarea rows={2} value={form.description} onChange={f('description')} />
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setEditItem(null)}>إلغاء</CButton>
          <CButton color="primary" onClick={handleUpdate} disabled={updating}>
            {updating && <CSpinner size="sm" className="me-1" />}تحديث
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Status Modal */}
      <CModal visible={statusModal !== null} onClose={() => setStatusModal(null)} alignment="center">
        <CModalHeader className="tp-modal-header"><CModalTitle>تغيير حالة البرنامج</CModalTitle></CModalHeader>
        <CModalBody>
          <CFormLabel>الحالة الجديدة</CFormLabel>
          <CFormSelect value={newStatus} onChange={e => setNewStatus(e.target.value)} className="mb-3">
            {STATUSES.map(s => <option key={s} value={s}>{STATUS_MAP[s].label}</option>)}
          </CFormSelect>
          <CFormLabel>ملاحظات</CFormLabel>
          <CFormTextarea rows={2} value={statusNotes} onChange={e => setStatusNotes(e.target.value)} />
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setStatusModal(null)}>إلغاء</CButton>
          <CButton color="warning" onClick={() => statusModal && changeStatus({
            variables: { planId: statusModal.id, newStatus, notes: statusNotes || undefined, updatedBy: 1 }
          })}>
            <CIcon icon={cilCheck} className="me-1" />تأكيد
          </CButton>
        </CModalFooter>
      </CModal>

      {/* Delete Modal */}
      <CModal visible={deleteId !== null} onClose={() => setDeleteId(null)} alignment="center">
        <CModalHeader><CModalTitle>تأكيد الحذف</CModalTitle></CModalHeader>
        <CModalBody>هل أنت متأكد من حذف هذا البرنامج؟</CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="ghost" onClick={() => setDeleteId(null)}>إلغاء</CButton>
          <CButton color="danger" onClick={() => deleteId && deletePlan({ variables: { planId: deleteId, deletedBy: 1 } })}>
            <CIcon icon={cilX} className="me-1" />حذف
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  )
}

export default TreatmentPlansPage
 