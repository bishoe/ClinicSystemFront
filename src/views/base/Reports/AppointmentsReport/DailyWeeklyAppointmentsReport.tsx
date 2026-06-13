import React, { useState, useMemo } from 'react';
import { useQuery, gql } from '@apollo/client';
import { GET_CLINICS } from '../../clinic/clinics';
import { GET_DOCTORS } from '../../Doctor/doctorOperations';

interface AppointmentReportData {
  appointmentID: number;
  appointmentDateTime: string;
  status: string;
  clinicID: number;
  clinicName: string;
  doctorID: number;
  doctorName: string;
  patientID: number;
  patientName: string;
  patientPhone: string;
  employeeName: string | null;
  appointmentTypeName: string | null;
}

export const GET_APPOINTMENTS_REPORT = gql`
  query GetAppointmentsReport($dateFrom: DateTime!, $dateTo: DateTime!, $status: String!, $clinicId: Int, $doctorId: Int) {
    appointmentsReport(dateFrom: $dateFrom, dateTo: $dateTo, status: $status, clinicId: $clinicId, doctorId: $doctorId) {
      appointmentID
      appointmentDateTime
      status
      clinicID
      clinicName
      doctorID
      doctorName
      patientID
      patientName
      patientPhone
      employeeName
      appointmentTypeName
    }
  }
`;

const DailyWeeklyAppointmentsReport: React.FC = () => {
  const today = new Date().toISOString().split('T')[0];
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);
  const [status, setStatus] = useState<string>("Scheduled");
  const [selectedClinic, setSelectedClinic] = useState<number>(0);
  const [selectedDoctor, setSelectedDoctor] = useState<number>(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const { data: clinicsData } = useQuery(GET_CLINICS);
  const { data: doctorsData } = useQuery(GET_DOCTORS, {
    variables: {
      filter: {
        page: 1,
        pageSize: 1000
      }
    }
  });

  const { data, loading, error, refetch } = useQuery<{ appointmentsReport: AppointmentReportData[] }>(
    GET_APPOINTMENTS_REPORT,
    {
      variables: {
        dateFrom: `${dateFrom}T00:00:00.000Z`,
        dateTo: `${dateTo}T23:59:59.999Z`,
        status: status,
        clinicId: selectedClinic > 0 ? selectedClinic : null,
        doctorId: selectedDoctor > 0 ? selectedDoctor : null
      },
      fetchPolicy: 'network-only'
    }
  );

  const appointments = data?.appointmentsReport || [];
  const clinics = clinicsData?.clinics || [];
  const doctors = doctorsData?.doctors?.items || [];

  const totalPages = Math.ceil(appointments.length / pageSize);
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return appointments.slice(start, start + pageSize);
  }, [appointments, currentPage, pageSize]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    refetch();
  };

  const getStatusBadge = (statusValue: string) => {
    switch (statusValue) {
      case 'Completed':
        return <span className="badge bg-success-light text-success px-3 py-2 rounded-pill">مكتمل</span>;
      case 'Cancelled':
        return <span className="badge bg-danger-light text-danger px-3 py-2 rounded-pill">ملغي</span>;
      default:
        return <span className="badge bg-warning-light text-warning px-3 py-2 rounded-pill">مجدول</span>;
    }
  };

  return (
    <div className="container-fluid fade-in pb-4" style={{ direction: 'rtl', textAlign: 'right' }}>
      
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="text-dark fw-bold mb-1">
            <i className="fas fa-calendar-check text-primary me-2"></i> تقرير المواعيد اليومية والأسبوعية
          </h4>
          <p className="text-muted small">متابعة وحصر المواعيد مجمعة بحسب العيادات والأطباء مع مراقبة حالة كل موعد.</p>
        </div>
      </div>

      <div className="card shadow-sm border-0 mb-4 bg-white rounded-3">
        <div className="card-body p-3">
          <form onSubmit={handleSearch} className="row align-items-end g-3">
            <div className="col-12 col-md-2">
              <label className="form-label fw-bold text-secondary small">من تاريخ</label>
              <input type="date" className="form-control bg-light border-0 py-2" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label fw-bold text-secondary small">إلى تاريخ</label>
              <input type="date" className="form-control bg-light border-0 py-2" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label fw-bold text-secondary small">العيادة</label>
              <select className="form-select bg-light border-0 py-2" value={selectedClinic} onChange={(e) => setSelectedClinic(+e.target.value)}>
                <option value={0}>جميع العيادات</option>
                {clinics.map((c: any) => (
                  <option key={c.clinicID} value={c.clinicID}>{c.clinicName}</option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label fw-bold text-secondary small">الطبيب</label>
              <select className="form-select bg-light border-0 py-2" value={selectedDoctor} onChange={(e) => setSelectedDoctor(+e.target.value)}>
                <option value={0}>جميع الأطباء</option>
                {doctors.map((d: any) => (
                  <option key={d.doctorID} value={d.doctorID}>{d.fullName}</option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label fw-bold text-secondary small">حالة الموعد</label>
              <select className="form-select bg-light border-0 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Scheduled">مجدول</option>
                <option value="Completed">مكتمل</option>
                <option value="Cancelled">ملغي</option>
              </select>
            </div>
            <div className="col-12 col-md-2">
              <button type="submit" className="btn btn-primary w-100 py-2 fw-bold shadow-sm">
                <i className="fas fa-filter me-1"></i> عرض المواعيد
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-12 col-sm-6 col-md-3">
          <div className="card border-0 bg-white shadow-sm p-3 rounded-3 border-start border-primary border-4">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <span className="text-muted small fw-bold d-block mb-1">إجمالي المواعيد في الفترة</span>
                <h3 className="text-primary fw-bold mb-0">{appointments.length} موعد</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0 bg-white rounded-3">
        <div className="card-body p-4">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : error ? (
            <div className="alert alert-danger p-3 text-center">
              خطأ أثناء تحميل البيانات: {error.message}
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-5 text-muted">
              لا توجد مواعيد مسجلة تطابق خيارات الفلترة المحددة.
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light text-secondary border-0">
                    <tr>
                      <th className="py-3 px-4 border-0 rounded-start">التاريخ والوقت</th>
                      <th className="py-3 border-0">المريض</th>
                      <th className="py-3 border-0">الطبيب</th>
                      <th className="py-3 border-0">العيادة</th>
                      <th className="py-3 border-0">نوع الموعد</th>
                      <th className="py-3 text-center border-0">الحالة</th>
                      <th className="py-3 border-0 rounded-end">بواسطة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedItems.map((item) => (
                      <tr key={item.appointmentID} className="border-bottom border-light">
                        <td className="py-3 px-4 fw-medium text-dark">
                          {new Date(item.appointmentDateTime).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td className="fw-bold text-primary">
                          {item.patientName}
                          <span className="d-block text-muted small fw-normal">{item.patientPhone}</span>
                        </td>
                        <td className="text-dark fw-medium">{item.doctorName}</td>
                        <td className="text-secondary">{item.clinicName}</td>
                        <td className="text-secondary">{item.appointmentTypeName || 'عام'}</td>
                        <td className="text-center">{getStatusBadge(item.status)}</td>
                        <td className="text-muted small">{item.employeeName || 'النظام'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top border-light">
                  <div className="text-muted small">
                    عرض الصفحة <strong>{currentPage}</strong> من أصل <strong>{totalPages}</strong> (إجمالي السجلات: {appointments.length})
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

export default DailyWeeklyAppointmentsReport;