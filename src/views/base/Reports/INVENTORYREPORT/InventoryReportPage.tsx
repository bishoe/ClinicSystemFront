// src/views/reports/InventoryReportPage.tsx
import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
 import {
   GetInventoryReportResponse,
  GetInventoryReportVariables,
  SupplierFilterInput,
  SuppliersResponse,
} from './inventory';

import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CBadge,
  CFormSelect,
  CFormInput,
  CFormLabel,
  CButton,
  CSpinner,
  CAlert,
  CPagination,
  CPaginationItem,
} from '@coreui/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBoxesStacked,
  faExclamationTriangle,
  faMoneyBillWave,
  faFilter,
  faRotateLeft,
  faWarehouse,
} from '@fortawesome/free-solid-svg-icons';
import { InventoryReportFilterInput } from './inventory';
import { GET_INVENTORY_REPORT, GET_SUPPLIERS_LIST } from './inventoryReport';

 

 

const InventoryReportPage: React.FC = () => {
  const [filter, setFilter] = useState<InventoryReportFilterInput>({
    pageNumber: 1,
    pageSize: 10,
    lowStockThreshold: 10,
  });

  // مدخلات الفلتر (قبل الضغط على بحث)
  const [draftFilter, setDraftFilter] = useState<InventoryReportFilterInput>(filter);

const { data, loading, error } = useQuery<GetInventoryReportResponse, GetInventoryReportVariables>(
  GET_INVENTORY_REPORT,
  {
    variables: { filter },
    fetchPolicy: 'cache-and-network',
  }
);

const { data: suppliersData } = useQuery<SuppliersResponse, { filter: SupplierFilterInput }>(
  GET_SUPPLIERS_LIST,
  {
    variables: { filter: { page: 1, pageSize: 1000 } },
  }
);
  const handleApplyFilters = () => {
    setFilter({ ...draftFilter, pageNumber: 1 });
  };

  const handleResetFilters = () => {
    const reset: InventoryReportFilterInput = {
      pageNumber: 1,
      pageSize: 10,
      lowStockThreshold: 10,
    };
    setDraftFilter(reset);
    setFilter(reset);
  };

  const handlePageChange = (page: number) => {
    setFilter((prev) => ({ ...prev, pageNumber: page }));
  };

  const report = data?.inventoryReport;

  return (
    <div className="inventory-report-page">
      {/* ===== Page Title ===== */}
      <div className="d-flex align-items-center mb-4">
        <div className="report-icon-wrapper me-3">
          <FontAwesomeIcon icon={faWarehouse} size="lg" />
        </div>
        <div>
          <h4 className="mb-0 fw-semibold">تقرير المخزون الحالي</h4>
          <small className="text-medium-emphasis">
            عرض كل الأصناف، القيمة الإجمالية، وتنبيهات الكميات المنخفضة
          </small>
        </div>
      </div>

      {/* ===== Summary Cards ===== */}
      <CRow className="mb-4 g-3">
        <CCol sm={6} lg={4}>
          <CCard className="summary-card border-0 shadow-sm h-100">
            <CCardBody className="d-flex align-items-center">
              <div className="summary-icon bg-primary-subtle text-primary me-3">
                <FontAwesomeIcon icon={faBoxesStacked} size="lg" />
              </div>
              <div>
                <div className="text-medium-emphasis small">عدد الأصناف</div>
                <div className="fs-4 fw-bold">{report?.totalCount ?? 0}</div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol sm={6} lg={4}>
          <CCard className="summary-card border-0 shadow-sm h-100">
            <CCardBody className="d-flex align-items-center">
              <div className="summary-icon bg-success-subtle text-success me-3">
                <FontAwesomeIcon icon={faMoneyBillWave} size="lg" />
              </div>
              <div>
                <div className="text-medium-emphasis small">القيمة الإجمالية للمخزون</div>
                <div className="fs-4 fw-bold">
                  {report?.grandTotalValue?.toLocaleString('ar-EG', {
                    minimumFractionDigits: 2,
                  }) ?? '0.00'}{' '}
                  <span className="fs-6 text-medium-emphasis">ج.م</span>
                </div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        <CCol sm={6} lg={4}>
          <CCard className="summary-card border-0 shadow-sm h-100">
            <CCardBody className="d-flex align-items-center">
              <div className="summary-icon bg-danger-subtle text-danger me-3">
                <FontAwesomeIcon icon={faExclamationTriangle} size="lg" />
              </div>
              <div>
                <div className="text-medium-emphasis small">أصناف منخفضة المخزون</div>
                <div className="fs-4 fw-bold text-danger">{report?.lowStockCount ?? 0}</div>
              </div>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      {/* ===== Filters ===== */}
      <CCard className="mb-4 border-0 shadow-sm">
        <CCardHeader className="bg-white border-bottom-0 pb-0">
          <h6 className="mb-0 text-medium-emphasis">
            <FontAwesomeIcon icon={faFilter} className="me-2" />
            فلترة النتائج
          </h6>
        </CCardHeader>
        <CCardBody>
          <CRow className="g-3 align-items-end">
            <CCol md={3}>
              <CFormLabel className="small text-medium-emphasis">المورد</CFormLabel>
              <CFormSelect
                value={draftFilter.supplierID ?? ''}
                onChange={(e) =>
                  setDraftFilter((prev) => ({
                    ...prev,
                    supplierID: e.target.value ? Number(e.target.value) : null,
                  }))
                }
              >
                <option value="">كل الموردين</option>
              {suppliersData?.suppliers?.items?.map((s) => (
  <option key={s.supplierID} value={s.supplierID}>
    {s.supplierName}
  </option>
))}
              </CFormSelect>
            </CCol>

            <CCol md={2}>
              <CFormLabel className="small text-medium-emphasis">أقل سعر</CFormLabel>
              <CFormInput
                type="number"
                min={0}
                placeholder="0"
                value={draftFilter.minPrice ?? ''}
                onChange={(e) =>
                  setDraftFilter((prev) => ({
                    ...prev,
                    minPrice: e.target.value ? Number(e.target.value) : null,
                  }))
                }
              />
            </CCol>

            <CCol md={2}>
              <CFormLabel className="small text-medium-emphasis">أعلى سعر</CFormLabel>
              <CFormInput
                type="number"
                min={0}
                placeholder="بدون حد"
                value={draftFilter.maxPrice ?? ''}
                onChange={(e) =>
                  setDraftFilter((prev) => ({
                    ...prev,
                    maxPrice: e.target.value ? Number(e.target.value) : null,
                  }))
                }
              />
            </CCol>

            <CCol md={2}>
              <CFormLabel className="small text-medium-emphasis">
                حد التنبيه (كمية)
              </CFormLabel>
              <CFormInput
                type="number"
                min={0}
                value={draftFilter.lowStockThreshold ?? 10}
                onChange={(e) =>
                  setDraftFilter((prev) => ({
                    ...prev,
                    lowStockThreshold: e.target.value ? Number(e.target.value) : 10,
                  }))
                }
              />
            </CCol>

            <CCol md={3} className="d-flex gap-2">
              <CButton color="primary" onClick={handleApplyFilters} className="flex-fill">
                <FontAwesomeIcon icon={faFilter} className="me-2" />
                بحث
              </CButton>
              <CButton color="light" onClick={handleResetFilters}>
                <FontAwesomeIcon icon={faRotateLeft} />
              </CButton>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      {/* ===== Table ===== */}
      <CCard className="border-0 shadow-sm">
        <CCardBody>
          {loading && (
            <div className="text-center py-5">
              <CSpinner color="primary" />
            </div>
          )}

          {error && (
            <CAlert color="danger">
              حدث خطأ في تحميل البيانات: {error.message}
            </CAlert>
          )}

          {!loading && !error && report && (
            <>
              <div className="table-responsive">
                <CTable hover align="middle" className="mb-0 inventory-table">
                  <CTableHead>
                    <CTableRow>
                      <CTableHeaderCell>#</CTableHeaderCell>
                      <CTableHeaderCell>اسم الصنف</CTableHeaderCell>
                      <CTableHeaderCell>الوصف</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">الكمية</CTableHeaderCell>
                      <CTableHeaderCell className="text-end">سعر الوحدة</CTableHeaderCell>
                      <CTableHeaderCell className="text-end">القيمة الإجمالية</CTableHeaderCell>
                      <CTableHeaderCell>المورد</CTableHeaderCell>
                      <CTableHeaderCell className="text-center">الحالة</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {report.items.length === 0 && (
                      <CTableRow>
                        <CTableDataCell colSpan={8} className="text-center py-4 text-medium-emphasis">
                          لا توجد أصناف مطابقة لمعايير البحث
                        </CTableDataCell>
                      </CTableRow>
                    )}

                    {report.items.map((item, idx) => (
                      <CTableRow
                        key={item.itemID}
                        className={item.isLowStock ? 'table-low-stock' : ''}
                      >
                        <CTableDataCell className="text-medium-emphasis">
                          {(report.pageNumber - 1) * report.pageSize + idx + 1}
                        </CTableDataCell>
                        <CTableDataCell className="fw-semibold">
                          {item.itemName}
                        </CTableDataCell>
                        <CTableDataCell className="text-medium-emphasis">
                          {item.description || '-'}
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <span className={item.isLowStock ? 'text-danger fw-bold' : ''}>
                            {item.quantity}
                          </span>
                        </CTableDataCell>
                        <CTableDataCell className="text-end">
                          {item.unitPrice.toLocaleString('ar-EG', {
                            minimumFractionDigits: 2,
                          })}
                        </CTableDataCell>
                        <CTableDataCell className="text-end fw-semibold">
                          {item.totalValue.toLocaleString('ar-EG', {
                            minimumFractionDigits: 2,
                          })}
                        </CTableDataCell>
                        <CTableDataCell>
                          {item.supplierName || (
                            <span className="text-medium-emphasis">غير محدد</span>
                          )}
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          {item.isLowStock ? (
                            <CBadge color="danger" shape="rounded-pill" className="px-3 py-1">
                              <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" />
                              منخفض
                            </CBadge>
                          ) : (
                            <CBadge color="success-subtle" textColor="success" shape="rounded-pill" className="px-3 py-1">
                              متوفر
                            </CBadge>
                          )}
                        </CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>
              </div>

              {/* ===== Pagination ===== */}
              {report.totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <small className="text-medium-emphasis">
                    عرض {(report.pageNumber - 1) * report.pageSize + 1} -{' '}
                    {Math.min(report.pageNumber * report.pageSize, report.totalCount)} من{' '}
                    {report.totalCount}
                  </small>

                  <CPagination align="end">
                    <CPaginationItem
                      disabled={report.pageNumber <= 1}
                      onClick={() => handlePageChange(report.pageNumber - 1)}
                      style={{ cursor: 'pointer' }}
                    >
                      السابق
                    </CPaginationItem>

                    {Array.from({ length: report.totalPages }, (_, i) => i + 1)
                      .filter((p) => {
                        // عرض أول وآخر صفحتين + المحيطة بالصفحة الحالية فقط
                        return (
                          p === 1 ||
                          p === report.totalPages ||
                          Math.abs(p - report.pageNumber) <= 1
                        );
                      })
                      .map((p, i, arr) => (
                        <React.Fragment key={p}>
                          {i > 0 && arr[i - 1] !== p - 1 && (
                            <CPaginationItem disabled>...</CPaginationItem>
                          )}
                          <CPaginationItem
                            active={p === report.pageNumber}
                            onClick={() => handlePageChange(p)}
                            style={{ cursor: 'pointer' }}
                          >
                            {p}
                          </CPaginationItem>
                        </React.Fragment>
                      ))}

                    <CPaginationItem
                      disabled={report.pageNumber >= report.totalPages}
                      onClick={() => handlePageChange(report.pageNumber + 1)}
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
    </div>
  );
};

export default InventoryReportPage;