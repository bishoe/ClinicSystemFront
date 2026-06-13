import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { gql } from '@apollo/client';

import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CFormSelect,
  CFormInput,
  CFormLabel,
  CBadge,
  CPagination,
  CPaginationItem,
  CButton,
  CSpinner
} from '@coreui/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileMedical, faUserMd, faUser, faCalendarAlt, faClock, faFilter, faSyncAlt } from '@fortawesome/free-solid-svg-icons';
 
//Query لجلب بيانات التقرير مع الفلاتر والبيجنج


export const GET_TREATMENT_PLANS_REPORT = gql`
  query GetTreatmentPlansReport(
    $doctorId: Int
    $status: String
    $fromDate: DateTime
    $toDate: DateTime
    $pageNumber: Int!
    $pageSize: Int!
  ) {
    treatmentPlansReport(
      doctorId: $doctorId
      status: $status
      fromDate: $fromDate
      toDate: $toDate
      pageNumber: $pageNumber
      pageSize: $pageSize
    ) {
      totalCount
      items {
        planID
        planTitle
        planType
        status
        startDate
        targetDate
        completionDate
        patientID
        patientName
        doctorID
        doctorName
        durationDays
      }
    }
  }
`;

// كويري فرعي اختياري لجلب قائمة الأطباء لشاشة الفلترة
export const GET_DOCTORS_LIST = gql`
  query GetDoctorsList {
    doctors {
      doctorID
      employeeID # يمكنك ربطه بجلب الاسم لو متوفر بالـ Query الخاص بالدكاترة
    }
  }
`;
//

// تعريف الواجهات (Interfaces) للـ TypeScript
interface TreatmentPlanItem {
  planID: number;
  planTitle: string;
  planType: string;
  status: string;
  startDate: string;
  targetDate: string | null;
  completionDate: string | null;
  patientID: number;
  patientName: string;
  doctorID: number;
  doctorName: string;
  durationDays: number;
}

interface ReportData {
  treatmentPlansReport: {
    totalCount: number;
    items: TreatmentPlanItem[];
  };
}

