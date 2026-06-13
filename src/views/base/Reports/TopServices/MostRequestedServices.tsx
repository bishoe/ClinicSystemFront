import React, { useState, useMemo } from 'react';
import { gql, useQuery } from '@apollo/client';
 
interface TopService {
  serviceID: number;
  serviceName: string;
  category: string;
  requestCount: number;
  totalQuantity: number;
  totalRevenue: number;
}
export const GET_MOST_REQUESTED_SERVICES = gql`
  query GetMostRequestedServices($dateFrom: DateTime!, $dateTo: DateTime!) {
    mostRequestedServices(dateFrom: $dateFrom, dateTo: $dateTo) {
      serviceID
      serviceName
      category
      requestCount
      totalQuantity
      totalRevenue
    }
  }
`;
const MostRequestedServices: React.FC = () => {
  // تحديد النطاق الزمني الافتراضي (بداية الشهر الحالي حتى اليوم)
  const today = new Date().toISOString().split('T')[0];
  const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  const [dateFrom, setDateFrom] = useState(firstDayOfMonth);
  const [dateTo, setDateTo] = useState(today);
  
  // الـ Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5); // عدد العناصر بالصفحة الواحدة

  // جلب البيانات من GraphQL
  const { data, loading, error, refetch } = useQuery<{ mostRequestedServices: TopService[] }>(
    GET_MOST_REQUESTED_SERVICES,
    {
      variables: { 
        dateFrom: `${dateFrom}T00:00:00.000Z`, 
        dateTo: `${dateTo}T23:59:59.999Z` 
      },
      fetchPolicy: 'network-only'
    }
  );

  const services = data?.mostRequestedServices || [];

  // حسابات إحصائية علوية سريعة (KPIs Cards)
  const totalIncomes = useMemo(() => services.reduce((sum, s) => sum + s.totalRevenue, 0), [services]);
  const totalRequests = useMemo(() => services.reduce((sum, s) => sum + s.requestCount, 0), [services]);

  // منطق الـ Pagination الداخلي للفرونت اند
  const totalPages = Math.ceil(services.length / pageSize);
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return services.slice(start, start + pageSize);
  }, [services, currentPage, pageSize]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    refetch();
  };

  return (
    <div className="container-fluid pc-report-container fade-in pb-4" style={{ direction: 'rtl', textAlign: 'right' }}>
      
      {/* عنوان التقرير واللوحة العلوية */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="text-dark fw-bold mb-1">
            <i className="fas fa-chart-line text-primary me-2"></i> تقرير الخدمات الأكثر طلبًا
          </h4>
          <p className="text-muted small">تحليل أداء الخدمات، العيادات، ونسب الإقبال الإيرادية داخل النظام.</p>
        </div>
      </div>

      {/* لوحة فلاتر البحث والتحكم بتصميم عصري فاتح */}
      <div className="card shadow-sm border-0 mb-4 bg-white rounded-3">
        <div className="card-body p-3">
          <form onSubmit={handleSearch} className="row align-items-end g-3">
            <div className="col-12 col-md-4">
              <label className="form-label fw-bold text-secondary small"><i className="fas fa-calendar-alt me-1"></i> من تاريخ</label>
              <input 
                type="date" 
                className="form-control bg-light border-0 py-2" 
                value={dateFrom} 
                onChange={(e) => setDateFrom(e.target.value)} 
              />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label fw-bold text-secondary small"><i className="fas fa-calendar-alt me-1"></i> إلى تاريخ</label>
              <input 
                type="date" 
                className="form-control bg-light border-0 py-2" 
                value={dateTo} 
                onChange={(e) => setDateTo(e.target.value)} 
              />
            </div>
            <div className="col-12 col-md-4">
              <button type="submit" className="btn btn-primary w-100 py-2 fw-bold shadow-sm">
                <i className="fas fa-sync-alt me-1"></i> تحديث البيانات
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* بطاقات الإحصائيات السريعة (Cards) بتصميم ناعم وفاتح */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card border-0 bg-white shadow-sm p-3 rounded-3 border-start border-primary border-4">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted small fw-bold d-block mb-1">إجمالي إيرادات الخدمات</span>
                <h3 className="text-primary fw-bold mb-0">{totalIncomes.toLocaleString()} ج.م</h3>
              </div>
              <div className="bg-light p-3 rounded-circle text-primary">
                <i className="fas fa-wallet fa-lg"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card border-0 bg-white shadow-sm p-3 rounded-3 border-start border-success border-4">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted small fw-bold d-block mb-1">إجمالي طلبات الفحص والخدمات</span>
                <h3 className="text-success fw-bold mb-0">{totalRequests.toLocaleString()} مرة</h3>
              </div>
              <div className="bg-light p-3 rounded-circle text-success">
                <i className="fas fa-file-invoice-dollar fa-lg"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card border-0 bg-white shadow-sm p-3 rounded-3 border-start border-info border-4">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted small fw-bold d-block mb-1">تنوع الخدمات المقدمة</span>
                <h3 className="text-info fw-bold mb-0">{services.length} خدمة</h3>
              </div>
              <div className="bg-light p-3 rounded-circle text-info">
                <i className="fas fa-stethoscope fa-lg"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* الجدول الرئيسي لعرض الخدمات والأداء المالي */}
      <div className="card shadow-sm border-0 bg-white rounded-3">
        <div className="card-header bg-transparent border-0 pt-4 pb-0 px-4">
          <h5 className="text-dark fw-bold mb-0">جدول ترتيب الخدمات الأكثر طلباً</h5>
        </div>
        <div className="card-body p-4">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="text-muted mt-2 small">جاري تحميل تقرير الخدمات العصرية...</p>
            </div>
          ) : error ? (
            <div className="alert alert-danger p-3 mb-0 text-center">
              <i className="fas fa-exclamation-triangle me-2"></i> حدث خطأ أثناء تحميل البيانات: {error.message}
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-5 bg-light rounded-3 text-muted">
              <i className="fas fa-folder-open fa-3x mb-3 text-secondary"></i>
              <p className="mb-0">لا توجد عمليات فواتير أو خدمات مسجلة في هذا النطاق الزمني.</p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle custom-report-table mb-0">
                  <thead className="table-light text-secondary border-0">
                    <tr>
                      <th className="py-3 text-center border-0 rounded-start" style={{ width: '80px' }}>الترتيب</th>
                      <th className="py-3 border-0">اسم الخدمة</th>
                      <th className="py-3 border-0">التصنيف / العيادة</th>
                      <th className="py-3 text-center border-0">عدد مرات الطلب</th>
                      <th className="py-3 text-center border-0">الكمية الإجمالية</th>
                      <th className="py-3 text-end border-0 rounded-end">إجمالي الإيرادات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedItems.map((service, index) => {
                      const rank = (currentPage - 1) * pageSize + index + 1;
                      return (
                        <tr key={service.serviceID} className="border-bottom border-light">
                          <td className="text-center py-3">
                            <span className={`badge p-2 rounded-circle d-inline-flex justify-content-center align-items-center ${
                              rank === 1 ? 'bg-warning text-dark' : rank === 2 ? 'bg-secondary text-white' : rank === 3 ? 'bg-danger text-white' : 'bg-light text-dark'
                            }`} style={{ width: '30px', height: '30px', fontWeight: 'bold' }}>
                              {rank}
                            </span>
                          </td>
                          <td className="fw-bold text-dark">{service.serviceName}</td>
                          <td>
                            <span className="badge bg-light text-primary px-3 py-2 rounded-pill fw-normal">
                              {service.category || 'عام'}
                            </span>
                          </td>
                          <td className="text-center text-dark fw-bold">
                            {service.requestCount} <span className="text-muted fw-normal small">مرات</span>
                          </td>
                          <td className="text-center text-muted">{service.totalQuantity}</td>
                          <td className="text-end text-success fw-bold">
                            {service.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ج.م
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* عناصر التحكم بالصفحات (Pagination Control) المتوافق مع CoreUI */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top border-light">
                  <div className="text-muted small">
                    عرض الصفحات <strong>{currentPage}</strong> من أصل <strong>{totalPages}</strong> (إجمالي {services.length} خدمة)
                  </div>
                  <nav aria-label="Page navigation" style={{ direction: 'ltr' }}>
                    <ul className="pagination pagination-sm mb-0 justify-content-end">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-item page-link border-0 shadow-none px-3 py-2 ms-1 rounded" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}>
                          <i className="fas fa-chevron-left"></i>
                        </button>
                      </li>
                      {[...Array(totalPages)].map((_, i) => (
                        <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                          <button className="page-item page-link border-0 shadow-none px-3 py-2 mx-1 rounded" onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-item page-link border-0 shadow-none px-3 py-2 me-1 rounded" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}>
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

export default MostRequestedServices;