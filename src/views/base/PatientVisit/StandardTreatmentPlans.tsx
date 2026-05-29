import React, { FormEvent, useEffect, useState } from 'react'
import { useMutation, useQuery } from '@apollo/client'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CFormInput,
  CFormLabel,
  CFormSwitch,
  CFormTextarea,
  CRow,
  CSpinner,
  CTable,
} from '@coreui/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPenToSquare, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons'
import {
  CREATE_STANDARD_TREATMENT_PLAN,
  DELETE_STANDARD_TREATMENT_PLAN,
  GET_STANDARD_TREATMENT_PLANS,
  UPDATE_STANDARD_TREATMENT_PLAN,
} from './patientRecords.graphql'
import type { StandardTreatmentPlan } from './patientRecords.types'
import './patientRecords.css'

const emptyPlan = {
  standardPlanID: 0,
  planName: '',
  description: '',
  targetServiceType: '',
  isActive: true,
}

const StandardTreatmentPlans = () => {
  const [form, setForm] = useState(emptyPlan)
  const [message, setMessage] = useState('')

  const plansQuery = useQuery<{ standardTreatmentPlans: StandardTreatmentPlan[] }>(GET_STANDARD_TREATMENT_PLANS)
  const [createPlan, createState] = useMutation(CREATE_STANDARD_TREATMENT_PLAN, {
    refetchQueries: [{ query: GET_STANDARD_TREATMENT_PLANS }],
  })
  const [updatePlan, updateState] = useMutation(UPDATE_STANDARD_TREATMENT_PLAN, {
    refetchQueries: [{ query: GET_STANDARD_TREATMENT_PLANS }],
  })
  const [deletePlan, deleteState] = useMutation(DELETE_STANDARD_TREATMENT_PLAN, {
    refetchQueries: [{ query: GET_STANDARD_TREATMENT_PLANS }],
  })

  const saving = createState.loading || updateState.loading
  const plans = plansQuery.data?.standardTreatmentPlans ?? []

  useEffect(() => {
    if (!saving && (createState.data || updateState.data)) {
      setMessage('تم حفظ بيانات الخطة بنجاح.')
    }
  }, [createState.data, updateState.data, saving])

  const resetForm = () => setForm(emptyPlan)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage('')

    if (form.standardPlanID) {
      await updatePlan({
        variables: {
          input: {
            standardPlanID: form.standardPlanID,
            planName: form.planName,
            description: form.description,
            targetCase: form.targetServiceType,
            isActive: form.isActive,
          },
        },
      })
    } else {
      await createPlan({
        variables: {
          input: {
            planName: form.planName,
            description: form.description,
            targetCase: form.targetServiceType,
          },
        },
      })
    }

    resetForm()
  }

  const handleDelete = async (planId: number) => {
    setMessage('')
    await deletePlan({ variables: { planId } })
    setMessage('تم حذف الخطة بنجاح.')
  }

  return (
    <div className="patient-records">
      {(plansQuery.error || createState.error || updateState.error || deleteState.error) && (
        <CAlert color="danger">حدث خطأ أثناء تنفيذ العملية.</CAlert>
      )}
      {message && <CAlert color="success">{message}</CAlert>}

      <CRow className="g-4">
        <CCol xl={4}>
          <CCard className="soft-panel">
            <CCardHeader className="bg-white">
              <strong>{form.standardPlanID ? 'تعديل خطة قياسية' : 'إضافة خطة قياسية'}</strong>
            </CCardHeader>
            <CCardBody>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <CFormLabel>اسم الخطة</CFormLabel>
                  <CFormInput
                    value={form.planName}
                    onChange={(event) => setForm({ ...form, planName: event.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <CFormLabel>نوع الخدمة المستهدفة</CFormLabel>
                  <CFormInput
                    value={form.targetServiceType}
                    onChange={(event) => setForm({ ...form, targetServiceType: event.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <CFormLabel>الوصف</CFormLabel>
                  <CFormTextarea
                    rows={5}
                    value={form.description ?? ''}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                  />
                </div>
                {Boolean(form.standardPlanID) && (
                  <CFormSwitch
                    className="mb-3"
                    label="الخطة نشطة"
                    checked={form.isActive}
                    onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
                  />
                )}
                <div className="d-flex gap-2 justify-content-end">
                  {Boolean(form.standardPlanID) && (
                    <CButton color="secondary" variant="outline" type="button" onClick={resetForm}>
                      إلغاء
                    </CButton>
                  )}
                  <CButton color="primary" type="submit" disabled={saving}>
                    <FontAwesomeIcon icon={faPlus} className="ms-2" />
                    {saving ? 'جاري الحفظ...' : 'حفظ'}
                  </CButton>
                </div>
              </form>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol xl={8}>
          <CCard className="soft-panel">
            <CCardHeader className="d-flex align-items-center justify-content-between bg-white">
              <strong>الخطط العلاجية القياسية</strong>
              {plansQuery.loading && <CSpinner size="sm" />}
            </CCardHeader>
            <CCardBody className="p-0">
              <CTable responsive hover className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>نوع الخدمة</th>
                    <th>الوصف</th>
                    <th>الحالة</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {plans.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-medium-emphasis py-4">
                        لا توجد خطط علاجية قياسية.
                      </td>
                    </tr>
                  )}
                  {plans.map((plan) => (
                    <tr key={plan.standardPlanID}>
                      <td className="fw-semibold">{plan.planName}</td>
                      <td>{plan.targetServiceType || '-'}</td>
                      <td>{plan.description || '-'}</td>
                      <td>
                        <CBadge color={plan.isActive ? 'success' : 'secondary'}>
                          {plan.isActive ? 'نشطة' : 'متوقفة'}
                        </CBadge>
                      </td>
                      <td className="text-end">
                        <CButton
                          color="primary"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setForm({
                              standardPlanID: plan.standardPlanID,
                              planName: plan.planName,
                              description: plan.description ?? '',
                              targetServiceType: plan.targetServiceType ?? '',
                              isActive: plan.isActive,
                            })
                          }
                        >
                          <FontAwesomeIcon icon={faPenToSquare} />
                        </CButton>
                        <CButton
                          color="danger"
                          variant="ghost"
                          size="sm"
                          disabled={deleteState.loading}
                          onClick={() => handleDelete(plan.standardPlanID)}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </CButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </CTable>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  )
}

export default StandardTreatmentPlans
