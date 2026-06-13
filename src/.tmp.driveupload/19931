import React, { useState } from 'react';
import { useQuery, gql } from '@apollo/client';
import {
  CCard,
  CCardHeader,
  CCardBody,
  CCol,
  CRow,
  CFormInput,
  CFormSelect,
  CButton,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CPagination,
  CPaginationItem,
  CSpinner,
  CAlert
} from '@coreui/react';
import './EmployeeShiftsReport.css';

// ─────────────────────────────────────────────
//  GraphQL Queries
// ─────────────────────────────────────────────

export const GET_EMPLOYEE_SHIFTS_REPORT = gql`
  query GetEmployeeShiftsReport(
    $clinicId: Int
    $startDate: DateTime
    $endDate: DateTime
    $isActive: Boolean
    $pageNumber: Int!
    $pageSize: Int!
  ) {
    employeeShiftsReport(
      clinicId: $clinicId
      startDate: $startDate
      endDate: $endDate
      isActive: $isActive
      pageNumber: $pageNumber
      pageSize: $pageSize
    ) {
      shiftID
      employeeID
      employeeName
      jobTitle
      clinicID
      clinicName
      startTime
      endTime
      isActive
      totalCount
    }
  }
`;

export const GET_CLINICS = gql`
  query GetClinics {
    clinics {
      clinicID
      clinicName
    }
  }
`;

// ─────────────────────────────────────────────
//  Interfaces
// ─────────────────────────────────────────────

interface ShiftReportItem {
  shiftID: number;
  employeeID: number;
  employeeName: string;
  jobTitle: string;
  clinicID: number;
  clinicName: string;
  startTime: string;
  endTime: string;
  isActive: boolean;
  totalCount: number;
}

interface GetShiftReportData {
  employeeShiftsReport: ShiftReportItem[];
}

interface ClinicListItem {
  clinicID: number;
  clinicName: string;
}

interface GetClinicsData {
  clinics: ClinicListItem[];
}

