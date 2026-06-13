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
import './MostPrescribedDrugs.css';

// GraphQL Query definitions
export const GET_MOST_PRESCRIBED_DRUGS_REPORT = gql`
  query GetMostPrescribedDrugsReport(
    $startDate: DateTime
    $endDate: DateTime
    $doctorId: Int
    $pageNumber: Int!
    $pageSize: Int!
  ) {
    mostPrescribedDrugsReport(
      startDate: $startDate
      endDate: $endDate
      doctorId: $doctorId
      pageNumber: $pageNumber
      pageSize: $pageSize
    ) {
      drugName
      prescriptionCount
      totalCount
    }
  }
`;

export const GET_DOCTORS = gql`
  query GetDoctors($filter: DoctorFilterInput!) {
    doctors(filter: $filter) {
      items {
        doctorID
        fullName
      }
    }
  }
`;

// TS Interfaces
interface DrugReportItem {
  drugName: string;
  prescriptionCount: number;
  totalCount: number;
}

interface GetMostPrescribedDrugsReportData {
  mostPrescribedDrugsReport: DrugReportItem[];
}

interface Doctor {
  doctorID: number;
  fullName: string;
}

interface GetDoctorsData {
  doctors: {
    items: Doctor[];
  };
}

const MostPrescribedDrugs: React.FC = () => {
  // Page size config
  const PAGE_SIZE = 10;

  // Filter States
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [doctorId, setDoctorId] = useState<number | ''>('');
  const [page, setPage] = useState<number>(1);

  // Active Query variables (to avoid refetching on every keystroke)
  const [appliedFilters, setAppliedFilters] = useState({
    startDate: null as string | null,
    endDate: null as string | null,
    doctorId: null as number | null,
  });

  // Query Doctors
  const { data: doctorsData, loading: loadingDoctors } = useQuery<GetDoctorsData>(GET_DOCTORS, {
    variables: {
      filter: {
        page: 1,
        pageSize: 100,
      },
    },
  });

  // Query Report Data
  const { data: reportData, loading: loadingReport, error: reportError, refetch } = useQuery<
    GetMostPrescribedDrugsReportData
  >(GET_MOST_PRESCRIBED_DRUGS_REPORT, {
    variables: {
      startDate: appliedFilters.startDate ? `${appliedFilters.startDate}T00:00:00Z` : null,
      endDate: appliedFilters.endDate ? `${appliedFilters.endDate}T23:59:59Z` : null,
      doctorId: appliedFilters.doctorId || null,
      pageNumber: page,
      pageSize: PAGE_SIZE,
    },
    fetchPolicy: 'cache-and-network',
  });

  // Apply Filter Handler
  const handleApplyFilters = () => {
    setPage(1); // Reset to page 1
    setAppliedFilters({
      startDate: startDate || null,
      endDate: endDate || null,
      doctorId: doctorId !== '' ? Number(doctorId) : null,
    });
  };

  // Reset Filter Handler
  const handleResetFilters = () => {
    setStartDate('');
    setEndDate('');
    setDoctorId('');
    setPage(1);
    setAppliedFilters({
      startDate: null,
      endDate: null,
      doctorId: null,
    });
  };

  // Pagination Calculations
  const items = reportData?.mostPrescribedDrugsReport || [];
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
                    <i className="fa fa-pills"></i>
                  </div>
                  <div>
                    <h5 className="mb-0 font-weight-bold">تقرير الأدوية الأكثر وصفاً</h5>
                    <small className="text-muted">عرض الأدوية الموصوفة للمرضى حسب التكرار والترتيب التنازلي</small>
                  </div>
                </div>
                <div>
                  <span className="badge bg-light text-dark p-2 border">
                    <i className="fa fa-database text-primary me-1"></i>
                    نظام العيادة
                  </span>
                </div>
              </div>
            </CCardHeader>

            <CCardBody className="p-4">
              {/* Filter Section */}
              <div className="filter-section">
                <h6 className="mb-3 text-primary">
                  <i className="fa fa-filter me-1"></i> خيارات التصفية والبحث
                </h6>
                <CRow className="align-items-end g-3">
                  {/* Start Date */}
                  <CCol xs={12} md={3}>
                    <div className="filter-label">
                      <i className="fa fa-calendar-alt text-muted"></i> تاريخ البدء
                    </div>
                    <CFormInput
                      type="date"
                      className="custom-input"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </CCol>

                  {/* End Date */}
                  <CCol xs={12} md={3}>
                    <div className="filter-label">
                      <i className="fa fa-calendar-alt text-muted"></i> تاريخ الانتهاء
                    </div>
                    <CFormInput
                      type="date"
                      className="custom-input"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </CCol>

                  {/* Doctor ID */}
                  <CCol xs={12} md={3}>
                    <div className="filter-label">
                      <i className="fa fa-user-md text-muted"></i> الطبيب المعالج
                    </div>
                    <CFormSelect
                      className="custom-input"
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value === '' ? '' : Number(e.target.value))}
                      disabled={loadingDoctors}
                    >
                      <option value="">كل الأطباء</option>
                      {doctorsData?.doctors?.items?.map((doc) => (
                        <option key={doc.doctorID} value={doc.doctorID}>
                          {doc.fullName}
                        </option>
                      ))}
                    </CFormSelect>
                  </CCol>

                  {/* Action Buttons */}
                  <CCol xs={12} md={3} className="d-flex gap-2">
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
                      <i className="fa fa-undo"></i> إعادة تعيين
                    </CButton>
                  </CCol>
                </CRow>
              </div>

              {/* Error State */}
              {reportError && (
                <CAlert color="danger" className="d-flex align-items-center gap-2">
                  <i className="fa fa-exclamation-triangle fs-5"></i>
                  <div>حدث خطأ أثناء تحميل بيانات التقرير: {reportError.message}</div>
                </CAlert>
              )}

              {/* Loading State */}
              {loadingReport ? (
                <div className="text-center py-5">
                  <CSpinner color="primary" variant="grow" className="mb-2" />
                  <div className="text-muted">جاري تحميل بيانات التقرير...</div>
                </div>
              ) : (
                <>
                  {/* Table Section */}
                  {items.length === 0 ? (
                    <div className="text-center py-5 border rounded bg-light">
                      <i className="fa fa-folder-open text-muted fs-1 mb-3"></i>
                      <h6 className="text-secondary">لا توجد بيانات مطابقة لخيارات البحث الحالية</h6>
                    </div>
                  ) : (
                    <div className="report-table-container">
                      <CTable hover responsive className="report-table">
                        <CTableHead>
                          <CTableRow>
                            <CTableHeaderCell style={{ width: '80px' }}>الترتيب</CTableHeaderCell>
                            <CTableHeaderCell>اسم الدواء</CTableHeaderCell>
                            <CTableHeaderCell className="text-center" style={{ width: '250px' }}>
                              عدد مرات الوصف (التكرار)
                            </CTableHeaderCell>
                          </CTableRow>
                        </CTableHead>
                        <CTableBody>
                          {items.map((item, index) => {
                            const rank = (page - 1) * PAGE_SIZE + index + 1;
                            return (
                              <CTableRow key={item.drugName + index}>
                                <CTableDataCell>
                                  <div className={`rank-circle rank-${rank <= 3 ? rank : 'default'}`}>
                                    {rank}
                                  </div>
                                </CTableDataCell>
                                <CTableDataCell>
                                  <div className="drug-badge">
                                    <i className="fa fa-capsules text-secondary"></i>
                                    {item.drugName}
                                  </div>
                                </CTableDataCell>
                                <CTableDataCell className="text-center">
                                  <span className="count-badge">
                                    {item.prescriptionCount} روشتة
                                  </span>
                                </CTableDataCell>
                              </CTableRow>
                            );
                          })}
                        </CTableBody>
                      </CTable>

                      {/* Pagination Container */}
                      <div className="pagination-container">
                        <div className="pagination-info">
                          عرض الأدوية من {(page - 1) * PAGE_SIZE + 1} إلى{' '}
                          {Math.min(page * PAGE_SIZE, totalCount)} من إجمالي {totalCount} دواء موصوف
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

export default MostPrescribedDrugs;
