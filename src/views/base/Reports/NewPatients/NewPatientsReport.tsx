import React, { useState, useMemo } from 'react';
import { gql, useQuery } from '@apollo/client';
 import { GET_ALL_BRANCHES } from '../../branch/branchQueries'; // كويري الفروع اللي عندك في السيستم

interface NewPatientsData {
  branchID: number;
  branchName: string;
  newPatientsCount: number;
}

interface Branch {
  branchID: number;
  branchName: string;
}
 
export const GET_NEW_PATIENTS_REPORT = gql`
  query GetNewPatientsReport($dateFrom: DateTime!, $dateTo: DateTime!, $branchId: Int) {
    newPatientsReport(dateFrom: $dateFrom, dateTo: $dateTo, branchId: $branchId) {
      branchID
      branchName
      newPatientsCount
    }
  }
`;
const NewPatientsReport: React.FC = () => {
  // فلاتر البحث الافتراضية (الشهر الحالي)
  const today = new Date().toISOString().split('T')[0];
  const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  const [dateFrom, setDateFrom] = useState(firstDayOfMonth);
  const [dateTo, setDateTo] = useState(today);
  const [selectedBranch, setSelectedBranch] = useState<number>(0);

  // الـ Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);

  // جلب الفروع لتغذية الـ Dropdown
  const { data: branchesData } = useQuery<{ allBranchesList: Branch[] }>(GET_ALL_BRANCHES);

  // جلب بيانات التقرير من GraphQL بـ LINQ
  const { data, loading, error, refetch } = useQuery<{ newPatientsReport: NewPatientsData[] }>(
    GET_NEW_PATIENTS_REPORT,
    {
      variables: {
        dateFrom: `${dateFrom}T00:00:00.000Z`,
        dateTo: `${dateTo}T23:59:59.999Z`,
        branchId: selectedBranch > 0 ? selectedBranch : null
      },
      fetchPolicy: 'network-only'
    }
  );

  const reportItems = data?.newPatientsReport || [];

  // حساب إجمالي المرضى الجدد في كل الفروع المعروضة
  const totalNewPatients = useMemo(() => {
    return reportItems.reduce((sum, item) => sum + item.newPatientsCount, 0);
  }, [reportItems]);

  // منطق الـ Pagination
  const totalPages = Math.ceil(reportItems.length / pageSize);
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return reportItems.slice(start, start + pageSize);
  }, [reportItems, currentPage, pageSize]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    refetch();
  };

  return (
    <div className="container-fluid fade-in pb-4" style={{ direction: 'rtl', textAlign: 'right' }}>
      
      {/* هيدر التقرير عالي الاحترافية */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="text-dark fw-bold mb-1">
            <i className="fas fa-users text-primary me-2"></i> تقرير المرضى الجدد (توزيع الفروع)
          </h4>
          <p className="text-muted small">متابعة حجم الإقبال ومعدلات تسجيل الحالات الجديدة مجمعة لكل فرع.</p>
        </div>
      </div>

      {/* لوحة الفلاتر والبحث - تصميم فاتح متناسق مع CoreUI */}
      <div className="card shadow-sm border-0 mb-4 bg-white rounded-3">
        <div className="card-body p-3">
          <form onSubmit={handleSearch} className="row align-items-end g-3">
            <div className="col-12 col-md-3">
              <label className="form-label fw-bold text-secondary small"><i className="fas fa-calendar-alt me-1"></i> من تاريخ</label>
              <input type="date" className="form-control bg-light border-0 py-2" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label fw-bold text-secondary small"><i className="fas fa-calendar-alt me-1"></i> إلى تاريخ</label>
              <input type="date" className="form-control bg-light border-0 py-2" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label fw-bold text-secondary small"><i className="fas fa-code-branch me-1"></i> تصفية بالفرع</label>
              <select className="form-select bg-light border-0 py-2" value={selectedBranch} onChange={(e) => setSelectedBranch(+e.target.value)}>
                <option value={0}>جميع الفروع</option>
                {branchesData?.allBranchesList?.map(b => (
                  <option key={b.branchID} value={b.branchID}>{b.branchName}</option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-3">
              <button type="submit" className="btn btn-primary w-100 py-2 fw-bold shadow-sm">
                <i className="fas fa-filter me-1"></i> عرض التقرير
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* كارت ملخص الإحصائيات (KPI Card) */}
      <div className="row mb-4">
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card border-0 bg-white shadow-sm p-3 rounded-3 border-start border-primary border-4">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted small fw-bold d-block mb-1">إجمالي الحالات الجديدة المسجلة</span>
                <h3 className="text-primary fw-bold mb-0">{totalNewPatients.toLocaleString()} مريض</h3>
              </div>
              <div className="bg-light p-3 rounded-circle text-primary">
                <i className="fas fa-user-plus fa-lg"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* جدول البيانات اللطيف */}
      <div className="card shadow-sm border-0 bg-white rounded-3">
        <div className="card-body p-4">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="text-muted mt-2 small">جاري جلب وتحليل بيانات الحالات الجديدة...</p>
            </div>
          ) : error ? (
            <div className="alert alert-danger p-3 text-center">
              <i className="fas fa-exclamation-triangle me-2"></i> خطأ أثناء تحميل البيانات: {error.message}
            </div>
          ) : reportItems.length === 0 ? (
            <div className="text-center py-5 bg-light rounded-3 text-muted">
              <i className="fas fa-user-slash fa-3x mb-3 text-secondary"></i>
              <p className="mb-0">لا يوجد مرضى جدد مسجلين في هذه الفترة الزمنية المختارة.</p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light text-secondary border-0">
                    <tr>
                      <th className="py-3 px-4 border-0 rounded-start" style={{ width: '100px' }}>كود الفرع</th>
                      <th className="py-3 border-0">اسم الفرع التابع له الحالات</th>
                      <th className="py-3 text-end border-0 rounded-end px-4">عدد المرضى الجدد</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedItems.map((item) => (
                      <tr key={item.branchID} className="border-bottom border-light">
                        <td className="py-3 px-4 text-secondary">#{item.branchID}</td>
                        <td className="fw-bold text-dark">
                          <i className="fas fa-map-marker-alt text-muted small me-2"></i>{item.branchName}
                        </td>
                        <td className="text-end px-4">
                          <span className="badge bg-primary-light text-primary px-3 py-2 rounded-pill fw-bold" style={{ fontSize: '0.95rem' }}>
                            {item.newPatientsCount} مريض جديد
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* عناصر التحكم بالـ Pagination */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top border-light">
                  <div className="text-muted small">
                    عرض الصفحة <strong>{currentPage}</strong> من أصل <strong>{totalPages}</strong> (إجمالي الفروع المتاحة: {reportItems.length})
                  </div>
                  <nav aria-label="Page navigation" style={{ direction: 'ltr' }}>
                    <ul className="pagination pagination-sm mb-0 justify-content-end">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-link border-0 px-3 py-2 ms-1 rounded" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}>
                          <i className="fas fa-chevron-left"></i>
                        </button>
                      </li>
                      {[...Array(totalPages)].map((_, i) => (
                        <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                          <button className="page-link border-0 px-3 py-2 mx-1 rounded" onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-link border-0 px-3 py-2 me-1 rounded" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}>
                          <i className="fas fa-chevron-right"></i>
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewPatientsReport;
NewPatientsReport dddddddd