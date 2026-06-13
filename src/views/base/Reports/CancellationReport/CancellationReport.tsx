import React, { useState, useEffect, useRef } from "react";
import { useQuery, gql } from "@apollo/client";
import {
  CCard, CCardBody, CCardHeader, CCol, CRow,
  CTable, CTableHead, CTableRow, CTableHeaderCell, CTableBody, CTableDataCell,
  CFormInput, CButton, CFormLabel, CSpinner
} from "@coreui/react";
import { GET_DOCTORS } from "../../Doctor/doctorOperations";
 
export interface CancellationReportData {
  doctorID: number;
  doctorName: string;
  cancellationReason: string | null;
  cancelledAppointmentsCount: number;
  cancellationRate: number;
}

interface DropdownOption {
  value: number;
  label: string;
  sub?: string;
}

const GET_CANCELLATION_REPORT = gql`
  query GetCancellationReport($startDate: DateTime, $endDate: DateTime, $doctorId: Int) {
    appointmentCancellationReport(startDate: $startDate, endDate: $endDate, doctorId: $doctorId) {
      doctorID
      doctorName
      cancellationReason
      cancelledAppointmentsCount
      cancellationRate
    }
  }
`;

const CancellationReport: React.FC = () => {
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [doctorId, setDoctorId] = useState<number | "">("");
  const [doctorSearch, setDoctorSearch] = useState<string>("");
  const [doctorLabel, setDoctorLabel] = useState<string>("");
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: doctorData, loading: doctorsLoading } = useQuery(GET_DOCTORS, {
    variables: {
      filter: {
        page: 1,
        pageSize: 20,
        searchTerm: doctorSearch || null,
        isActive: true,
      },
    },
    skip: !doctorSearch && doctorId !== "",
  });

  const { data, loading, error, refetch } = useQuery<{ appointmentCancellationReport: CancellationReportData[] }>(
    GET_CANCELLATION_REPORT,
    {
      variables: {
        startDate: startDate ? new Date(startDate).toISOString() : null,
        endDate: endDate ? new Date(endDate).toISOString() : null,
        doctorId: doctorId ? parseInt(doctorId.toString()) : null,
      },
    }
  );

  const doctorOptions: DropdownOption[] = (doctorData?.doctors?.items ?? []).map((d: any) => ({
    value: d.doctorID,
    label: d.fullName,
    sub: d.specialization,
  }));

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    refetch();
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader><strong>فلترة تقرير معدلات الإلغاء</strong></CCardHeader>
          <CCardBody>
            <form onSubmit={handleFilter} className="row g-3 align-items-end">
              <CCol md={3}>
                <CFormLabel>من تاريخ</CFormLabel>
                <CFormInput type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </CCol>
              <CCol md={3}>
                <CFormLabel>إلى تاريخ</CFormLabel>
                <CFormInput type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </CCol>
              
              <CCol md={3} ref={dropdownRef} className="position-relative">
                <CFormLabel>الطبيب</CFormLabel>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="fas fa-user-md text-primary"></i>
                  </span>
                  {doctorId !== "" ? (
                    <div
                      className="form-control d-flex align-items-center justify-content-between"
                      style={{ cursor: "pointer", background: "#f0f4ff" }}
                      onClick={() => {
                        setDoctorId("");
                        setDoctorLabel("");
                        setDoctorSearch("");
                        setDropdownOpen(false);
                      }}
                    >
                      <span className="fw-medium text-primary">{doctorLabel}</span>
                      <i className="fas fa-times-circle text-muted ms-2"></i>
                    </div>
                  ) : (
                    <input
                      type="text"
                      className="form-control"
                      placeholder="ابحث باسم الطبيب..."
                      value={doctorSearch}
                      onChange={(e) => {
                        setDoctorSearch(e.target.value);
                        setDropdownOpen(true);
                      }}
                      onFocus={() => setDropdownOpen(true)}
                      autoComplete="off"
                    />
                  )}
                </div>

                {dropdownOpen && doctorId === "" && (
                  <div
                    className="dropdown-menu show w-100 shadow-sm border-0 mt-1 p-0"
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      zIndex: 1055,
                      maxHeight: 220,
                      overflowY: "auto",
                      borderRadius: 10,
                    }}
                  >
                    {doctorsLoading ? (
                      <div className="text-center py-3 text-muted small">
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        جارٍ البحث...
                      </div>
                    ) : doctorOptions.length === 0 ? (
                      <div className="text-center py-3 text-muted small">
                        <i className="fas fa-search-minus me-1"></i>
                        لا توجد نتائج
                      </div>
                    ) : (
                      doctorOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          className="dropdown-item d-flex flex-column py-2 px-3"
                          style={{ borderBottom: "1px solid #f0f0f0" }}
                          onClick={() => {
                            setDoctorId(opt.value);
                            setDoctorLabel(opt.label);
                            setDropdownOpen(false);
                            setDoctorSearch("");
                          }}
                        >
                          <span className="fw-medium text-dark text-start">{opt.label}</span>
                          {opt.sub && <span className="text-muted small text-start">{opt.sub}</span>}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </CCol>

              <CCol md={3}>
                <CButton type="submit" color="primary" className="w-100">تحديث التقرير</CButton>
              </CCol>
            </form>
          </CCardBody>
        </CCard>

        <CCard className="mb-4">
          <CCardHeader><strong>نسبة المواعيد الملغاة مجمعة على الأطباء</strong></CCardHeader>
          <CCardBody>
            {loading ? (
              <div className="text-center p-4"><CSpinner color="primary" /></div>
            ) : error ? (
              <div className="text-danger text-center p-3">حدث خطأ أثناء جلب البيانات: {error.message}</div>
            ) : (
              <CTable align="middle" className="mb-0 border" hover responsive>
                <CTableHead color="light">
                  <CTableRow>
                    <CTableHeaderCell className="text-center">كود الطبيب</CTableHeaderCell>
                    <CTableHeaderCell>اسم الطبيب</CTableHeaderCell>
                    <CTableHeaderCell>سبب الإلغاء (Cancellation Reason)</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">عدد المواعيد الملغاة</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">معدل الإلغاء من الإجمالي (%)</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {data?.appointmentCancellationReport.map((row, index) => (
                    <CTableRow key={index}>
                      <CTableDataCell className="text-center">{row.doctorID}</CTableDataCell>
                      <CTableDataCell>{row.doctorName}</CTableDataCell>
                      <CTableDataCell>{row.cancellationReason || "غير محدد"}</CTableDataCell>
                      <CTableDataCell className="text-center">{row.cancelledAppointmentsCount}</CTableDataCell>
                      <CTableDataCell className="text-center font-weight-bold text-danger">
                        <strong>{row.cancellationRate}%</strong>
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                  {data?.appointmentCancellationReport.length === 0 && (
                    <CTableRow>
                      <CTableDataCell colSpan={5} className="text-center p-4 text-muted">
                        لا توجد مواعيد ملغاة مطابقة للخيارات المحددة.
                      </CTableDataCell>
                    </CTableRow>
                  )}
                </CTableBody>
              </CTable>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default CancellationReport;