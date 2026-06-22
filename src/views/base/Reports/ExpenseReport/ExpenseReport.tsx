import React, { useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import { 
  CCard, CCardHeader, CCardBody, CTable, CTableHead, CTableRow, 
  CTableHeaderCell, CTableBody, CTableDataCell, CPagination, 
  CPaginationItem, CRow, CCol, CFormInput, CButton 
} from '@coreui/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWallet, faChartPie, faCalendarAlt, faSpinner } from '@fortawesome/free-solid-svg-icons';
 import './ExpenseReport.css';
//import { GET_ALL_BRANCHES } from 'views/base/branch/branchQueries';

import { GET_ALL_BRANCHES } from '../../branch/branchQueries';
export const GET_EXPENSE_REPORT = gql`
  query expenseReport($startDate: DateTime!, $endDate: DateTime!, $branchId: Int, $categoryId: Int) {
    expenseReport(startDate: $startDate, endDate: $endDate, branchId: $branchId, categoryId: $categoryId) {
      categoryName
      totalExpense
      percentageOfRevenue
    }
  }
`;


// 1. تعريف واجهة البيانات (Interface) لحل أخطاء الـ Type الخاص بـ item
interface ExpenseReportItem {
  categoryName: string;
  totalExpense: number;
  percentageOfRevenue: number;
}

interface ExpenseReportData {
  expenseReport: ExpenseReportItem[];
}
interface Branch {
  branchID: number;
  branchName: string;
}

interface BranchesData {
  allBranchesList: Branch[];
}

const ExpenseReport: React.FC = () => {
  // حالات الفلترة (افتراضياً تختار الشهر الحالي)
  const [startDate, setStartDate] = useState<string>(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [branchId, setBranchId] = useState<number | null>(null);

const { data: branchesData } = useQuery<BranchesData>(GET_ALL_BRANCHES);

  // حالة الصفحات (Pagination)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5; // عدد العناصر في كل صفحة

  // جلب البيانات من GraphQL مع تحديد الـ Types لمنع الـ compiler من الاعتراض
const { data, loading, error, refetch } = useQuery<ExpenseReportData>(GET_EXPENSE_REPORT, {
  variables: { 
    startDate: startDate ? new Date(startDate).toISOString() : null,
    endDate: endDate ? new Date(endDate).toISOString() : null,
    branchId: branchId, 
    categoryId: null 
  }
});

  // حل خطأ Parameter 'e' implicitly has an 'any' type
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCurrentPage(1);
    refetch();
  };

  // حسابات الـ Pagination للبيانات القادمة
  const reportData = data?.expenseReport || [];
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = reportData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(reportData.length / itemsPerPage);

  return (
    <CRow>
      {/* قسم الفلاتر */}
      <CCol xs={12} className="mb-4">
        <CCard className="border-0 shadow-sm bg-white">
          <CCardBody className="p-4">
            {/* <form onSubmit={handleSearch} className="row g-3 align-items-end">
              <div className="col-md-4">
                <label className="form-label text-muted small fw-bold">من تاريخ</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <FontAwesomeIcon icon={faCalendarAlt} className="text-secondary" />
                  </span>
                  <CFormInput type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border-start-0 bg-light" />
                </div>
              </div>
              <div className="col-md-4">
                <label className="form-label text-muted small fw-bold">إلى تاريخ</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <FontAwesomeIcon icon={faCalendarAlt} className="text-secondary" />
                  </span>
                  <CFormInput type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border-start-0 bg-light" />
                </div>
              </div>
              <div className="col-md-4">
                <CButton type="submit" color="primary" className="w-100 fw-bold shadow-sm" style={{ height: '38px' }}>
                  تحديث التقرير
                </CButton>
              </div>
            </form> */}
            <form onSubmit={handleSearch} className="row g-3 align-items-end">
  <div className="col-md-4">
    <label className="form-label text-muted small fw-bold">من تاريخ</label>
    <div className="input-group">
      <span className="input-group-text bg-light border-end-0">
        <FontAwesomeIcon icon={faCalendarAlt} className="text-secondary" />
      </span>
      <CFormInput type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border-start-0 bg-light" />
    </div>
  </div>
  <div className="col-md-4">
    <label className="form-label text-muted small fw-bold">إلى تاريخ</label>
    <div className="input-group">
      <span className="input-group-text bg-light border-end-0">
        <FontAwesomeIcon icon={faCalendarAlt} className="text-secondary" />
      </span>
      <CFormInput type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border-start-0 bg-light" />
    </div>
  </div>

  {/* ⬇️ هنا بالظبط، الكولوم الجديد بتاع الفرع، تحت الـ "إلى تاريخ" وقبل زرار التحديث */}
  <div className="col-md-3">
    <label className="form-label text-muted small fw-bold">الفرع</label>
    <select 
      className="form-select bg-light" 
      value={branchId ?? ''} 
      onChange={(e) => setBranchId(e.target.value ? Number(e.target.value) : null)}
    >
      <option value="">كل الفروع</option>
      {branchesData?.allBranchesList.map((b) => (
        <option key={b.branchID} value={b.branchID}>{b.branchName}</option>
      ))}
    </select>
  </div>

  {/* ⬇️ زرار التحديث، اتغير من col-md-4 لـ col-md-1 (أو سيبه md-4 ومستوي هيلف خط تاني، مش مشكلة) */}
  <div className="col-md-1">
    <CButton type="submit" color="primary" className="w-100 fw-bold shadow-sm" style={{ height: '38px' }}>
      تحديث
    </CButton>
  </div>
</form>
          </CCardBody>
        </CCard>
      </CCol>

      {/* قسم عرض الجدول */}
      <CCol xs={12}>
        <CCard className="border-0 shadow-sm bg-white">
          <CCardHeader className="bg-light-blue py-3 border-0 d-flex align-items-center">
            <div className="icon-box me-3 bg-primary text-white d-flex align-items-center justify-content-center rounded-circle" style={{ width: '40px', height: '40px' }}>
              <FontAwesomeIcon icon={faWallet} />
            </div>
            <h5 className="mb-0 text-dark fw-bold">تحليل المصروفات ومقارنتها بالإيرادات</h5>
          </CCardHeader>
          <CCardBody className="p-4">
            
            {loading ? (
              <div className="text-center py-5">
                <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-primary mb-2" />
                <p className="text-muted">جاري تحميل البيانات...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger shadow-sm border-0">حدث خطأ أثناء جلب البيانات: {error.message}</div>
            ) : currentItems.length === 0 ? (
              <div className="text-center py-5 text-muted">لا توجد مصروفات مسجلة في هذه الفترة.</div>
            ) : (
              <>
                <CTable align="middle" className="mb-0 custom-table" hover responsive>
                  <CTableHead>
                    {/* تم استبدال TR بـ CTableRow الصحيح */}
                    <CTableRow style={{ backgroundColor: '#f8fafc' }}>
                      <CTableHeaderCell className="border-0 text-secondary py-3">
                        <FontAwesomeIcon icon={faChartPie} className="me-2" /> الفئة (Category)
                      </CTableHeaderCell>
                      <CTableHeaderCell className="border-0 text-secondary py-3">إجمالي المصروف</CTableHeaderCell>
                      <CTableHeaderCell className="border-0 text-secondary py-3">النسبة من الإيرادات</CTableHeaderCell>
                    </CTableRow>
                  </CTableHead>
                  <CTableBody>
                    {/* تم حل أخطاء الـ parameters في الـ map بتحديد أنواعها صراحة */}
                    {currentItems.map((item: ExpenseReportItem, index: number) => (
                      <CTableRow key={index} className="align-middle">
                        <CTableDataCell className="fw-semibold text-dark py-3">{item.categoryName}</CTableDataCell>
                        <CTableDataCell className="text-danger fw-bold">
                          {item.totalExpense.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ج.م
                        </CTableDataCell>
                        <CTableDataCell style={{ width: '40%' }}>
                          <div className="d-flex align-items-center justify-content-between mb-1">
                            <small className="text-muted fw-bold">
                              {item.percentageOfRevenue ? item.percentageOfRevenue.toFixed(1) : 0}%
                            </small>
                          </div>
                          <div className="progress rounded-pill shadow-inner" style={{ height: '8px', backgroundColor: '#f1f5f9' }}>
                            <div 
                              className={`progress-bar rounded-pill ${item.percentageOfRevenue > 50 ? 'bg-danger' : item.percentageOfRevenue > 25 ? 'bg-warning' : 'bg-success'}`} 
                              style={{ width: `${Math.min(item.percentageOfRevenue, 100)}%` }}
                            ></div>
                          </div>
                        </CTableDataCell>
                      </CTableRow>
                    ))}
                  </CTableBody>
                </CTable>

                {/* التحكم في الصفحات - Pagination */}
                {totalPages > 1 && (
                  <nav className="mt-4">
                    <CPagination align="center" className="custom-pagination">
                      <CPaginationItem disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)} style={{ cursor: 'pointer' }}>
                        السابق
                      </CPaginationItem>
                      {[...Array(totalPages)].map((_, i) => (
                        <CPaginationItem active={i + 1 === currentPage} key={i} onClick={() => setCurrentPage(i + 1)} style={{ cursor: 'pointer' }}>
                          {i + 1}
                        </CPaginationItem>
                      ))}
                      <CPaginationItem disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)} style={{ cursor: 'pointer' }}>
                        التالي
                      </CPaginationItem>
                    </CPagination>
                  </nav>
                )}
              </>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default ExpenseReport;