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
import './EmployeeAttendanceReport.css';

// ─────────────────────────────────────────────
//  GraphQL Queries
// ─────────────────────────────────────────────

export const GET_EMPLOYEE_ATTENDANCE_REPORT = gql`
  query GetEmployeeAttendanceReport(
    $startDate: DateTime
    $endDate: DateTime
    $branchId: Int
    $employeeId: Int
    $pageNumber: Int!
    $pageSize: Int!
  ) {
    employeeAttendanceReport(
      startDate: $startDate
      endDate: $endDate
      branchId: $branchId
      employeeId: $employeeId
      pageNumber: $pageNumber
      pageSize: $pageSize
    ) {
      attendanceID
      employeeID
      employeeName
      branchID
      branchName
      clockIn
      clockOut
      actualHours
      notes
      totalCount
    }
  }
`;

export const GET_BRANCHES_DROPDOWN = gql`
  query GetBranchesDropdown {
    branchesDropdown {
      value
      label
    }
  }
`;

export const GET_EMPLOYEES = gql`
  query GetEmployees($filter: EmployeeFilterInput!) {
    employees(filter: $filter) {
      items {
        employeeID
        fullName
      }
    }
  }
`;

// ─────────────────────────────────────────────
//  Interfaces
// ─────────────────────────────────────────────

interface AttendanceReportItem {
  attendanceID: number;
  employeeID: number;
  employeeName: string;
  branchID: number | null;
  branchName: string;
  clockIn: string;
  clockOut: string | null;
  actualHours: number;
  notes: string | null;
  totalCount: number;
}

interface GetAttendanceReportData {
  employeeAttendanceReport: AttendanceReportItem[];
}

interface DropdownItem {
  value: string;
  label: string;
}

interface GetBranchesDropdownData {
  branchesDropdown: DropdownItem[];
}

interface EmployeeListItem {
  employeeID: number;
  fullName: string;
}

interface GetEmployeesData {
  employees: {
    items: EmployeeListItem[];
  };
}

