import React from 'react';
import {
  CCard, CCardBody, CRow, CCol,
  CSpinner, CAlert, CBadge, CTable,
  CTableHead, CTableBody, CTableRow,
  CTableHeaderCell, CTableDataCell,
} from '@coreui/react';
import { useInventorySummary } from './useInventory';
 
// ════════════════════════════════════════════════════════════════
//  KPI Card
// ════════════════════════════════════════════════════════════════
interface KpiCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  subtitle?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, icon, color, subtitle }) => (
  <CCard className={`inv-kpi-card inv-kpi-card--${color} border-0 shadow-sm h-100`}>
    <CCardBody className="d-flex align-items-center gap-3">
      <div className={`inv-kpi-icon inv-kpi-icon--${color}`}>
        <i className={`fas ${icon} fa-lg`} />
      </div>
      <div className="flex-grow-1">
        <div className="inv-kpi-value">{value}</div>
        <div className="inv-kpi-title">{title}</div>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
    </CCardBody>
  </CCard>
);

// ════════════════════════════════════════════════════════════════
//  InventoryDashboard
// ════════════════════════════════════════════════════════════════
const InventoryDashboard: React.FC = () => {
  const { summary, loading, error, refetch } = useInventorySummary();

  if (loading) {
    return (
      <div className="text-center py-5">
        <CSpinner color="primary" />
        <p className="text-muted mt-3">جاري تحميل لوحة التحكم...</p>
      </div>
    );
  }

  if (error) {
    return (
      <CAlert color="danger">
        <i className="fas fa-triangle-exclamation me-2" />
        فشل تحميل البيانات: {error.message}
      </CAlert>
    );
  }

  if (!summary) return null;

  return (
    <div className="inv-dashboard">
      {/* ── Page Header ─────────────────────────────────── */}
      <div className="inv-page-header mb-4">
        <h2 className="inv-title mb-1">
          <i className="fas fa-chart-pie me-2 text-primary" />
          لوحة تحكم المخزون
        </h2>
        <p className="text-muted small mb-0">
          آخر تحديث قبل 3 دقائق — يتجدد تلقائياً
        </p>
      </div>

      {/* ── KPI Cards ────────────────────────────────────── */}
      <CRow className="g-4 mb-4">
        <CCol xs={12} sm={6} xl={3}>
          <KpiCard
            title="إجمالي الأصناف"
            value={summary.totalItems.toLocaleString('ar-EG')}
            icon="fa-boxes-stacked"
            color="primary"
          />
        </CCol>
        <CCol xs={12} sm={6} xl={3}>
          <KpiCard
            title="الأصناف النشطة"
            value={summary.activeItems.toLocaleString('ar-EG')}
            icon="fa-check-circle"
            color="success"
          />
        </CCol>
        <CCol xs={12} sm={6} xl={3}>
          <KpiCard
            title="مخزون منخفض"
            value={summary.lowStockItems.toLocaleString('ar-EG')}
            icon="fa-triangle-exclamation"
            color="danger"
            subtitle={summary.lowStockItems > 0 ? 'يحتاج تدخل' : 'لا توجد مشكلة'}
          />
        </CCol>
        <CCol xs={12} sm={6} xl={3}>
          <KpiCard
            title="قيمة المخزون"
            value={summary.totalInventoryValue.toLocaleString('ar-EG', {
              style: 'currency', currency: 'EGP', maximumFractionDigits: 0,
            })}
            icon="fa-coins"
            color="warning"
          />
        </CCol>
      </CRow>

      {/* ── Second Row ───────────────────────────────────── */}
      <CRow className="g-4 mb-4">
        <CCol xs={12} sm={6} xl={3}>
          <KpiCard
            title="الموردون النشطون"
            value={summary.totalSuppliers.toLocaleString('ar-EG')}
            icon="fa-truck"
            color="info"
          />
        </CCol>
        <CCol xs={12} sm={6} xl={3}>
          <KpiCard
            title="متوسط قيمة الصنف"
            value={summary.totalItems > 0
              ? (summary.totalInventoryValue / summary.totalItems).toLocaleString('ar-EG', {
                  style: 'currency', currency: 'EGP', maximumFractionDigits: 0,
                })
              : '—'}
            icon="fa-calculator"
            color="secondary"
          />
        </CCol>
      </CRow>

      {/* ── Low Stock Alert List ─────────────────────────── */}
      {summary.lowStockList.length > 0 && (
        <CCard className="inv-table-card border-0 shadow-sm">
          <CCardBody>
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="inv-kpi-icon inv-kpi-icon--danger" style={{ width: 36, height: 36 }}>
                <i className="fas fa-triangle-exclamation" />
              </div>
              <div>
                <h5 className="mb-0 fw-semibold">تنبيهات المخزون المنخفض</h5>
                <small className="text-muted">
                  {summary.lowStockList.length} أصناف تحتاج إعادة تعبئة
                </small>
              </div>
            </div>

            <CTable hover responsive className="inv-table mb-0">
              <CTableHead>
                <CTableRow className="inv-table-head-row">
                  <CTableHeaderCell>اسم الصنف</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">الكمية المتبقية</CTableHeaderCell>
                  <CTableHeaderCell>المورد</CTableHeaderCell>
                  <CTableHeaderCell>هاتف المورد</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">حالة</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {summary.lowStockList.map(item => (
                  <CTableRow key={item.itemID} className="inv-row inv-row--low-stock">
                    <CTableDataCell className="fw-semibold">
                      <i className="fas fa-cube me-2 text-muted" />
                      {item.itemName}
                    </CTableDataCell>
                    <CTableDataCell className="text-center">
                      <CBadge
                        color={item.quantity === 0 ? 'dark' : 'danger'}
                        shape="rounded-pill"
                        className="px-3"
                      >
                        {item.quantity === 0 ? 'نفد' : `${item.quantity} وحدة`}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell>
                      {item.supplierName ? (
                        <span>
                          <i className="fas fa-truck me-1 text-muted" />
                          {item.supplierName}
                        </span>
                      ) : <span className="text-muted">—</span>}
                    </CTableDataCell>
                    <CTableDataCell>
                      {item.supplierPhone ? (
                        <a href={`tel:${item.supplierPhone}`} className="inv-contact-link">
                          <i className="fas fa-phone me-1" />
                          {item.supplierPhone}
                        </a>
                      ) : <span className="text-muted">—</span>}
                    </CTableDataCell>
                    <CTableDataCell className="text-center">
                      <CBadge color="danger" shape="rounded-pill">
                        <i className="fas fa-triangle-exclamation me-1" />
                        يحتاج تعبئة
                      </CBadge>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </CCardBody>
        </CCard>
      )}

      {summary.lowStockList.length === 0 && (
        <CAlert color="success" className="d-flex align-items-center gap-2">
          <i className="fas fa-check-circle fa-lg" />
          <div>
            <strong>مستوى المخزون جيد!</strong> لا توجد أصناف منخفضة المخزون حالياً.
          </div>
        </CAlert>
      )}
    </div>
  );
};

export default InventoryDashboard;
