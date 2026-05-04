import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import { Chart, registerables } from 'chart.js';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Dashboard.css';
  
 import { encrypt } from '../base/Login/utils/encrypt';
import { parseJwt } from '../base/Login/utils/jwt';
  

Chart.register(...registerables);

const Dashboard: React.FC = () => {
  // حالات الفلاتر
 
  
  function getCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
    return match ? decodeURIComponent(match[2]) : null;
  }
  //const token = getCookie("access_token") || localStorage.getItem("token");
  const token = getCookie("access_token");

  const cleanToken = token?.startsWith("Bearer ") ? token.replace("Bearer ", "") : token;
  const decodedToken = cleanToken ? parseJwt(cleanToken) : null;
  const userBranchId = decodedToken?.branchId ? parseInt(decodedToken.branchId) : 0;
  const isManager = userBranchId === 0; // ← 0 = مدير، أي رقم تاني = موظف فرع

  // ── الفلاتر ──
  const [filters, setFilters] = useState({
    fromDate: new Date().toISOString().split('T')[0],
    toDate: new Date().toISOString().split('T')[0],
    branchID: isManager ? null : userBranchId, // ← لو موظف يتحدد فرعه تلقائي
    shiftID: null as number | null
  });
   // الاستعلامات الأساسية
 
  // الاستعلامات المفلترة
  const filterVars = { 
    fromDate: filters.fromDate, 
    toDate: filters.toDate, 
    branchID: filters.branchID ? parseInt(filters.branchID.toString()) : null,
    shiftID: filters.shiftID ? parseInt(filters.shiftID.toString()) : null
  };

   
// إلى


  const lineChartRef = useRef<HTMLCanvasElement | null>(null);
  const barChartRef = useRef<HTMLCanvasElement | null>(null);
  const areaChartRef = useRef<HTMLCanvasElement | null>(null);
  const doughnutChartRef = useRef<HTMLCanvasElement | null>(null);

  const charts = useRef<{ [key: string]: Chart | null }>({
    line: null, bar: null, area: null, doughnut: null
  });


 
 
 
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value === "" ? null : value }));
  };
 
 
  return (
    <div className="dashboard-container rtl-support">
      {/* قسم الفلاتر */}
      <div className="card mb-4 shadow-sm">
        <div className="card-header bg-white fw-bold text-end">تصفية البيانات</div>
        <div className="card-body">
          <div className="row g-3 align-items-end text-end" dir="rtl">
            <div className="col-md-3">
              <label className="form-label small fw-bold">من تاريخ</label>
              <input type="date" name="fromDate" className="form-control" value={filters.fromDate} onChange={handleFilterChange} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-bold">إلى تاريخ</label>
              <input type="date" name="toDate" className="form-control" value={filters.toDate} onChange={handleFilterChange} />
            </div>
<div className="col-md-2">
  <label className="form-label small fw-bold">الفرع</label>
  {isManager ? (
    <div style={{ position: 'relative' }}>
     
      {/* أيقونة السهم */}
      <span style={{
        position: 'absolute',
        left: '10px',
        top: '50%',
        transform: 'translateY(-50%)',
        pointerEvents: 'none',
        color: '#321fdb',
        fontSize: '12px',
      }}>▼</span>
    </div>
  ) : (
    <div style={{
      borderRadius: '10px',
      border: '1.5px solid #2eb85c',
      padding: '8px 12px',
      background: 'linear-gradient(135deg, #f0fff4 0%, #ffffff 100%)',
      boxShadow: '0 2px 8px rgba(46,184,92,0.08)',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      fontWeight: 'bold',
      color: '#1a6e35',
    }}>
      <span>🏪</span>
     </div>
  )}
</div>
            <div className="col-md-2">
              <label className="form-label small fw-bold">رقم الوردية</label>
              <input type="number" name="shiftID" className="form-control" placeholder="الكل" onChange={handleFilterChange} />
            </div>
            <div className="col-md-2">
              <button className="btn btn-primary w-100 fw-bold" onClick={() => window.location.reload()}>تحديث</button>
            </div>
          </div>
        </div>
      </div>


            
              

          <div className="row mb-4 text-end" dir="rtl">
            <div className="col-md-8 mb-4">
              <div className="card shadow-sm h-100">
                <div className="card-header bg-white fw-bold">اتجاه الطلبات والمبيعات</div>
                <div className="card-body">
                  <div className="chart-container-fixed"><canvas ref={lineChartRef}></canvas></div>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card shadow-sm h-100">
                <div className="card-header bg-white fw-bold">الأكثر مبيعاً (كمية)</div>
                <div className="card-body">
                  <div className="chart-container-fixed"><canvas ref={doughnutChartRef}></canvas></div>
                </div>
              </div>
            </div>
            <div className="col-md-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-header bg-white fw-bold">حركة الطلبات بالساعة</div>
                <div className="card-body">
                  <div className="chart-container-fixed"><canvas ref={barChartRef}></canvas></div>
                </div>
              </div>
            </div>
            <div className="col-md-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-header bg-white fw-bold">أداء المبيعات اليومي</div>
                <div className="card-body">
                  <div className="chart-container-fixed"><canvas ref={areaChartRef}></canvas></div>
                </div>
              </div>
            </div>
          </div>

          {/* الجداول */}
          <div className="row text-end" dir="rtl">
            <div className="col-12 mb-4">
              <div className="card shadow-sm">
                <div className="card-header bg-danger text-white fw-bold">تنبيهات المخزون الحرجة</div>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>المنتج</th>
                        <th>الكمية الحالية</th>
                        <th>الحد الأدنى</th>
                        <th>مستوى التنبيه</th>
                      </tr>
                    </thead>
         
                  </table>
                </div>
              </div>
            </div>

            <div className="col-lg-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-header bg-white fw-bold">المنتجات الأكثر مبيعاً (إيرادات)</div>
                <div className="table-responsive">
                  <table className="table table-striped table-hover mb-0">
                    <thead>
                      <tr>
                        <th>المنتج</th>
                        <th>الكمية</th>
                        <th>الإجمالي</th>
                      </tr>
                    </thead>
               
                  </table>
                </div>
              </div>
            </div>

            <div className="col-lg-6 mb-4">
              <div className="card shadow-sm">
                <div className="card-header bg-white fw-bold">قائمة مراقبة المخزون المنخفض</div>
                <div className="table-responsive">
                  <table className="table table-striped table-hover mb-0">
                    <thead>
                      <tr>
                        <th>المنتج</th>
                        <th>المخزون</th>
                        <th>الحد الآمن</th>
                      </tr>
                    </thead>
                
                  </table>
                </div>
              </div>
            </div>
          </div>
      
    </div>
  );

}
export default Dashboard;