const EmployeeAttendanceReport: React.FC = () => {
  const PAGE_SIZE = 10;

  // Filter States
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [branchId, setBranchId] = useState<number | ''>('');
  const [employeeId, setEmployeeId] = useState<number | ''>('');
  const [page, setPage] = useState<number>(1);

  // Active Query variables (applied filters)
  const [appliedFilters, setAppliedFilters] = useState({
    startDate: null as string | null,
    endDate: null as string | null,
    branchId: null as number | null,
    employeeId: null as number | null,
  });

  // Query Branches for Filter
  const { data: branchesData, loading: loadingBranches } = useQuery<GetBranchesDropdownData>(
    GET_BRANCHES_DROPDOWN
  );

  // Query Employees for Filter
  const { data: employeesData, loading: loadingEmployees } = useQuery<GetEmployeesData>(
    GET_EMPLOYEES,
    {
      variables: {
        filter: {
          page: 1,
          pageSize: 150,
        },
      },
    }
  );

  // Query Attendance Report
  const { data: reportData, loading: loadingReport, error: reportError } = useQuery<
    GetAttendanceReportData
  >(GET_EMPLOYEE_ATTENDANCE_REPORT, {
    variables: {
      startDate: appliedFilters.startDate ? `${appliedFilters.startDate}T00:00:00Z` : null,
      endDate: appliedFilters.endDate ? `${appliedFilters.endDate}T23:59:59Z` : null,
      branchId: appliedFilters.branchId || null,
      employeeId: appliedFilters.employeeId || null,
      pageNumber: page,
      pageSize: PAGE_SIZE,
    },
    fetchPolicy: 'cache-and-network',
  });

  // Apply Filter Handler
  const handleApplyFilters = () => {
    setPage(1); // Reset page to 1
    setAppliedFilters({
      startDate: startDate || null,
      endDate: endDate || null,
      branchId: branchId !== '' ? Number(branchId) : null,
      employeeId: employeeId !== '' ? Number(employeeId) : null,
    });
  };

  // Reset Filter Handler
  const handleResetFilters = () => {
    setStartDate('');
    setEndDate('');
    setBranchId('');
    setEmployeeId('');
    setPage(1);
    setAppliedFilters({
      startDate: null,
      endDate: null,
      branchId: null,
      employeeId: null,
    });
  };

  // Helper: Format DateTime for Arabic view
  const formatDateTime = (dateStr: string | null) => {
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
  const items = reportData?.employeeAttendanceReport || [];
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
                    <i className="fa fa-user-clock"></i>
                  </div>
                  <div>
                    <h5 className="mb-0 font-weight-bold">تقرير حضور وانصراف الموظفين</h5>
                    <small className="text-muted">مراقبة مواعيد الحضور والانصراف وحساب ساعات العمل الفعلية للموظفين والشفتات</small>
                  </div>
                </div>
                <div>
                  <span className="badge bg-primary text-white p-2">
                    <i className="fa fa-business-time me-1"></i> تقارير الموظفين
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

                  {/* Branch Select */}
                  <CCol xs={12} md={3}>
                    <div className="filter-label">
                      <i className="fa fa-map-marker-alt text-muted"></i> الفرع
                    </div>
                    <CFormSelect
                      className="custom-input"
                      value={branchId}
                      onChange={(e) => setBranchId(e.target.value === '' ? '' : Number(e.target.value))}
                      disabled={loadingBranches}
                    >
                      <option value="">كل الفروع</option>
                      {branchesData?.branchesDropdown.map((branch) => (
                        <option key={branch.value} value={branch.value}>
                          {branch.label}
                        </option>
                      ))}
                    </CFormSelect>
                  </CCol>

                  {/* Employee Select */}
                  <CCol xs={12} md={3}>
                    <div className="filter-label">
                      <i className="fa fa-users text-muted"></i> الموظف
                    </div>
                    <CFormSelect
                      className="custom-input"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value === '' ? '' : Number(e.target.value))}
                      disabled={loadingEmployees}
                    >
                      <option value="">كل الموظفين</option>
                      {employeesData?.employees?.items?.map((emp) => (
                        <option key={emp.employeeID} value={emp.employeeID}>
                          {emp.fullName}
                        </option>
                      ))}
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
                  <div>حدث خطأ أثناء تحميل بيانات الحضور والانصراف: {reportError.message}</div>
                </CAlert>
              )}

              {/* Loading State */}
              {loadingReport ? (
                <div className="text-center py-5">
                  <CSpinner color="primary" variant="grow" className="mb-2" />
                  <div className="text-muted">جاري تحميل تقارير الحضور والانصراف...</div>
                </div>
              ) : (
                <>
                  {items.length === 0 ? (
                    <div className="text-center py-5 border rounded bg-light">
                      <i className="fa fa-user-clock text-muted fs-1 mb-3 text-secondary"></i>
                      <h6 className="text-secondary">لا توجد سجلات حضور وانصراف مطابقة لخيارات البحث</h6>
                    </div>
                  ) : (
                    <div className="report-table-container">
                      <CTable hover responsive className="report-table">
                        <CTableHead>
                          <CTableRow>
                            <CTableHeaderCell>الموظف</CTableHeaderCell>
                            <CTableHeaderCell>الفرع</CTableHeaderCell>
                            <CTableHeaderCell>الحضور</CTableHeaderCell>
                            <CTableHeaderCell>الانصراف</CTableHeaderCell>
                            <CTableHeaderCell className="text-center">ساعات العمل الفعلية</CTableHeaderCell>
                            <CTableHeaderCell className="text-center">حالة الوردية</CTableHeaderCell>
                            <CTableHeaderCell>ملاحظات</CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>
                        <CTableBody>
                          {items.map((item) => (
                            <CTableRow key={item.attendanceID}>
                              {/* Employee Name */}
                              <CCol>
                                <CTableDataCell>
                                  <div className="employee-badge">
                                    <i className="fa fa-user text-primary-50"></i>
                                    {item.employeeName}
                                  </div>
                                  <div className="job-subtitle">كود الموظف: #{item.employeeID}</div>
                                </CTableDataCell>
                              </CCol>

                              {/* Branch Name */}
                              <CTableDataCell>
                                <span className="text-muted">
                                  <i className="fa fa-map-marker-alt text-danger me-1"></i>
                                  {item.branchName || 'غير محدد'}
                                </span>
                              </CTableDataCell>

                              {/* Clock In */}
                              <CTableDataCell>
                                <span className="time-stamp text-success">
                                  <i className="fa fa-sign-in-alt me-1"></i>
                                  {formatDateTime(item.clockIn)}
                                </span>
                              </CTableDataCell>

                              {/* Clock Out */}
                              <CTableDataCell>
                                {item.clockOut ? (
                                  <span className="time-stamp text-danger">
                                    <i className="fa fa-sign-out-alt me-1"></i>
                                    {formatDateTime(item.clockOut)}
                                  </span>
                                ) : (
                                  <span className="text-warning font-weight-bold">-</span>
                                )}
                              </CTableDataCell>

                              {/* Working Hours */}
                              <CTableDataCell className="text-center">
                                <span className="hours-badge">
                                  {item.actualHours} ساعة
                                </span>
                              </CTableDataCell>

                              {/* Shift Status */}
                              <CTableDataCell className="text-center">
                                {item.clockOut ? (
                                  <span className="status-completed">
                                    <i className="fa fa-check-circle"></i> مكتملة
                                  </span>
                                ) : (
                                  <span className="status-active">
                                    <i className="fa fa-circle-notch fa-spin"></i> قيد العمل حالياً
                                  </span>
                                )}
                              </CTableDataCell>

                              {/* Notes */}
                              <CTableDataCell>
                                <div className="notes-text" title={item.notes || ''}>
                                  {item.notes || '-'}
                                </div>
                              </CTableDataCell>
                            </CTableRow>
                          ))}
                        </CTableBody>
                      </CTable>

                      {/* Pagination Container */}
                      <div className="pagination-container">
                        <div className="pagination-info">
                          عرض السجلات من {(page - 1) * PAGE_SIZE + 1} إلى{' '}
                          {Math.min(page * PAGE_SIZE, totalCount)} من إجمالي {totalCount} سجل حضور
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

export default EmployeeAttendanceReport;