const TreatmentPlansReport: React.FC = () => {
  // حالات الفلاتر والبيجنج
  const [doctorId, setDoctorId] = useState<number | ''>('');
  const [status, setStatus] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  // استدعاء الكويري عبر Apollo Client
  const { data, loading, error, refetch } = useQuery<ReportData>(GET_TREATMENT_PLANS_REPORT, {
    variables: {
      doctorId: doctorId !== '' ? Number(doctorId) : null,
      status: status !== '' ? status : null,
      fromDate: fromDate !== '' ? fromDate : null,
      toDate: toDate !== '' ? toDate : null,
      pageNumber: currentPage,
      pageSize: pageSize,
    },
    fetchPolicy: 'network-only'
  });

  // دوال مساعدة للتنسيق والـ Badges للفاتح العصري
  const getStatusBadge = (statusStr: string) => {
    switch (statusStr) {
      case 'Active':
        return <CBadge color="success-light" className="text-success border border-success px-2 py-1">نشط</CBadge>;
      case 'Completed':
        return <CBadge color="primary-light" className="text-primary border border-primary px-2 py-1">مكتمل</CBadge>;
      case 'Suspended':
        return <CBadge color="warning-light" className="text-warning border border-warning px-2 py-1">موقوف مؤقتاً</CBadge>;
      case 'Cancelled':
        return <CBadge color="danger-light" className="text-danger border border-danger px-2 py-1">ملغي</CBadge>;
      default:
        return <CBadge color="secondary" className="px-2 py-1">{statusStr}</CBadge>;
    }
  };

  const totalCount = data?.treatmentPlansReport.totalCount || 0;
  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  const handleResetFilters = () => {
    setDoctorId('');
    setStatus('');
    setFromDate('');
    setToDate('');
    setCurrentPage(1);
  };

  return (
    <CRow className="fade-in">
      <CCol xs={12}>
        {/* كارت الفلاتر والبحث الجانبي */}
        <CCard className="mb-4 border-0 shadow-sm bg-white">
          <CCardHeader className="bg-light border-0 d-flex justify-content-between align-items-center py-3">
            <h5 className="mb-0 text-dark font-weight-bold">
              <FontAwesomeIcon icon={faFilter} className="me-2 text-primary" />
              فلاتر التقرير
            </h5>
            <CButton color="light" size="sm" onClick={handleResetFilters} className="border">
              <FontAwesomeIcon icon={faSyncAlt} className="me-1" /> إعادة تعيين
            </CButton>
          </CCardHeader>
          <CCardBody className="pt-2">
            <CRow className="g-3">
              <CCol md={3}>
                <CFormLabel className="small text-muted fw-bold">حالة الخطة</CFormLabel>
                <CFormSelect value={status} onChange={(e) => { setStatus(e.target.value); setCurrentPage(1); }}>
                  <option value="">كل الحالات</option>
                  <option value="Active">نشط (Active)</option>
                  <option value="Completed">مكتمل (Completed)</option>
                  <option value="Suspended">موقوف (Suspended)</option>
                  <option value="Cancelled">ملغي (Cancelled)</option>
                </CFormSelect>
              </CCol>
              <CCol md={3}>
                <CFormLabel className="small text-muted fw-bold">كود الطبيب</CFormLabel>
                <CFormInput 
                  type="number" 
                  placeholder="أدخل كود الطبيب..." 
                  value={doctorId} 
                  onChange={(e) => { setDoctorId(e.target.value !== '' ? Number(e.target.value) : ''); setCurrentPage(1); }} 
                />
              </CCol>
              <CCol md={3}>
                <CFormLabel className="small text-muted fw-bold">من تاريخ البدء</CFormLabel>
                <CFormInput type="date" value={fromDate} onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }} />
              </CCol>
              <CCol md={3}>
                <CFormLabel className="small text-muted fw-bold">إلى تاريخ</CFormLabel>
                <CFormInput type="date" value={toDate} onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }} />
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>

        {/* جدول عرض بيانات التقرير */}
        <CCard className="border-0 shadow-sm bg-white">
          <CCardHeader className="bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <div className="bg-primary-light text-primary rounded p-2 me-2 d-inline-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px', backgroundColor: '#e6f0ff' }}>
                <FontAwesomeIcon icon={faFileMedical} size="lg" />
              </div>
              <div>
                <h5 className="mb-0 text-dark fw-bold">متابعة خطط العلاج المشتركة</h5>
                <small className="text-muted">إجمالي الخطط الحالية المفلترة: {totalCount}</small>
              </div>
            </div>
          </CCardHeader>
          <CCardBody className="p-0">
            {loading ? (
              <div className="text-center py-5">
                <CSpinner color="primary" variant="grow" />
                <p className="text-muted mt-2 small">جاري تحميل بيانات التقرير الطبي...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger m-3 border-0 shadow-sm" role="alert">
                حدث خطأ أثناء جلب بيانات التقرير: {error.message}
              </div>
            ) : data?.treatmentPlansReport.items.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <p className="mb-0 fs-5">لا توجد خطط علاجية تطابق فلاتر البحث الحالية.</p>
              </div>
            ) : (
              <>
                <CTable hover responsive className="align-middle mb-0 custom-report-table text-nowrap">
                  <CTableHead className="table-light text-secondary border-bottom">
                    <CTableRow>
                      <CTableHeaderCell className="ps-4 py-3">كود الخطة</CTableHeaderCell>
                      <CTableHeaderCell>عنوان الخطة ونوعها</CTableHeaderCell>
                      <CTableHeaderCell><FontAwesomeIcon icon={faUser} className="me-1 text-muted" /> المريض</CTableHeaderCell>
                      <CTableHeaderCell><FontAwesomeIcon icon={faUserMd} className="me-1 text-muted" /> الطبيب المعالج</CTableHeaderCell>
                      <CTableHeaderCell><FontAwesomeIcon icon={faCalendarAlt} className="me-1 text-muted" /> تاريخ البدء</CTableHeaderCell>
                      <CTableHeaderCell><FontAwesomeIcon icon={faClock} className="me-1 text-muted" /> المدة الحالية</CTableHeaderCell>
                      <CTableHeaderCell className="pe-4">الحالة</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {data?.treatmentPlansReport.items.map((plan) => (
                      <CTableRow key={plan.planID} className="border-bottom">
                        <CTableDataCell className="ps-4 text-muted fw-bold">#{plan.planID}</CTableDataCell>
                        <CTableDataCell>
                          <div className="fw-bold text-dark">{plan.planTitle}</div>
                          <span className="text-muted small bg-light px-2 py-0.5 rounded border">{plan.planType}</span>
                        </CTableDataCell>
                        <CTableDataCell className="text-dark fw-semibold">{plan.patientName}</CTableDataCell>
                        <CTableDataCell className="text-secondary">
                          <span className="d-block text-dark fw-medium">{plan.doctorName}</span>
                          <span className="text-muted small">ID: {plan.doctorID}</span>
                        </CTableDataCell>
                        <CTableDataCell>{new Date(plan.startDate).toLocaleDateString('ar-EG')}</CTableDataCell>
                        <CTableDataCell className="fw-bold text-primary">{plan.durationDays} يوم</CTableDataCell>
                        <CTableDataCell className="pe-4">{getStatusBadge(plan.status)}</CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>

                {/* جزء التحكم بالـ Pagination (البيجنج) */}
                {totalPages > 1 && (
                  <div className="d-flex justify-content-between align-items-center p-3 border-top bg-light-foot">
                    <div className="small text-muted">
                      عرض الصفحة {currentPage} من {totalPages}
                    </div>
                    <CPagination className="mb-0" align="end" aria-label="Page navigation">
                      <CPaginationItem 
                        disabled={currentPage === 1} 
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        style={{ cursor: 'pointer' }}
                      >
                        السابق
                      </CPaginationItem>
                      {[...Array(totalPages)].map((_, index) => (
                        <CPaginationItem
                          key={index + 1}
                          active={index + 1 === currentPage}
                          onClick={() => setCurrentPage(index + 1)}
                          style={{ cursor: 'pointer' }}
                        >
                          {index + 1}
                        </CPaginationItem>
                      ))}
                      <CPaginationItem 
                        disabled={currentPage === totalPages} 
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        style={{ cursor: 'pointer' }}
                      >
                        التالي
                      </CPaginationItem>
                    </CPagination>
                  </div>
                )}
              </>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default TreatmentPlansReport;