const EmployeeShiftsReport: React.FC = () => {
  const PAGE_SIZE = 10;

  // Filter States
  const [clinicId, setClinicId] = useState<number | ''>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean | ''>('');
  const [page, setPage] = useState<number>(1);

  // Active Query variables (applied filters)
  const [appliedFilters, setAppliedFilters] = useState({
    clinicId: null as number | null,
    startDate: null as string | null,
    endDate: null as string | null,
    isActive: null as boolean | null,
  });

  // Query Clinics for filter dropdown
  const { data: clinicsData, loading: loadingClinics } = useQuery<GetClinicsData>(GET_CLINICS);

  // Query Shift Report Data
  const { data: reportData, loading: loadingReport, error: reportError } = useQuery<
    GetShiftReportData
  >(GET_EMPLOYEE_SHIFTS_REPORT, {
    variables: {
      clinicId: appliedFilters.clinicId || null,
      startDate: appliedFilters.startDate ? `${appliedFilters.startDate}T00:00:00Z` : null,
      endDate: appliedFilters.endDate ? `${appliedFilters.endDate}T23:59:59Z` : null,
      isActive: appliedFilters.isActive === null ? null : appliedFilters.isActive,
      pageNumber: page,
      pageSize: PAGE_SIZE,
    },
    fetchPolicy: 'cache-and-network',
  });

  // Apply Filter Handler
  const handleApplyFilters = () => {
    setPage(1); // Reset page to 1
    setAppliedFilters({
      clinicId: clinicId !== '' ? Number(clinicId) : null,
      startDate: startDate || null,
      endDate: endDate || null,
      isActive: isActive === '' ? null : isActive,
    });
  };

  // Reset Filter Handler
  const handleResetFilters = () => {
    setClinicId('');
    setStartDate('');
    setEndDate('');
    setIsActive('');
    setPage(1);
    setAppliedFilters({
      clinicId: null,
      startDate: null,
      endDate: null,
      isActive: null,
    });
  };

  // Helper: Format DateTime for Arabic view
  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('ar-EG', {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return dateStr;
    }
  };

  // Paging Calculations
  const items = reportData?.employeeShiftsReport || [];
  const totalCount = items[0]?.totalCount || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  // Render pagination items dynamically
  const renderPaginationItems = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <CPaginationItem
          key={i}
          active={i === page}
          onClick={() => setPage(i)}
          style={{ cursor: 'pointer' }}
        >
          {i}
        </CPaginationItem>
      );
    }
    return pages;
  };

  return (
    <div className="rtl-layout app-container">
      <CRow>
        <CCol xs={12}>
          <CCard className="report-card mb-4">
            <CCardHeader className="report-header">
              <div className="d-flex justify-content-between align-items-center">
                <div className="report-title">
                  <div className="report-title-icon">
                    <i className="fa fa-calendar-alt"></i>
                  </div>
                  <div>
                    <h5 className="mb-0 font-weight-bold">تقرير شفتات الموظفين</h5>
                    <small className="text-muted">عرض تفاصيل شفتات العمل النشطة والمنتهية موزعة حسب العيادة والموظف</small>
                  </div>
                </div>
                <div>
                  <span className="badge bg-purple-50 text-purple p-2 border border-purple">
                    <i className="fa fa-business-time me-1"></i> شفتات العمل
                  </span>
                </div>
              </div>
            </CCardHeader>

            <CCardBody className="p-4">
              {/* Filter Section */}
              <div className="filter-section">
                <h6 className="mb-3 text-primary">
                  <i className="fa fa-sliders-h me-1"></i> خيارات التصفية والبحث
                </h6>
                <CRow className="align-items-end g-3">
                  {/* Start Date */}
                  <CCol xs={12} md={2}>
                    <div className="filter-label">
                      <i className="fa fa-calendar-day text-muted"></i> تاريخ البدء
                    </div>
                    <CFormInput
                      type="date"
                      className="custom-input"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </CCol>

                  {/* End Date */}
                  <CCol xs={12} md={2}>
                    <div className="filter-label">
                      <i className="fa fa-calendar-day text-muted"></i> تاريخ الانتهاء
                    </div>
                    <CFormInput
                      type="date"
                      className="custom-input"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </CCol>

                  {/* Clinic Select */}
                  <CCol xs={12} md={3}>
                    <div className="filter-label">
                      <i className="fa fa-clinic-medical text-muted"></i> العيادة
                    </div>
                    <CFormSelect
                      className="custom-input"
                      value={clinicId}
                      onChange={(e) => setClinicId(e.target.value === '' ? '' : Number(e.target.value))}
                      disabled={loadingClinics}
                    >
                      <option value="">كل العيادات</option>
                      {clinicsData?.clinics?.map((clinic) => (
                        <option key={clinic.clinicID} value={clinic.clinicID}>
                          {clinic.clinicName}
                        </option>
                      ))}
                    </CFormSelect>
                  </CCol>

                  {/* Status Select */}
                  <CCol xs={12} md={3}>
                    <div className="filter-label">
                      <i className="fa fa-toggle-on text-muted"></i> حالة الشفت
                    </div>
                    <CFormSelect
                      className="custom-input"
                      value={isActive === '' ? '' : isActive ? 'active' : 'ended'}
                      onChange={(e) => {
                        const val = e.target.value;
                        setIsActive(val === '' ? '' : val === 'active');
                      }}
                    >
                      <option value="">كل الحالات</option>
                      <option value="active">نشط (قيد العمل)</option>
                      <option value="ended">منتهي</option>
                    </CFormSelect>
                  </CCol>

                  {/* Action Buttons */}
                  <CCol xs={12} md={2} className="d-flex gap-2">
                    <CButton
                      color="primary"
                      className="btn-filter flex-grow-1"
                      onClick={handleApplyFilters}
                    >
                      <i className="fa fa-search"></i> تصفية
                    </CButton>
                    <CButton
                      color="light"
                      className="btn-reset"
                      onClick={handleResetFilters}
                    >
                      <i className="fa fa-undo"></i>
                    </CButton>
                  </CCol>
                </CRow>
              </div>

              {/* Error State */}
              {reportError && (
                <CAlert color="danger" className="d-flex align-items-center gap-2">
                  <i className="fa fa-exclamation-triangle fs-5"></i>
                  <div>حدث خطأ أثناء تحميل شفتات العمل: {reportError.message}</div>
                </CAlert>
              )}

              {/* Loading State */}
              {loadingReport ? (
                <div className="text-center py-5">
                  <CSpinner color="primary" variant="grow" className="mb-2" />
                  <div className="text-muted">جاري تحميل شفتات العمل...</div>
                </div>
              ) : (
                <>
                  {items.length === 0 ? (
                    <div className="text-center py-5 border rounded bg-light">
                      <i className="fa fa-calendar-times text-muted fs-1 mb-3"></i>
                      <h6 className="text-secondary">لا توجد شفتات عمل مطابقة لخيارات البحث</h6>
                    </div>
                  ) : (
                    <div className="report-table-container">
                      <CTable hover responsive className="report-table">
                        <CTableHead>
                          <CTableRow>
                            <CTableHeaderCell>الموظف</CTableHeaderCell>
                            <CTableHeaderCell>العيادة</CTableHeaderCell>
                            <CTableHeaderCell>وقت البدء</CTableHeaderCell>
                            <CTableHeaderCell>وقت الانتهاء</CTableHeaderCell>
                            <CTableHeaderCell className="text-center">الحالة</CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>
                        <CTableBody>
                          {items.map((item) => (
                            <CTableRow key={item.shiftID}>
                              {/* Employee Details */}
                              <CTableDataCell>
                                <div className="employee-badge">
                                  <i className="fa fa-user-tie text-muted me-1"></i>
                                  {item.employeeName}
                                </div>
                                <div className="job-subtitle">{item.jobTitle} (كود: #{item.employeeID})</div>
                              </CTableDataCell>

                              {/* Clinic Name */}
                              <CTableDataCell>
                                <span className="clinic-badge">
                                  <i className="fa fa-hospital-symbol"></i>
                                  {item.clinicName}
                                </span>
                              </CTableDataCell>

                              {/* Start Time */}
                              <CTableDataCell>
                                <span className="time-stamp text-secondary">
                                  <i className="fa fa-hourglass-start me-1"></i>
                                  {formatDateTime(item.startTime)}
                                </span>
                              </CTableDataCell>

                              {/* End Time */}
                              <CTableDataCell>
                                <span className="time-stamp text-secondary">
                                  <i className="fa fa-hourglass-end me-1"></i>
                                  {formatDateTime(item.endTime)}
                                </span>
                              </CTableDataCell>

                              {/* Shift Status */}
                              <CTableDataCell className="text-center">
                                {item.isActive ? (
                                  <span className="status-active">
                                    <i className="fa fa-toggle-on text-success me-1"></i>
                                    شفت نشط
                                  </span>
                                ) : (
                                  <span className="status-ended">
                                    <i className="fa fa-toggle-off text-muted me-1"></i>
                                    منتهي
                                  </span>
                                )}
                              </CTableDataCell>
                            </CTableRow>
                          ))}
                        </CTableBody>
                      </CTable>

                      {/* Pagination Container */}
                      <div className="pagination-container">
                        <div className="pagination-info">
                          عرض الشفتات من {(page - 1) * PAGE_SIZE + 1} إلى{' '}
                          {Math.min(page * PAGE_SIZE, totalCount)} من إجمالي {totalCount} شفت عمل
                        </div>
                        {totalPages > 1 && (
                          <CPagination className="mb-0">
                            <CPaginationItem
                              disabled={page === 1}
                              onClick={() => setPage(page - 1)}
                              style={{ cursor: 'pointer' }}
                            >
                              <i className="fa fa-chevron-right me-1"></i> السابق
                            </CPaginationItem>
                            {renderPaginationItems()}
                            <CPaginationItem
                              disabled={page === totalPages}
                              onClick={() => setPage(page + 1)}
                              style={{ cursor: 'pointer' }}
                            >
                              التالي <i className="fa fa-chevron-left ms-1"></i>
                            </CPaginationItem>
                          </CPagination>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </div>
  );
};

export default EmployeeShiftsReport;
  