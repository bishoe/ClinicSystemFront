import React, { useState } from 'react'
import { useMutation, useQuery } from '@apollo/client'
import {
  ADD_VENDOR,
  UPDATE_VENDOR,
  DELETE_VENDOR,
  GET_ALL_VENDORS,
} from './vendorsQueries'
import 'bootstrap/dist/css/bootstrap.min.css'
import '@fortawesome/fontawesome-free/css/all.min.css'
import { Vendor } from './Vendor'
import { ValidationResult, Validator } from '../utils/validationBuilders'
import './VendorManager.css'

const VendorManager: React.FC = () => {
  const [formState, setFormState]           = useState<Partial<Vendor>>({})
  const [validationErrors, setValidationErrors] = useState<Record<string, ValidationResult>>({})
  const [isSubmitting, setIsSubmitting]     = useState(false)

  const { data: vendorsData, loading: vendorsLoading, error: vendorsError, refetch } =
    useQuery<{ vendors: Vendor[] }>(GET_ALL_VENDORS)
  const [addVendor]    = useMutation(ADD_VENDOR)
  const [updateVendor] = useMutation(UPDATE_VENDOR)
  const [deleteVendor] = useMutation(DELETE_VENDOR)

  function getCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"))
    return match ? decodeURIComponent(match[2]) : null
  }

  const validationRules = {
    vendorName:        { required: true,  minLength: 2,  maxLength: 100, customMessage: 'اسم المورد يجب أن يكون بين 2 و 100 حرف' },
    vendorContactName: { required: true,  minLength: 2,  maxLength: 100, customMessage: 'اسم جهة الاتصال يجب أن يكون بين 2 و 100 حرف' },
    vendorEmail:       { required: true },
    vendorPhoneNumber: { required: true,  minLength: 10, maxLength: 15 },
    vendorAddress:     { required: true,  minLength: 5,  maxLength: 200 },
    vendorCity:        { required: true,  minLength: 2,  maxLength: 50 },
    vendorState:       { required: true,  minLength: 2,  maxLength: 50 },
    vendorPostalCode:  { required: false, minLength: 4,  maxLength: 10 },
    vendorCountry:     { required: true,  minLength: 2,  maxLength: 50 },
  }

  if (vendorsLoading) return (
    <div className="vm-page d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
      <div className="text-center">
        <i className="fas fa-spinner fa-spin fa-2x mb-3" style={{ color: 'var(--vm-accent)' }}></i>
        <p style={{ color: 'var(--vm-text-muted)', fontFamily: 'var(--font-body)' }}>جاري التحميل...</p>
      </div>
    </div>
  )

  if (vendorsError) return (
    <div className="vm-page d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
      <div className="text-center">
        <i className="fas fa-circle-exclamation fa-2x mb-3" style={{ color: 'var(--vm-danger)' }}></i>
        <p style={{ color: 'var(--vm-text-muted)' }}>حدث خطأ أثناء التحميل!</p>
      </div>
    </div>
  )

  const validateField = (fieldName: string, value: string) => {
    const rule = validationRules[fieldName as keyof typeof validationRules]
    if (!rule) return
    let result: ValidationResult
    if (fieldName === 'vendorEmail')       result = Validator.validateEmail(value, rule)
    else if (fieldName === 'vendorPhoneNumber') result = Validator.validatePhone(value, rule)
    else                                   result = Validator.validateText(value, rule)
    setValidationErrors(prev => ({ ...prev, [fieldName]: result }))
  }

  const handleInputChange = (fieldName: string, value: string) => {
    setFormState(prev => ({ ...prev, [fieldName]: value }))
    validateField(fieldName, value)
  }

  const userCookieRaw    = getCookie("user_data")
  const parsedUserCookie = userCookieRaw ? JSON.parse(userCookieRaw) : null

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const validationResults = Validator.validateForm(formState, validationRules)
      setValidationErrors(validationResults)
      if (!Validator.isFormValid(validationResults)) {
        const errorMessages = Validator.getErrorMessages(validationResults)
        alert('يرجى تصحيح الأخطاء التالية:\n' + errorMessages.join('\n'))
        setIsSubmitting(false)
        return
      }
      if (formState.vendorID) {
        const { vendorID, ...restOfFormState } = formState
        await updateVendor({ variables: { ...restOfFormState, vendorId: vendorID, updatedBy: parsedUserCookie.UserID } })
      } else {
        await addVendor({ variables: { ...formState, createdBy: parsedUserCookie.UserID } })
      }
      await refetch()
      setFormState({})
      setValidationErrors({})
      alert(formState.vendorID ? 'تم تحديث المورد بنجاح!' : 'تم إضافة المورد بنجاح!')
    } catch (err) {
      console.error('Error saving vendor:', err)
      alert('حدث خطأ أثناء الحفظ. يرجى المحاولة مرة أخرى.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (vendorID: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المورد؟')) return
    try {
      await deleteVendor({ variables: { vendorID } })
      await refetch()
      alert('تم حذف المورد بنجاح!')
    } catch (err) {
      console.error('Error deleting vendor:', err)
      alert('حدث خطأ أثناء الحذف. يرجى المحاولة مرة أخرى.')
    }
  }

  const handleReset = () => { setFormState({}); setValidationErrors({}) }

  const getFieldError = (fieldName: string) => {
    const error = validationErrors[fieldName]
    return error && !error.isValid ? error.message : null
  }

  const getFieldClass = (fieldName: string) => {
    const error = validationErrors[fieldName]
    if (!error) return 'vm-input'
    return error.isValid ? 'vm-input is-valid' : 'vm-input is-invalid'
  }

  const vendors = vendorsData?.vendors || []

  return (
    <div className="vm-page">
      <div className="container-fluid" style={{ maxWidth: 980 }}>
        <div className="vm-card">

          {/* ── Header ── */}
          <div className="vm-header">
            <div className="vm-header-inner">
              <div className="vm-header-icon">
                <i className="fas fa-truck"></i>
              </div>
              <div>
                <h2 className="vm-header-title">
                  إدارة <span>الموردين</span>
                </h2>
                <p className="vm-header-sub">
                  {formState.vendorID ? 'تعديل بيانات مورد' : `إجمالي الموردين: ${vendors.length} مورد`}
                </p>
              </div>
            </div>
          </div>

          {/* ── Body ── */}
          <div className="vm-body">

            {/* ── Form ── */}
            <div className="vm-form-card">
              <p className="vm-section-title">
                <i className={`fas ${formState.vendorID ? 'fa-pen' : 'fa-plus'}`}></i>
                {formState.vendorID ? 'تعديل بيانات المورد' : 'إضافة مورد جديد'}
              </p>

              <form onSubmit={e => { e.preventDefault(); handleSubmit() }}>
                <div className="row g-3">

                  {/* اسم المورد */}
                  <div className="col-md-6">
                    <label className="vm-label">اسم المورد <span className="req">*</span></label>
                    <input type="text" className={getFieldClass('vendorName')}
                      placeholder="أدخل اسم المورد"
                      value={formState.vendorName || ''}
                      onChange={e => handleInputChange('vendorName', e.target.value)} />
                    {getFieldError('vendorName') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorName')}
                      </div>
                    )}
                  </div>

                  {/* جهة الاتصال */}
                  <div className="col-md-6">
                    <label className="vm-label">جهة الاتصال <span className="req">*</span></label>
                    <input type="text" className={getFieldClass('vendorContactName')}
                      placeholder="أدخل اسم جهة الاتصال"
                      value={formState.vendorContactName || ''}
                      onChange={e => handleInputChange('vendorContactName', e.target.value)} />
                    {getFieldError('vendorContactName') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorContactName')}
                      </div>
                    )}
                  </div>

                  {/* البريد الإلكتروني */}
                  <div className="col-md-6">
                    <label className="vm-label">البريد الإلكتروني <span className="req">*</span></label>
                    <input type="email" className={getFieldClass('vendorEmail')}
                      placeholder="example@domain.com"
                      value={formState.vendorEmail || ''}
                      onChange={e => handleInputChange('vendorEmail', e.target.value)} />
                    {getFieldError('vendorEmail') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorEmail')}
                      </div>
                    )}
                  </div>

                  {/* رقم الهاتف */}
                  <div className="col-md-6">
                    <label className="vm-label">رقم الهاتف <span className="req">*</span></label>
                    <input type="tel" className={getFieldClass('vendorPhoneNumber')}
                      placeholder="01xxxxxxxxx"
                      value={formState.vendorPhoneNumber || ''}
                      onChange={e => handleInputChange('vendorPhoneNumber', e.target.value)} />
                    {getFieldError('vendorPhoneNumber') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorPhoneNumber')}
                      </div>
                    )}
                  </div>

                  {/* العنوان */}
                  <div className="col-12">
                    <label className="vm-label">العنوان <span className="req">*</span></label>
                    <input type="text" className={getFieldClass('vendorAddress')}
                      placeholder="أدخل العنوان بالتفصيل"
                      value={formState.vendorAddress || ''}
                      onChange={e => handleInputChange('vendorAddress', e.target.value)} />
                    {getFieldError('vendorAddress') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorAddress')}
                      </div>
                    )}
                  </div>

                  {/* المدينة والمحافظة */}
                  <div className="col-md-6">
                    <label className="vm-label">المدينة <span className="req">*</span></label>
                    <input type="text" className={getFieldClass('vendorCity')}
                      placeholder="المدينة"
                      value={formState.vendorCity || ''}
                      onChange={e => handleInputChange('vendorCity', e.target.value)} />
                    {getFieldError('vendorCity') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorCity')}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="vm-label">المحافظة <span className="req">*</span></label>
                    <input type="text" className={getFieldClass('vendorState')}
                      placeholder="المحافظة"
                      value={formState.vendorState || ''}
                      onChange={e => handleInputChange('vendorState', e.target.value)} />
                    {getFieldError('vendorState') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorState')}
                      </div>
                    )}
                  </div>

                  {/* الرمز البريدي والدولة */}
                  <div className="col-md-6">
                    <label className="vm-label">الرمز البريدي</label>
                    <input type="text" className={getFieldClass('vendorPostalCode')}
                      placeholder="الرمز البريدي (اختياري)"
                      value={formState.vendorPostalCode || ''}
                      onChange={e => handleInputChange('vendorPostalCode', e.target.value)} />
                    {getFieldError('vendorPostalCode') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorPostalCode')}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="vm-label">الدولة <span className="req">*</span></label>
                    <input type="text" className={getFieldClass('vendorCountry')}
                      placeholder="الدولة"
                      value={formState.vendorCountry || ''}
                      onChange={e => handleInputChange('vendorCountry', e.target.value)} />
                    {getFieldError('vendorCountry') && (
                      <div className="vm-error-msg">
                        <i className="fas fa-circle-exclamation" style={{ fontSize: '.72rem' }}></i>
                        {getFieldError('vendorCountry')}
                      </div>
                    )}
                  </div>

                </div>{/* end row */}

                <div className="d-flex gap-2 mt-4">
                  <button type="submit" className="vm-btn vm-btn-primary" disabled={isSubmitting}>
                    {isSubmitting
                      ? <><i className="fas fa-spinner fa-spin"></i> جاري الحفظ...</>
                      : <><i className={`fas ${formState.vendorID ? 'fa-floppy-disk' : 'fa-plus'}`}></i>
                          {formState.vendorID ? 'تحديث المورد' : 'حفظ المورد'}</>}
                  </button>
                  <button type="button" className="vm-btn vm-btn-secondary" onClick={handleReset} disabled={isSubmitting}>
                    <i className="fas fa-xmark"></i> إلغاء
                  </button>
                </div>
              </form>
            </div>

            <div className="vm-divider"></div>

            {/* ── Table ── */}
            <p className="vm-section-title">
              <i className="fas fa-list"></i>
              قائمة الموردين
              <span style={{ background: 'var(--vm-accent-light)', color: 'var(--vm-accent)', fontSize: '.78rem', fontWeight: 700, padding: '.22rem .75rem', borderRadius: '20px', border: '1.5px solid var(--vm-accent-glow)', marginRight: '.5rem' }}>
                {vendors.length} مورد
              </span>
            </p>

            <div className="vm-table-wrap">
              <table className="vm-table">
                <thead>
                  <tr>
                    <th style={{ width: '18%' }}><i className="fas fa-building me-1"></i> الاسم</th>
                    <th style={{ width: '15%' }}><i className="fas fa-user me-1"></i> جهة الاتصال</th>
                    <th style={{ width: '20%' }}><i className="fas fa-envelope me-1"></i> البريد</th>
                    <th style={{ width: '14%' }}><i className="fas fa-phone me-1"></i> الهاتف</th>
                    <th style={{ width: '12%' }}><i className="fas fa-city me-1"></i> المدينة</th>
                    <th style={{ width: '10%', textAlign: 'center' }}><i className="fas fa-sliders me-1"></i> إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.length === 0 ? (
                    <tr className="vm-empty-row">
                      <td colSpan={6}>
                        <i className="fas fa-truck vm-empty-icon"></i>
                        لا يوجد موردون مسجلون حاليًا
                      </td>
                    </tr>
                  ) : (
                    vendors.map((vendor, idx) => (
                      <tr key={vendor.vendorID} style={{ animationDelay: `${idx * 0.03}s` }}>
                        <td><span className="vm-td-name">{vendor.vendorName}</span></td>
                        <td>{vendor.vendorContactName}</td>
                        <td><span className="vm-td-email">{vendor.vendorEmail}</span></td>
                        <td>{vendor.vendorPhoneNumber}</td>
                        <td>{vendor.vendorCity}</td>
                        <td style={{ textAlign: 'center' }}>
                          <div className="d-flex gap-2 justify-content-center">
                            <button className="vm-btn-icon vm-btn-edit" title="تعديل"
                              onClick={() => { setFormState(vendor); setValidationErrors({}) }}>
                              <i className="fas fa-pen"></i>
                            </button>
                            <button className="vm-btn-icon vm-btn-delete" title="حذف"
                              onClick={() => handleDelete(vendor.vendorID!)}>
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>{/* vm-body */}
        </div>{/* vm-card */}
      </div>
    </div>
  )
}

export default VendorManager