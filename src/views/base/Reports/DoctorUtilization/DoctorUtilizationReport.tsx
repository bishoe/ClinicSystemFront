import React, { useState } from 'react';
import { useQuery, gql } from '@apollo/client';
import {
  CCard, CCardBody, CCardHeader, CCol, CRow,
  CTable, CTableHead, CTableRow, CTableHeaderCell, CTableBody, CTableDataCell,
  CFormInput, CFormSelect, CButton, CFormLabel, CSpinner, CProgress
} from '@coreui/react';
import { GET_CLINICS } from '../../clinic/clinics';

export interface DoctorUtilizationData {
  doctorID: number;
  doctorName: string;
  totalAppointments: number;
  totalDurationMinutes: number;
}

const GET_DOCTOR_UTILIZATION = gql`
  query GetDoctorUtilization($startDate: DateTime, $endDate: DateTime, $clinicId: Int) {
    doctorUtilizationReport(startDate: $startDate, endDate: $endDate, clinicId: $clinicId) {
      doctorID
      doctorName
      totalAppointments
      totalDurationMinutes
    }
  }
`;

const DoctorUtilizationReport: React.FC = () => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [clinicId, setClinicId] = useState<number | string>('');

  const { data: clinicsData } = useQuery(GET_CLINICS);

  const { data, loading, error, refetch } = useQuery<{ doctorUtilizationReport: DoctorUtilizationData[] }>(
    GET_DOCTOR_UTILIZATION,
    {
      variables: {
        startDate: startDate ? new Date(startDate).toISOString() : null,
        endDate: endDate ? new Date(endDate).toISOString() : null,
        clinicId: clinicId ? parseInt(clinicId.toString()) : null,
      },
    }
  );

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    refetch();
  };

  const maxDuration = data?.doctorUtilizationReport.reduce((max, item) => 
    item.totalDurationMinutes > max ? item.totalDurationMinutes : max, 0) || 1;

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader><strong>فلترة تقرير معدلات إشغال الأطباء</strong></CCardHeader>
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
              <CCol md={3}>
                <CFormLabel>العيادة</CFormLabel>
                <CFormSelect value={clinicId} onChange={(e) => setClinicId(e.target.value)}>
                  <option value="">كل العيادات</option>
                  {/* هنا التعديل المباشر ليقرأ المصفوفة بشكل صحيح */}
                  {clinicsData?.clinics?.map((c: any) => (
                    <option key={c.clinicID} value={c.clinicID}>
                      {c.clinicName}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
              <CCol md={3}>
                <CButton type="submit" color="primary" className="w-100">تحديث التقرير</CButton>
              </CCol>
            </form>
          </CCardBody>
        </CCard>

        <CCard className="mb-4">
          <CCardHeader><strong>مقارنة نسب الإشغال وإجمالي الدقائق بين الأطباء</strong></CCardHeader>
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
                    <CTableHeaderCell className="text-center">عدد المواعيد الإجمالي</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">إجمالي الدقائق (Duration)</CTableHeaderCell>
                    <CTableHeaderCell style={{ width: '30%' }}>مقارنة حجم الإشغال</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {data?.doctorUtilizationReport.map((row, index) => {
                    const percentage = Math.round((row.totalDurationMinutes / maxDuration) * 100);
                    return (
                      <CTableRow key={index}>
                        <CTableDataCell className="text-center">{row.doctorID}</CTableDataCell>
                        <CTableDataCell><strong>{row.doctorName}</strong></CTableDataCell>
                        <CTableDataCell className="text-center">{row.totalAppointments}</CTableDataCell>
                        <CTableDataCell className="text-center">{row.totalDurationMinutes} دقيقة</CTableDataCell>
                        <CTableDataCell>
                          <div className="small text-muted mb-1">نسبة الإشغال مقارنة بالأعلى</div>
                          <CProgress 
                            thin 
                            color={percentage > 75 ? 'success' : percentage > 40 ? 'warning' : 'danger'} 
                            value={percentage} 
                          />
                        </CTableDataCell>
                      </CTableRow>
                    );
                  })}
                  {data?.doctorUtilizationReport.length === 0 && (
                    <CTableRow>
                      <CTableDataCell colSpan={5} className="text-center p-4 text-muted">
                        لا توجد بيانات مواعيد مسجلة للعيادات المحددة.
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

export default DoctorUtilizationReport;