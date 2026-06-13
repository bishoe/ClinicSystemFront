import React, { useState, useMemo } from 'react';
import { gql, useQuery } from '@apollo/client';
import { GET_ALL_BRANCHES } from '../../branch/branchQueries';

interface InactivePatient {
  patientID: number;
  patientName: string;
  phoneNumber: string;
  gender: string;
  lastAppointmentDate: string | null;
}

interface Branch {
  branchID: number;
  branchName: string;
}

export const GET_INACTIVE_PATIENTS_REPORT = gql`
  query GetInactivePatientsReport($monthsCount: Int!, $branchId: Int) {
    inactivePatientsReport(monthsCount: $monthsCount, branchId: $branchId) {
      patientID
      patientName
      phoneNumber
      gender
      lastAppointmentDate
    }
  }
`;

const InactivePatientsReport: React.FC = () => {
  const [monthsCount, setMonthsCount] = useState<number>(3);
  const [selectedBranch, setSelectedBranch] = useState<number>(0);
  
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize] = useState<number>(10);

  const { data: branchesData } = useQuery<{ allBranchesList: Branch[] }>(GET_ALL_BRANCHES);

  const { data, loading, error, refetch } = useQuery<{ inactivePatientsReport: InactivePatient[] }>(
    GET_INACTIVE_PATIENTS_REPORT,
    {
      variables: { 
        monthsCount: monthsCount,
        branchId: selectedBranch > 0 ? selectedBranch : null
      },
      fetchPolicy: 'network-only'
    }
  );

  const inactivePatients = data?.inactivePatientsReport || [];

  const totalPages = Math.ceil(inactivePatients.length / pageSize);
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return inactivePatients.slice(start, start + pageSize);
  }, [inactivePatients, currentPage, pageSize]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    refetch();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return <span className="text-danger fw-bold small">لم يقم بأي موعد سابقاً</span>;
    return new Date(dateString).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="container-fluid fade-in pb-4" style={{ direction: 'rtl', textAlign: 'right' }}>
      
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="text-dark fw-bold mb-1">
            <i className="fas fa-user-clock text-danger me-2"></i> تقرير المرضى غير النشطين (المنقطعين)
          </h4>
          <p className="text-muted small">حصر ومتابعة الحالات المسجلة التي لم تقم بجدولة أي مواعيد كشف أو استشارة لفترة زمنية طويلة.</p>
        </div>
      </div>

      <div className="card shadow-sm border-0 mb-4 bg-white rounded-3">
        <div className="card-body p-3">
          <form onSubmit={handleSearch} className="row align-items-end g-3">
            <div className="col-12 col-md-4">
              <label className="form-label fw-bold text-secondary small">
                <i className="fas fa-hourglass-half me-1"></i> غائبين منذ فترة:
              </label>
              <select 
                className="form-select bg-light border-0 py-2 fw-bold text-dark"
                value={monthsCount}
                onChange={(e) => setMonthsCount(+e.target.value)}
              >
                <option value={1}>أكثر من شهر واحد</option>
                <option value={3}>أكثر من 3 أشهر (ربع سنة)</option>
                <option value={6}>أكثر من 6 أشهر (نصف سنة)</option>
                <option value={12}>أكثر من سنة كاملة</option>
                <option value={24}>أكثر من سنتين</option>
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label fw-bold text-secondary small">
                <i className="fas fa-code-branch me-1"></i> تصفية بفرع العيادة:
              </label>
              <select 
                className="form-select bg-light border-0 py-2 fw-bold text-dark" 
                value={selectedBranch} 
                onChange={(e) => setSelectedBranch(+e.target.value)}
              >
                <option value={0}>جميع الفروع</option>
                {branchesData?.allBranchesList?.map(b => (
                  <option key={b.branchID} value={b.branchID}>{b.branchName}</option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-4">
              <button type="submit" className="btn btn-danger w-100 py-2 fw-bold shadow-sm">
                <i className="fas fa-search me-1"></i> تحديث وحصر الحالات
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card border-0 bg-white shadow-sm p-3 rounded-3 border-start border-danger border-4">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted small fw-bold d-block mb-1">عدد المرضى غير النشطين حالياً</span>
                <h3 className="text-danger fw-bold mb-0">{inactivePatients.length.toLocaleString()} حالة</h3>
              </div>
              <div className="bg-light p-3 rounded-circle text-danger">
                <i className="fas fa-users-slash fa-lg"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 bg-white rounded-3">
        <div className="card-body p-4">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status"></div>
              <p className="text-muted mt-2 small">جاري فحص المواعيد وحصر الحالات المنقطعة...</p>
            </div>
          ) : error ? (
            <div className="alert alert-danger p-3 text-center">
              <i className="fas fa-exclamation-triangle me-2"></i> خطأ أثناء معالجة التقرير: {error.message}
            </div>
          ) : inactivePatients.length === 0 ? (
            <div className="text-center py-5 bg-light rounded-3 text-muted">
              <i className="fas fa-check-circle fa-3x mb-3 text-success"></i>
              <p className="mb-0 fw-bold text-success">ممتاز! جميع المرضى مسجل لهم مواعيد وضمن النطاق الزمني المحدد.</p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light text-secondary border-0">
                    <tr>
                      <th className="py-3 px-4 border-0 rounded-start" style={{ width: '90px' }}>كود المريض</th>
                      <th className="py-3 border-0">اسم المريض الكامل</th>
                      <th className="py-3 border-0">رقم الهاتف</th>
                      <th className="py-3 text-center border-0">النوع</th>
                      <th className="py-3 text-end border-0 rounded-end px-4">تاريخ آخر موعد تم بالعيادة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedItems.map((patient) => (
                      <tr key={patient.patientID} className="border-bottom border-light">
                        <td className="py-3 px-4 text-secondary">#{patient.patientID}</td>
                        <td className="fw-bold text-dark">{patient.patientName}</td>
                        <td className="text-muted">
                          <i className="fas fa-phone-alt me-2 text-secondary small"></i>
                          {patient.phoneNumber || 'غير مسجل'}
                        </td>
                        <td className="text-center">
                          <span className={`badge px-3 py-2 rounded-pill fw-normal ${patient.gender === 'Male' ? 'bg-light text-primary' : 'bg-light text-danger'}`}>
                            {patient.gender === 'Male' ? 'ذكر' : 'أنثى'}
                          </span>
                        </td>
                        <td className="text-end px-4 text-dark fw-medium">
                          {formatDate(patient.lastAppointmentDate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top border-light">
                  <div className="text-muted small">
                    عرض الصفحة <strong>{currentPage}</strong> من أصل <strong>{totalPages}</strong> (إجمالي الحالات المنقطعة المعروضة: {inactivePatients.length})
                  </div>
                  <nav aria-label="Page navigation" style={{ direction: 'ltr' }}>
                    <ul className="pagination pagination-sm mb-0 justify-content-end">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button type="button" className="page-link border-0 px-3 py-2 ms-1 rounded" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}>
                          <i className="fas fa-chevron-left"></i>
                        </button>
                      </li>
                      {[...Array(totalPages)].map((_, i) => (
                        <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                          <button type="button" className="page-link border-0 px-3 py-2 mx-1 rounded" onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button type="button" className="page-link border-0 px-3 py-2 me-1 rounded" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}>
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

export default InactivePatientsReport;