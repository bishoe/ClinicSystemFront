//  import { useState, useMemo } from "react";
// import { useQuery, gql } from "@apollo/client";
// import React from "react";

// const GET_REVENUE = gql`
//   query GetRevenueReport($year: Int!, $month: Int, $branchId: Int) {
//     revenueReport(year: $year, month: $month, branchId: $branchId) {
//       kpi {
//         totalInvoices
//         totalInvoiced
//         totalCollected
//         totalDiscount
//         totalRemaining
//         uniquePatients
//         prevTotalInvoiced
//         prevTotalCollected
//       }
//       paymentMethods { paymentMethod transactionCount totalAmount }
//       periodDetails  { periodLabel periodDate invoiceCount totalInvoiced totalCollected totalDiscount totalRemaining }
//       topPatients    { patientID patientName invoiceCount totalInvoiced totalPaid totalRemaining }
//       collectionRate
//       growthRate
//       collectionGrowthRate
//     }
//   }
// `;

// const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو",
//                  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

// const PAYMENT_ICONS: Record<string,string> = {
//   Cash:"fa-money-bill-wave", Card:"fa-credit-card",
//   Transfer:"fa-building-columns", "غير محدد":"fa-question-circle",
// };
// const PAYMENT_COLORS = ["#3b82f6","#10b981","#f59e0b","#8b5cf6","#ef4444"];

// function fmt(n: number) {
//   return n.toLocaleString("ar-EG",{minimumFractionDigits:2,maximumFractionDigits:2});
// }
// function fmtInt(n: number) {
//   return n.toLocaleString("ar-EG");
// }

// interface Kpi {
//   totalInvoices:number; totalInvoiced:number; totalCollected:number;
//   totalDiscount:number; totalRemaining:number; uniquePatients:number;
//   prevTotalInvoiced:number; prevTotalCollected:number;
// }
// interface PayMethod { paymentMethod:string; transactionCount:number; totalAmount:number; }
// interface Period    { periodLabel:number; periodDate?:string; invoiceCount:number;
//                      totalInvoiced:number; totalCollected:number; totalDiscount:number; totalRemaining:number; }
// interface TopPat    { patientID:number; patientName:string; invoiceCount:number;
//                      totalInvoiced:number; totalPaid:number; totalRemaining:number; }
// interface RevenueData {
//   kpi:Kpi; paymentMethods:PayMethod[]; periodDetails:Period[];
//   topPatients:TopPat[]; collectionRate:number; growthRate:number; collectionGrowthRate:number;
// }

// function GrowthBadge({ val }: { val: number }) {
//   const up = val >= 0;
//   return (
//     <span style={{
//       display:"inline-flex", alignItems:"center", gap:3,
//       fontSize:12, fontWeight:700, padding:"2px 8px", borderRadius:20,
//       background: up ? "#dcfce7" : "#fee2e2",
//       color:       up ? "#15803d" : "#b91c1c",
//     }}>
//       <i className={`fas fa-arrow-${up?"up":"down"}`} style={{fontSize:10}} />
//       {Math.abs(val).toFixed(1)}%
//     </span>
//   );
// }

// function MiniBar({ value, max, color }: { value:number; max:number; color:string }) {
//   const pct = max > 0 ? Math.min((value/max)*100, 100) : 0;
//   return (
//     <div style={{ background:"#f1f5f9", borderRadius:4, height:6, width:"100%", overflow:"hidden" }}>
//       <div style={{ width:`${pct}%`, height:"100%", background:color, borderRadius:4, transition:"width .4s" }} />
//     </div>
//   );
// }

// export default function RevenueReportPage() {
//   const currentYear  = new Date().getFullYear();
//   const currentMonth = new Date().getMonth() + 1;

//   const [year,     setYear]     = useState(currentYear);
//   const [month,    setMonth]    = useState<number|"">("");
//   const [branchId, setBranchId] = useState<number|"">("");
//   const [submitted,setSubmitted]= useState(false);
//   const [activeTab,setActiveTab]= useState<"chart"|"table">("chart");

//   const { data, loading, error } = useQuery<{ revenueReport: RevenueData }>(
//     GET_REVENUE,
//     {
//       variables:{ year, month: month||null, branchId: branchId||null },
//       skip: !submitted,
//       fetchPolicy:"cache-and-network",
//     }
//   );

//   const r = data?.revenueReport;

//   // Bar chart dimensions
//   const chartH   = 200;
//   const chartW   = 560;
//   const barGap   = 6;
//   const periods  = r?.periodDetails ?? [];
//   const maxVal   = useMemo(() => Math.max(...periods.map(p=>p.totalInvoiced), 1), [periods]);
//   const barW     = periods.length > 0 ? Math.max(8, (chartW - barGap*(periods.length+1)) / periods.length) : 20;

//   const pmTotal = useMemo(
//     () => (r?.paymentMethods ?? []).reduce((s,m) => s+m.totalAmount, 0),
//     [r]
//   );

//   return (
//     <>
//       <style>{`
//         .rev-page { background:#f0f4f8; min-height:100vh; padding:24px; font-family:'Segoe UI',Tahoma,Arial,sans-serif; direction:rtl; }
//         .rev-header { background:linear-gradient(135deg,#064e3b 0%,#059669 100%); border-radius:16px; padding:28px 32px; margin-bottom:22px; color:#fff; position:relative; overflow:hidden; }
//         .rev-header::after  { content:''; position:absolute; top:-50px; left:-50px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,.05); pointer-events:none; }
//         .rev-header::before { content:''; position:absolute; bottom:-60px; right:40px; width:260px; height:260px; border-radius:50%; background:rgba(255,255,255,.04); pointer-events:none; }
//         .rev-header h4 { font-size:22px; font-weight:700; margin:0 0 4px; }
//         .rev-header p  { font-size:13px; margin:0; opacity:.75; }
//         .filter-card { background:#fff; border-radius:14px; padding:20px 24px; margin-bottom:20px; box-shadow:0 1px 6px rgba(0,0,0,.07); border:1px solid #e8edf2; }
//         .filter-card .form-label { font-size:12px; font-weight:600; color:#64748b; margin-bottom:6px; display:block; }
//         .filter-card .form-control,
//         .filter-card .form-select { border-radius:10px; border:1.5px solid #e2e8f0; font-size:14px; padding:9px 14px; width:100%; transition:border-color .2s,box-shadow .2s; outline:none; }
//         .filter-card .form-control:focus,
//         .filter-card .form-select:focus { border-color:#059669; box-shadow:0 0 0 3px rgba(5,150,105,.12); }
//         .btn-search { background:linear-gradient(135deg,#059669,#047857); color:#fff; border:none; border-radius:10px; padding:10px 28px; font-size:14px; font-weight:600; cursor:pointer; transition:all .2s; }
//         .btn-search:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 4px 16px rgba(5,150,105,.35); }
//         .btn-search:disabled { opacity:.55; cursor:not-allowed; }
//         .btn-reset { background:#f1f5f9; color:#475569; border:1.5px solid #e2e8f0; border-radius:10px; padding:10px 16px; font-size:14px; cursor:pointer; transition:all .2s; }
//         .btn-reset:hover { background:#e2e8f0; }
//         .kpi-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:14px; margin-bottom:20px; }
//         .kpi-card { background:#fff; border-radius:14px; padding:18px 20px; border:1px solid #e8edf2; box-shadow:0 1px 6px rgba(0,0,0,.06); }
//         .kpi-top  { display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; }
//         .kpi-icon { width:44px; height:44px; border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; }
//         .kpi-icon.green  { background:#ecfdf5; color:#059669; }
//         .kpi-icon.blue   { background:#eff6ff; color:#2563eb; }
//         .kpi-icon.yellow { background:#fefce8; color:#ca8a04; }
//         .kpi-icon.red    { background:#fff1f2; color:#dc2626; }
//         .kpi-icon.purple { background:#f5f3ff; color:#7c3aed; }
//         .kpi-icon.teal   { background:#f0fdfa; color:#0d9488; }
//         .kpi-val  { font-size:21px; font-weight:700; color:#1e293b; line-height:1.1; }
//         .kpi-label { font-size:12px; color:#94a3b8; margin-top:3px; }
//         .kpi-growth { margin-top:8px; display:flex; align-items:center; gap:6px; font-size:12px; color:#64748b; }
//         .section-card { background:#fff; border-radius:14px; border:1px solid #e8edf2; box-shadow:0 1px 6px rgba(0,0,0,.06); margin-bottom:20px; overflow:hidden; }
//         .section-head { padding:14px 20px; border-bottom:1px solid #f1f5f9; display:flex; align-items:center; gap:10px; }
//         .section-head h6 { margin:0; font-size:14px; font-weight:600; color:#334155; }
//         .tab-btns { display:flex; gap:4px; background:#f8fafc; border-radius:8px; padding:3px; }
//         .tab-btn { padding:5px 16px; border-radius:6px; border:none; background:transparent; font-size:13px; font-weight:500; color:#64748b; cursor:pointer; transition:all .15s; }
//         .tab-btn.active { background:#fff; color:#059669; box-shadow:0 1px 4px rgba(0,0,0,.08); }
//         .chart-area { padding:20px 20px 10px; overflow-x:auto; }
//         .table-area { overflow-x:auto; }
//         .rev-table { width:100%; border-collapse:collapse; font-size:13px; }
//         .rev-table thead th { padding:11px 14px; text-align:right; font-size:12px; font-weight:600; color:#64748b; background:#f8fafc; border-bottom:2px solid #e8edf2; white-space:nowrap; }
//         .rev-table tbody tr { border-bottom:1px solid #f1f5f9; }
//         .rev-table tbody tr:hover { background:#f8fafd; }
//         .rev-table td { padding:11px 14px; color:#334155; vertical-align:middle; }
//         .pm-list { padding:16px 20px; display:flex; flex-direction:column; gap:14px; }
//         .pm-row  { display:flex; align-items:center; gap:14px; }
//         .pm-icon { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0; }
//         .pm-info { flex:1; min-width:0; }
//         .pm-name { font-size:13px; font-weight:600; color:#334155; }
//         .pm-sub  { font-size:12px; color:#94a3b8; margin-top:1px; }
//         .pm-amt  { font-size:14px; font-weight:700; color:#1e293b; white-space:nowrap; }
//         .pm-pct  { font-size:12px; color:#94a3b8; text-align:left; min-width:36px; }
//         .top-rank { width:26px; height:26px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; flex-shrink:0; }
//         .skeleton { background:linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%); background-size:200% 100%; border-radius:6px; animation:shimmer 1.4s infinite; }
//         @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
//       `}</style>

//       <div className="rev-page">

//         {/* Header */}
//         <div className="rev-header">
//           <div className="d-flex align-items-center gap-3">
//             <div style={{ background:"rgba(255,255,255,.18)", borderRadius:12, width:50, height:50, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>
//               <i className="fas fa-chart-line" />
//             </div>
//             <div>
//               <h4>تقرير الإيرادات</h4>
//               <p>تحليل مالى شامل للإيرادات والمتحصلات مع المقارنة بالفترة السابقة</p>
//             </div>
//           </div>
//         </div>

//         {/* Filters */}
//         <div className="filter-card">
//           <div className="row g-3 align-items-end">
//             <div className="col-6 col-md-3">
//               <label className="form-label"><i className="fas fa-calendar me-1" />السنة</label>
//               <select className="form-select" value={year} onChange={e => { setYear(+e.target.value); setSubmitted(false); }}>
//                 {Array.from({length:5},(_,i)=>currentYear-i).map(y=>(
//                   <option key={y} value={y}>{y}</option>
//                 ))}
//               </select>
//             </div>
//             <div className="col-6 col-md-3">
//               <label className="form-label"><i className="fas fa-calendar-days me-1" />الشهر</label>
//               <select className="form-select" value={month} onChange={e => { setMonth(e.target.value ? +e.target.value : ""); setSubmitted(false); }}>
//                 <option value="">كل السنة</option>
//                 {MONTHS.map((m,i)=>(
//                   <option key={i+1} value={i+1}>{m}</option>
//                 ))}
//               </select>
//             </div>
//             <div className="col-6 col-md-3">
//               <label className="form-label"><i className="fas fa-code-branch me-1" />الفرع</label>
//               <input type="number" className="form-control" placeholder="كل الفروع" value={branchId}
//                 onChange={e => { setBranchId(e.target.value ? +e.target.value : ""); setSubmitted(false); }} />
//             </div>
//             <div className="col-6 col-md-3">
//               <div className="d-flex gap-2">
//                 <button className="btn-search flex-fill" onClick={() => setSubmitted(true)} disabled={loading}>
//                   {loading
//                     ? <><i className="fas fa-spinner fa-spin me-2" />جارى التحميل</>
//                     : <><i className="fas fa-magnifying-glass-chart me-2" />عرض التقرير</>
//                   }
//                 </button>
//                 <button className="btn-reset" onClick={() => { setYear(currentYear); setMonth(""); setBranchId(""); setSubmitted(false); }} title="إعادة تعيين">
//                   <i className="fas fa-rotate-left" />
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Error */}
//         {error && (
//           <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{borderRadius:12}}>
//             <i className="fas fa-triangle-exclamation fa-lg" />
//             <span>حدث خطأ: {error.message}</span>
//           </div>
//         )}

//         {/* Skeleton */}
//         {loading && (
//           <div className="kpi-grid">
//             {Array.from({length:6}).map((_,i)=>(
//               <div className="kpi-card" key={i}>
//                 <div className="skeleton" style={{height:44,width:44,borderRadius:11,marginBottom:12}} />
//                 <div className="skeleton" style={{height:24,width:"70%",marginBottom:6}} />
//                 <div className="skeleton" style={{height:12,width:"50%"}} />
//               </div>
//             ))}
//           </div>
//         )}

//         {/* KPI Cards */}
//         {r && !loading && (
//           <>
//             <div className="kpi-grid">
//               {[
//                 { label:"إجمالى الفواتير",  val:r.kpi.totalInvoiced,  icon:"fa-file-invoice-dollar", color:"green",
//                   growth:r.growthRate, prevLabel:"مقارنة بالفترة السابقة" },
//                 { label:"إجمالى المحصل",    val:r.kpi.totalCollected, icon:"fa-circle-check",         color:"blue",
//                   growth:r.collectionGrowthRate, prevLabel:"مقارنة بالفترة السابقة" },
//                 { label:"إجمالى الخصومات", val:r.kpi.totalDiscount,  icon:"fa-tags",                 color:"yellow",
//                   growth:null, prevLabel:null },
//                 { label:"إجمالى المتبقى",   val:r.kpi.totalRemaining, icon:"fa-hourglass-half",        color:"red",
//                   growth:null, prevLabel:null },
//                 { label:"نسبة التحصيل",    val:r.collectionRate,     icon:"fa-percent",              color:"purple",
//                   growth:null, prevLabel:null, isMoney:false, suffix:"%" },
//                 { label:"مرضى فريدون",     val:r.kpi.uniquePatients, icon:"fa-users",                color:"teal",
//                   growth:null, prevLabel:null, isCount:true },
//               ].map(kpi => (
//                 <div className="kpi-card" key={kpi.label}>
//                   <div className="kpi-top">
//                     <div>
//                       <div className="kpi-val">
//                         {kpi.isCount  ? fmtInt(kpi.val as number)
//                        : kpi.isMoney===false ? `${(kpi.val as number).toFixed(1)}${kpi.suffix??""}`
//                        : fmt(kpi.val as number)}
//                       </div>
//                       <div className="kpi-label">{kpi.label}</div>
//                     </div>
//                     <div className={`kpi-icon ${kpi.color}`}>
//                       <i className={`fas ${kpi.icon}`} />
//                     </div>
//                   </div>
//                   {kpi.growth !== null && (
//                     <div className="kpi-growth">
//                       <GrowthBadge val={kpi.growth!} />
//                       <span>{kpi.prevLabel}</span>
//                     </div>
//                   )}
//                 </div>
//               ))}
//             </div>

//             {/* Chart + Table */}
//             <div className="section-card">
//               <div className="section-head">
//                 <i className="fas fa-chart-bar" style={{color:"#059669"}} />
//                 <h6>
//                   {month ? `تفاصيل شهر ${MONTHS[(month as number)-1]} ${year}` : `التفاصيل الشهرية لسنة ${year}`}
//                 </h6>
//                 <div className="tab-btns" style={{marginRight:"auto"}}>
//                   {(["chart","table"] as const).map(t => (
//                     <button key={t} className={`tab-btn${activeTab===t?" active":""}`} onClick={() => setActiveTab(t)}>
//                       <i className={`fas fa-${t==="chart"?"chart-bar":"table"} me-1`} />
//                       {t==="chart" ? "رسم بيانى" : "جدول"}
//                     </button>
//                   ))}
//                 </div>
//               </div>

//               {activeTab === "chart" && (
//                 <div className="chart-area">
//                   {periods.length === 0 ? (
//                     <div style={{textAlign:"center",padding:"48px 0",color:"#94a3b8"}}>
//                       <i className="fas fa-chart-simple" style={{fontSize:40,marginBottom:12,display:"block",color:"#e2e8f0"}} />
//                       <p style={{fontSize:13}}>لا توجد بيانات للرسم البيانى</p>
//                     </div>
//                   ) : (
//                     <svg viewBox={`0 0 ${chartW} ${chartH+40}`} style={{width:"100%",minWidth:320,height:"auto"}}>
//                       {/* Grid lines */}
//                       {[0,.25,.5,.75,1].map(t => {
//                         const y = chartH - t*chartH;
//                         return (
//                           <g key={t}>
//                             <line x1={0} y1={y} x2={chartW} y2={y} stroke="#f1f5f9" strokeWidth={1} />
//                             <text x={chartW-2} y={y-3} fontSize={9} fill="#94a3b8" textAnchor="end">
//                               {fmt(maxVal * t)}
//                             </text>
//                           </g>
//                         );
//                       })}
//                       {periods.map((p, i) => {
//                         const x      = barGap + i*(barW+barGap);
//                         const hInv   = (p.totalInvoiced / maxVal)  * chartH;
//                         const hColl  = (p.totalCollected / maxVal) * chartH;
//                         const w2     = barW * 0.44;
//                         const label  = month ? `${p.periodLabel}` : MONTHS[(p.periodLabel??1)-1]?.slice(0,3);
//                         return (
//                           <g key={i}>
//                             {/* Invoiced bar */}
//                             <rect x={x} y={chartH-hInv} width={w2} height={hInv}
//                               fill="#a7f3d0" rx={3}
//                               style={{transition:"height .4s,y .4s"}} />
//                             {/* Collected bar */}
//                             <rect x={x+w2+2} y={chartH-hColl} width={w2} height={hColl}
//                               fill="#059669" rx={3}
//                               style={{transition:"height .4s,y .4s"}} />
//                             <text x={x+barW/2} y={chartH+14} fontSize={9} textAnchor="middle" fill="#94a3b8">{label}</text>
//                           </g>
//                         );
//                       })}
//                       {/* Legend */}
//                       <rect x={8} y={chartH+24} width={10} height={10} fill="#a7f3d0" rx={2} />
//                       <text x={22} y={chartH+33} fontSize={10} fill="#64748b">إجمالى الفواتير</text>
//                       <rect x={110} y={chartH+24} width={10} height={10} fill="#059669" rx={2} />
//                       <text x={124} y={chartH+33} fontSize={10} fill="#64748b">المحصل</text>
//                     </svg>
//                   )}
//                 </div>
//               )}

//               {activeTab === "table" && (
//                 <div className="table-area">
//                   <table className="rev-table">
//                     <thead>
//                       <tr>
//                         <th>{month ? "اليوم" : "الشهر"}</th>
//                         <th>عدد الفواتير</th>
//                         <th>إجمالى الفواتير</th>
//                         <th>المحصل</th>
//                         <th>الخصومات</th>
//                         <th>المتبقى</th>
//                         <th>نسبة التحصيل</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {periods.length === 0 ? (
//                         <tr><td colSpan={7} style={{textAlign:"center",padding:"32px",color:"#94a3b8"}}>لا توجد بيانات</td></tr>
//                       ) : (
//                         periods.map((p, i) => {
//                           const rate = p.totalInvoiced > 0 ? (p.totalCollected/p.totalInvoiced*100).toFixed(1) : "0.0";
//                           const label = month ? `يوم ${p.periodLabel}` : MONTHS[(p.periodLabel??1)-1];
//                           return (
//                             <tr key={i}>
//                               <td style={{fontWeight:600,color:"#059669"}}>{label}</td>
//                               <td>{fmtInt(p.invoiceCount)}</td>
//                               <td style={{fontWeight:600}}>{fmt(p.totalInvoiced)}</td>
//                               <td style={{color:"#059669",fontWeight:600}}>{fmt(p.totalCollected)}</td>
//                               <td style={{color:"#ca8a04"}}>{fmt(p.totalDiscount)}</td>
//                               <td style={{color:p.totalRemaining>0?"#dc2626":"#16a34a",fontWeight:600}}>{fmt(p.totalRemaining)}</td>
//                               <td>
//                                 <div style={{display:"flex",alignItems:"center",gap:8}}>
//                                   <MiniBar value={p.totalCollected} max={p.totalInvoiced} color="#059669" />
//                                   <span style={{fontSize:12,color:"#64748b",minWidth:38}}>{rate}%</span>
//                                 </div>
//                               </td>
//                             </tr>
//                           );
//                         })
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </div>

//             {/* Bottom Row: Payment Methods + Top Patients */}
//             <div className="row g-4">

//               {/* Payment Methods */}
//               <div className="col-12 col-md-5">
//                 <div className="section-card h-100">
//                   <div className="section-head">
//                     <i className="fas fa-wallet" style={{color:"#059669"}} />
//                     <h6>طرق الدفع</h6>
//                   </div>
//                   <div className="pm-list">
//                     {r.paymentMethods.length === 0 ? (
//                       <div style={{textAlign:"center",padding:"32px 0",color:"#94a3b8",fontSize:13}}>لا توجد بيانات</div>
//                     ) : (
//                       r.paymentMethods.map((pm, i) => {
//                         const pct = pmTotal > 0 ? ((pm.totalAmount/pmTotal)*100).toFixed(1) : "0.0";
//                         const col = PAYMENT_COLORS[i % PAYMENT_COLORS.length];
//                         return (
//                           <div className="pm-row" key={pm.paymentMethod}>
//                             <div className="pm-icon" style={{background:`${col}1a`,color:col}}>
//                               <i className={`fas ${PAYMENT_ICONS[pm.paymentMethod]??PAYMENT_ICONS["غير محدد"]}`} />
//                             </div>
//                             <div className="pm-info">
//                               <div className="pm-name">{pm.paymentMethod}</div>
//                               <div style={{marginTop:4}}>
//                                 <MiniBar value={pm.totalAmount} max={pmTotal} color={col} />
//                               </div>
//                               <div className="pm-sub">{fmtInt(pm.transactionCount)} معاملة</div>
//                             </div>
//                             <div style={{textAlign:"left"}}>
//                               <div className="pm-amt">{fmt(pm.totalAmount)}</div>
//                               <div className="pm-pct">{pct}%</div>
//                             </div>
//                           </div>
//                         );
//                       })
//                     )}
//                   </div>
//                 </div>
//               </div>

//               {/* Top Patients */}
//               <div className="col-12 col-md-7">
//                 <div className="section-card h-100">
//                   <div className="section-head">
//                     <i className="fas fa-trophy" style={{color:"#f59e0b"}} />
//                     <h6>أعلى 10 مرضى إيراداً</h6>
//                   </div>
//                   <div style={{overflowX:"auto"}}>
//                     <table className="rev-table">
//                       <thead>
//                         <tr>
//                           <th style={{width:40}}>#</th>
//                           <th>المريض</th>
//                           <th>فواتير</th>
//                           <th>إجمالى</th>
//                           <th>مدفوع</th>
//                           <th>متبقى</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {r.topPatients.length === 0 ? (
//                           <tr><td colSpan={6} style={{textAlign:"center",padding:"32px",color:"#94a3b8"}}>لا توجد بيانات</td></tr>
//                         ) : (
//                           r.topPatients.map((tp, i) => {
//                             const rankColors = ["#f59e0b","#94a3b8","#b45309","#64748b"];
//                             const rc = rankColors[Math.min(i,3)];
//                             return (
//                               <tr key={tp.patientID}>
//                                 <td>
//                                   <div className="top-rank" style={{background:`${rc}20`,color:rc}}>
//                                     {i < 3 ? <i className={`fas fa-${i===0?"crown":i===1?"medal":"award"}`} style={{fontSize:11}} /> : i+1}
//                                   </div>
//                                 </td>
//                                 <td>
//                                   <div style={{fontWeight:600,fontSize:13,color:"#334155"}}>{tp.patientName}</div>
//                                 </td>
//                                 <td style={{textAlign:"center"}}>{tp.invoiceCount}</td>
//                                 <td style={{fontWeight:600}}>{fmt(tp.totalInvoiced)}</td>
//                                 <td style={{color:"#059669",fontWeight:600}}>{fmt(tp.totalPaid)}</td>
//                                 <td style={{color:tp.totalRemaining>0?"#dc2626":"#16a34a",fontWeight:600}}>
//                                   {fmt(tp.totalRemaining)}
//                                 </td>
//                               </tr>
//                             );
//                           })
//                         )}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </>
//         )}

//         {/* No data */}
//         {submitted && !loading && !error && !r && (
//           <div className="section-card">
//             <div style={{textAlign:"center",padding:"64px 20px",color:"#94a3b8"}}>
//               <i className="fas fa-chart-simple" style={{fontSize:48,display:"block",marginBottom:16,color:"#e2e8f0"}} />
//               <p style={{fontSize:15,fontWeight:600,color:"#64748b"}}>لا توجد بيانات للفترة المحددة</p>
//               <p style={{fontSize:13}}>جرب تغيير السنة أو الشهر أو الفرع</p>
//             </div>
//           </div>
//         )}
//       </div>
//     </>
//   );
// }
 
import { useState, useMemo } from "react";
import { useQuery, gql } from "@apollo/client";
import React from "react";
import { GET_ALL_BRANCHES } from "../../branch/branchQueries";

import PermissionGuard from "../../Login/auth/PermissionGuard"
import { Permissions } from "../../Login/auth/permissions";

// 1. كويري جلب قائمة الفروع بالكامل
 

const GET_REVENUE = gql`
  query GetRevenueReport($year: Int!, $month: Int, $branchId: Int) {
    revenueReport(year: $year, month: $month, branchId: $branchId) {
      kpi {
        totalInvoices
        totalInvoiced
        totalCollected
        totalDiscount
        totalRemaining
        uniquePatients
        prevTotalInvoiced
        prevTotalCollected
      }
      paymentMethods { paymentMethod transactionCount totalAmount }
      periodDetails  { periodLabel periodDate invoiceCount totalInvoiced totalCollected totalDiscount totalRemaining }
      topPatients    { patientID patientName invoiceCount totalInvoiced totalPaid totalRemaining }
      collectionRate
      growthRate
      collectionGrowthRate
    }
  }
`;

const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو",
                 "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

const PAYMENT_ICONS: Record<string,string> = {
  Cash:"fa-money-bill-wave", Card:"fa-credit-card",
  Transfer:"fa-building-columns", "غير محدد":"fa-question-circle",
};
const PAYMENT_COLORS = ["#3b82f6","#10b981","#f59e0b","#8b5cf6","#ef4444"];

function fmt(n: number) {
  return n.toLocaleString("ar-EG",{minimumFractionDigits:2,maximumFractionDigits:2});
}
function fmtInt(n: number) {
  return n.toLocaleString("ar-EG");
}

interface Kpi {
  totalInvoices:number; totalInvoiced:number; totalCollected:number;
  totalDiscount:number; totalRemaining:number; uniquePatients:number;
  prevTotalInvoiced:number; prevTotalCollected:number;
}
interface PayMethod { paymentMethod:string; transactionCount:number; totalAmount:number; }
interface Period    { periodLabel:number; periodDate?:string; invoiceCount:number;
                     totalInvoiced:number; totalCollected:number; totalDiscount:number; totalRemaining:number; }
interface TopPat    { patientID:number; patientName:string; invoiceCount:number;
                     totalInvoiced:number; totalPaid:number; totalRemaining:number; }
interface RevenueData {
  kpi:Kpi; paymentMethods:PayMethod[]; periodDetails:Period[];
  topPatients:TopPat[]; collectionRate:number; growthRate:number; collectionGrowthRate:number;
}

interface Branch {
  branchID: number;
  branchName: string;
}

function GrowthBadge({ val }: { val: number }) {
  const up = val >= 0;
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap:3,
      fontSize:12, fontWeight:700, padding:"2px 8px", borderRadius:20,
      background: up ? "#dcfce7" : "#fee2e2",
      color:       up ? "#15803d" : "#b91c1c",
    }}>
      <i className={`fas fa-arrow-${up?"up":"down"}`} style={{fontSize:10}} />
      {Math.abs(val).toFixed(1)}%
    </span>
  );
}

function MiniBar({ value, max, color }: { value:number; max:number; color:string }) {
  const pct = max > 0 ? Math.min((value/max)*100, 100) : 0;
  return (
    <div style={{ background:"#f1f5f9", borderRadius:4, height:6, width:"100%", overflow:"hidden" }}>
      <div style={{ width:`${pct}%`, height:"100%", background:color, borderRadius:4, transition:"width .4s" }} />
    </div>
  );
}

export default function RevenueReportPage() {
  const currentYear  = new Date().getFullYear();

  const [year,      setYear]     = useState(currentYear);
  const [month,     setMonth]    = useState<number|"">("");
  const [branchId,  setBranchId] = useState<number|"">("");
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState<"chart"|"table">("chart");

  // 2. جلب قائمة الفروع لتغذية الـ Dropdown
  const { data: branchesData } = useQuery<{ allBranchesList: Branch[] }>(GET_ALL_BRANCHES);

  // 3. كويري تقرير الإيرادات
  const { data, loading, error } = useQuery<{ revenueReport: RevenueData }>(
    GET_REVENUE,
    {
      variables:{ year, month: month||null, branchId: branchId||null },
      skip: !submitted,
      fetchPolicy:"cache-and-network",
    }
  );

  const r = data?.revenueReport;

  // Bar chart dimensions
  const chartH   = 200;
  const chartW   = 560;
  const barGap   = 6;
  const periods  = r?.periodDetails ?? [];
  const maxVal   = useMemo(() => Math.max(...periods.map(p=>p.totalInvoiced), 1), [periods]);
  const barW     = periods.length > 0 ? Math.max(8, (chartW - barGap*(periods.length+1)) / periods.length) : 20;

  const pmTotal = useMemo(
    () => (r?.paymentMethods ?? []).reduce((s,m) => s+m.totalAmount, 0),
    [r]
  );

  return (
      <PermissionGuard permission={Permissions.RevenueReports.View}>

    <>
      <style>{`
        .rev-page { background:#f0f4f8; min-height:100vh; padding:24px; font-family:'Segoe UI',Tahoma,Arial,sans-serif; direction:rtl; }
        .rev-header { background:linear-gradient(135deg,#064e3b 0%,#059669 100%); border-radius:16px; padding:28px 32px; margin-bottom:22px; color:#fff; position:relative; overflow:hidden; }
        .rev-header::after  { content:''; position:absolute; top:-50px; left:-50px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,.05); pointer-events:none; }
        .rev-header::before { content:''; position:absolute; bottom:-60px; right:40px; width:260px; height:260px; border-radius:50%; background:rgba(255,255,255,.04); pointer-events:none; }
        .rev-header h4 { font-size:22px; font-weight:700; margin:0 0 4px; }
        .rev-header p  { font-size:13px; margin:0; opacity:.75; }
        .filter-card { background:#fff; border-radius:14px; padding:20px 24px; margin-bottom:20px; box-shadow:0 1px 6px rgba(0,0,0,.07); border:1px solid #e8edf2; }
        .filter-card .form-label { font-size:12px; font-weight:600; color:#64748b; margin-bottom:6px; display:block; }
        .filter-card .form-control,
        .filter-card .form-select { border-radius:10px; border:1.5px solid #e2e8f0; font-size:14px; padding:9px 14px; width:100%; transition:border-color .2s,box-shadow .2s; outline:none; }
        .filter-card .form-control:focus,
        .filter-card .form-select:focus { border-color:#059669; box-shadow:0 0 0 3px rgba(5,150,105,.12); }
        .btn-search { background:linear-gradient(135deg,#059669,#047857); color:#fff; border:none; border-radius:10px; padding:10px 28px; font-size:14px; font-weight:600; cursor:pointer; transition:all .2s; }
        .btn-search:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 4px 16px rgba(5,150,105,.35); }
        .btn-search:disabled { opacity:.55; cursor:not-allowed; }
        .btn-reset { background:#f1f5f9; color:#475569; border:1.5px solid #e2e8f0; border-radius:10px; padding:10px 16px; font-size:14px; cursor:pointer; transition:all .2s; }
        .btn-reset:hover { background:#e2e8f0; }
        .kpi-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:14px; margin-bottom:20px; }
        .kpi-card { background:#fff; border-radius:14px; padding:18px 20px; border:1px solid #e8edf2; box-shadow:0 1px 6px rgba(0,0,0,.06); }
        .kpi-top  { display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; }
        .kpi-icon { width:44px; height:44px; border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; }
        .kpi-icon.green  { background:#ecfdf5; color:#059669; }
        .kpi-icon.blue   { background:#eff6ff; color:#2563eb; }
        .kpi-icon.yellow { background:#fefce8; color:#ca8a04; }
        .kpi-icon.red    { background:#fff1f2; color:#dc2626; }
        .kpi-icon.purple { background:#f5f3ff; color:#7c3aed; }
        .kpi-icon.teal   { background:#f0fdfa; color:#0d9488; }
        .kpi-val  { font-size:21px; font-weight:700; color:#1e293b; line-height:1.1; }
        .kpi-label { font-size:12px; color:#94a3b8; margin-top:3px; }
        .kpi-growth { margin-top:8px; display:flex; align-items:center; gap:6px; font-size:12px; color:#64748b; }
        .section-card { background:#fff; border-radius:14px; border:1px solid #e8edf2; box-shadow:0 1px 6px rgba(0,0,0,.06); margin-bottom:20px; overflow:hidden; }
        .section-head { padding:14px 20px; border-bottom:1px solid #f1f5f9; display:flex; align-items:center; gap:10px; }
        .section-head h6 { margin:0; font-size:14px; font-weight:600; color:#334155; }
        .tab-btns { display:flex; gap:4px; background:#f8fafc; border-radius:8px; padding:3px; }
        .tab-btn { padding:5px 16px; border-radius:6px; border:none; background:transparent; font-size:13px; font-weight:500; color:#64748b; cursor:pointer; transition:all .15s; }
        .tab-btn.active { background:#fff; color:#059669; box-shadow:0 1px 4px rgba(0,0,0,.08); }
        .chart-area { padding:20px 20px 10px; overflow-x:auto; }
        .table-area { overflow-x:auto; }
        .rev-table { width:100%; border-collapse:collapse; font-size:13px; }
        .rev-table thead th { padding:11px 14px; text-align:right; font-size:12px; font-weight:600; color:#64748b; background:#f8fafc; border-bottom:2px solid #e8edf2; white-space:nowrap; }
        .rev-table tbody tr { border-bottom:1px solid #f1f5f9; }
        .rev-table tbody tr:hover { background:#f8fafd; }
        .rev-table td { padding:11px 14px; color:#334155; vertical-align:middle; }
        .pm-list { padding:16px 20px; display:flex; flex-direction:column; gap:14px; }
        .pm-row  { display:flex; align-items:center; gap:14px; }
        .pm-icon { width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0; }
        .pm-info { flex:1; min-width:0; }
        .pm-name { font-size:13px; font-weight:600; color:#334155; }
        .pm-sub  { font-size:12px; color:#94a3b8; margin-top:1px; }
        .pm-amt  { font-size:14px; font-weight:700; color:#1e293b; white-space:nowrap; }
        .pm-pct  { font-size:12px; color:#94a3b8; text-align:left; min-width:36px; }
        .top-rank { width:26px; height:26px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; flex-shrink:0; }
        .skeleton { background:linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%); background-size:200% 100%; border-radius:6px; animation:shimmer 1.4s infinite; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>

      <div className="rev-page">

        {/* Header */}
        <div className="rev-header">
          <div className="d-flex align-items-center gap-3">
            <div style={{ background:"rgba(255,255,255,.18)", borderRadius:12, width:50, height:50, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>
              <i className="fas fa-chart-line" />
            </div>
            <div>
              <h4>تقرير الإيرادات</h4>
              <p>تحليل مالى شامل للإيرادات والمتحصلات مع المقارنة بالفترة السابقة</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-card">
          <div className="row g-3 align-items-end">
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-calendar me-1" />السنة</label>
              <select className="form-select" value={year} onChange={e => { setYear(+e.target.value); setSubmitted(false); }}>
                {Array.from({length:5},(_,i)=>currentYear-i).map(y=>(
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-calendar-days me-1" />الشهر</label>
              <select className="form-select" value={month} onChange={e => { setMonth(e.target.value ? +e.target.value : ""); setSubmitted(false); }}>
                <option value="">كل السنة</option>
                {MONTHS.map((m,i)=>(
                  <option key={i+1} value={i+1}>{m}</option>
                ))}
              </select>
            </div>

            {/* 4. استبدال حقل رقم الفرع بـ Dropdown (select) ذكي يقرأ من السيستم */}
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-code-branch me-1" />الفرع</label>
              <select 
                className="form-select" 
                value={branchId} 
                onChange={e => { setBranchId(e.target.value ? +e.target.value : ""); setSubmitted(false); }}
              >
                <option value="">كل الفروع</option>
                {branchesData?.allBranchesList.map(b => (
                  <option key={b.branchID} value={b.branchID}>
                    {b.branchName}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-3">
              <div className="d-flex gap-2">
                <button className="btn-search flex-fill" onClick={() => setSubmitted(true)} disabled={loading}>
                  {loading
                    ? <><i className="fas fa-spinner fa-spin me-2" />جارى التحميل</>
                    : <><i className="fas fa-magnifying-glass-chart me-2" />عرض التقرير</>
                  }
                </button>
                <button className="btn-reset" onClick={() => { setYear(currentYear); setMonth(""); setBranchId(""); setSubmitted(false); }} title="إعادة تعيين">
                  <i className="fas fa-rotate-left" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{borderRadius:12}}>
            <i className="fas fa-triangle-exclamation fa-lg" />
            <span>حدث خطأ: {error.message}</span>
          </div>
        )}

        {/* Skeleton */}
        {loading && (
          <div className="kpi-grid">
            {Array.from({length:6}).map((_,i)=>(
              <div className="kpi-card" key={i}>
                <div className="skeleton" style={{height:44,width:44,borderRadius:11,marginBottom:12}} />
                <div className="skeleton" style={{height:24,width:"70%",marginBottom:6}} />
                <div className="skeleton" style={{height:12,width:"50%"}} />
              </div>
            ))}
          </div>
        )}


        {r && !loading && (
          <>
            <div className="kpi-grid">
              {[
                { label:"إجمالى الفواتير",  val:r.kpi.totalInvoiced,  icon:"fa-file-invoice-dollar", color:"green",
                  growth:r.growthRate, prevLabel:"مقارنة بالفترة السابقة" },
                { label:"إجمالى المحصل",    val:r.kpi.totalCollected, icon:"fa-circle-check",         color:"blue",
                  growth:r.collectionGrowthRate, prevLabel:"مقارنة بالفترة السابقة" },
                { label:"إجمالى الخصومات", val:r.kpi.totalDiscount,  icon:"fa-tags",                 color:"yellow",
                  growth:null, prevLabel:null },
                { label:"إجمالى المتبقى",   val:r.kpi.totalRemaining, icon:"fa-hourglass-half",        color:"red",
                  growth:null, prevLabel:null },
                { label:"نسبة التحصيل",    val:r.collectionRate,     icon:"fa-percent",              color:"purple",
                  growth:null, prevLabel:null, isMoney:false, suffix:"%" },
                { label:"مرضى فريدون",     val:r.kpi.uniquePatients, icon:"fa-users",                color:"teal",
                  growth:null, prevLabel:null, isCount:true },
              ].map(kpi => (
                <div className="kpi-card" key={kpi.label}>
                  <div className="kpi-top">
                    <div>
                      <div className="kpi-val">
                        {kpi.isCount  ? fmtInt(kpi.val as number)
                       : kpi.isMoney===false ? `${(kpi.val as number).toFixed(1)}${kpi.suffix??""}`
                       : fmt(kpi.val as number)}
                      </div>
                      <div className="kpi-label">{kpi.label}</div>
                    </div>
                    <div className={`kpi-icon ${kpi.color}`}>
                      <i className={`fas ${kpi.icon}`} />
                    </div>
                  </div>
                  {kpi.growth !== null && (
                    <div className="kpi-growth">
                      <GrowthBadge val={kpi.growth!} />
                      <span>{kpi.prevLabel}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Chart + Table */}
            <div className="section-card">
              <div className="section-head">
                <i className="fas fa-chart-bar" style={{color:"#059669"}} />
                <h6>
                  {month ? `تفاصيل شهر ${MONTHS[(month as number)-1]} ${year}` : `التفاصيل الشهرية لسنة ${year}`}
                </h6>
                <div className="tab-btns" style={{marginRight:"auto"}}>
                  {(["chart","table"] as const).map(t => (
                    <button key={t} className={`tab-btn${activeTab===t?" active":""}`} onClick={() => setActiveTab(t)}>
                      <i className={`fas fa-${t==="chart"?"chart-bar":"table"} me-1`} />
                      {t==="chart" ? "رسم بيانى" : "جدول"}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === "chart" && (
                <div className="chart-area">
                  {periods.length === 0 ? (
                    <div style={{textAlign:"center",padding:"48px 0",color:"#94a3b8"}}>
                      <i className="fas fa-chart-simple" style={{fontSize:40,marginBottom:12,display:"block",color:"#e2e8f0"}} />
                      <p style={{fontSize:13}}>لا توجد بيانات للرسم البيانى</p>
                    </div>
                  ) : (
                    <svg viewBox={`0 0 ${chartW} ${chartH+40}`} style={{width:"100%",minWidth:320,height:"auto"}}>
                      {/* Grid lines */}
                      {[0,.25,.5,.75,1].map(t => {
                        const y = chartH - t*chartH;
                        return (
                          <g key={t}>
                            <line x1={0} y1={y} x2={chartW} y2={y} stroke="#f1f5f9" strokeWidth={1} />
                            <text x={chartW-2} y={y-3} fontSize={9} fill="#94a3b8" textAnchor="end">
                              {fmt(maxVal * t)}
                            </text>
                          </g>
                        );
                      })}
                      {periods.map((p, i) => {
                        const x      = barGap + i*(barW+barGap);
                        const hInv   = (p.totalInvoiced / maxVal)  * chartH;
                        const hColl  = (p.totalCollected / maxVal) * chartH;
                        const w2     = barW * 0.44;
                        const label  = month ? `${p.periodLabel}` : MONTHS[(p.periodLabel??1)-1]?.slice(0,3);
                        return (
                          <g key={i}>
                            {/* Invoiced bar */}
                            <rect x={x} y={chartH-hInv} width={w2} height={hInv}
                              fill="#a7f3d0" rx={3}
                              style={{transition:"height .4s,y .4s"}} />
                            {/* Collected bar */}
                            <rect x={x+w2+2} y={chartH-hColl} width={w2} height={hColl}
                              fill="#059669" rx={3}
                              style={{transition:"height .4s,y .4s"}} />
                            <text x={x+barW/2} y={chartH+14} fontSize={9} textAnchor="middle" fill="#94a3b8">{label}</text>
                          </g>
                        );
                      })}
                      {/* Legend */}
                      <rect x={8} y={chartH+24} width={10} height={10} fill="#a7f3d0" rx={2} />
                      <text x={22} y={chartH+33} fontSize={10} fill="#64748b">إجمالى الفواتير</text>
                      <rect x={110} y={chartH+24} width={10} height={10} fill="#059669" rx={2} />
                      <text x={124} y={chartH+33} fontSize={10} fill="#64748b">المحصل</text>
                    </svg>
                  )}
                </div>
              )}

              {activeTab === "table" && (
                <div className="table-area">
                  <table className="rev-table">
                    <thead>
                      <tr>
                        <th>{month ? "اليوم" : "الشهر"}</th>
                        <th>عدد الفواتير</th>
                        <th>إجمالى الفواتير</th>
                        <th>المحصل</th>
                        <th>الخصومات</th>
                        <th>المتبقى</th>
                        <th>نسبة التحصيل</th>
                      </tr>
                    </thead>
                    <tbody>
                      {periods.length === 0 ? (
                        <tr><td colSpan={7} style={{textAlign:"center",padding:"32px",color:"#94a3b8"}}>لا توجد بيانات</td></tr>
                      ) : (
                        periods.map((p, i) => {
                          const rate = p.totalInvoiced > 0 ? (p.totalCollected/p.totalInvoiced*100).toFixed(1) : "0.0";
                          const label = month ? `يوم ${p.periodLabel}` : MONTHS[(p.periodLabel??1)-1];
                          return (
                            <tr key={i}>
                              <td style={{fontWeight:600,color:"#059669"}}>{label}</td>
                              <td>{fmtInt(p.invoiceCount)}</td>
                              <td style={{fontWeight:600}}>{fmt(p.totalInvoiced)}</td>
                              <td style={{color:"#059669",fontWeight:600}}>{fmt(p.totalCollected)}</td>
                              <td style={{color:"#ca8a04"}}>{fmt(p.totalDiscount)}</td>
                              <td style={{color:p.totalRemaining>0?"#dc2626":"#16a34a",fontWeight:600}}>{fmt(p.totalRemaining)}</td>
                              <td>
                                <div style={{display:"flex",alignItems:"center",gap:8}}>
                                  <MiniBar value={p.totalCollected} max={p.totalInvoiced} color="#059669" />
                                  <span style={{fontSize:12,color:"#64748b",minWidth:38}}>{rate}%</span>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Bottom Row: Payment Methods + Top Patients */}
            <div className="row g-4">

              {/* Payment Methods */}
              <div className="col-12 col-md-5">
                <div className="section-card h-100">
                  <div className="section-head">
                    <i className="fas fa-wallet" style={{color:"#059669"}} />
                    <h6>طرق الدفع</h6>
                  </div>
                  <div className="pm-list">
                    {r.paymentMethods.length === 0 ? (
                      <div style={{textAlign:"center",padding:"32px 0",color:"#94a3b8",fontSize:13}}>لا توجد بيانات</div>
                    ) : (
                      r.paymentMethods.map((pm, i) => {
                        const pct = pmTotal > 0 ? ((pm.totalAmount/pmTotal)*100).toFixed(1) : "0.0";
                        const col = PAYMENT_COLORS[i % PAYMENT_COLORS.length];
                        return (
                          <div className="pm-row" key={pm.paymentMethod}>
                            <div className="pm-icon" style={{background:`${col}1a`,color:col}}>
                              <i className={`fas ${PAYMENT_ICONS[pm.paymentMethod]??PAYMENT_ICONS["غير محدد"]}`} />
                            </div>
                            <div className="pm-info">
                              <div className="pm-name">{pm.paymentMethod}</div>
                              <div style={{marginTop:4}}>
                                <MiniBar value={pm.totalAmount} max={pmTotal} color={col} />
                              </div>
                              <div className="pm-sub">{fmtInt(pm.transactionCount)} معاملة</div>
                            </div>
                            <div style={{textAlign:"left"}}>
                              <div className="pm-amt">{fmt(pm.totalAmount)}</div>
                              <div className="pm-pct">{pct}%</div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Top Patients */}
              <div className="col-12 col-md-7">
                <div className="section-card h-100">
                  <div className="section-head">
                    <i className="fas fa-trophy" style={{color:"#f59e0b"}} />
                    <h6>أعلى 10 مرضى إيراداً</h6>
                  </div>
                  <div style={{overflowX:"auto"}}>
                    <table className="rev-table">
                      <thead>
                        <tr>
                          <th style={{width:40}}>#</th>
                          <th>المريض</th>
                          <th>فواتير</th>
                          <th>إجمالى</th>
                          <th>مدفوع</th>
                          <th>متبقى</th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.topPatients.length === 0 ? (
                          <tr><td colSpan={6} style={{textAlign:"center",padding:"32px",color:"#94a3b8"}}>لا توجد بيانات</td></tr>
                        ) : (
                          r.topPatients.map((tp, i) => {
                            const rankColors = ["#f59e0b","#94a3b8","#b45309","#64748b"];
                            const rc = rankColors[Math.min(i,3)];
                            return (
                              <tr key={tp.patientID}>
                                <td>
                                  <div className="top-rank" style={{background:`${rc}20`,color:rc}}>
                                    {i < 3 ? <i className={`fas fa-${i===0?"crown":i===1?"medal":"award"}`} style={{fontSize:11}} /> : i+1}
                                  </div>
                                </td>
                                <td>
                                  <div style={{fontWeight:600,fontSize:13,color:"#334155"}}>{tp.patientName}</div>
                                </td>
                                <td style={{textAlign:"center"}}>{tp.invoiceCount}</td>
                                <td style={{fontWeight:600}}>{fmt(tp.totalInvoiced)}</td>
                                <td style={{color:"#059669",fontWeight:600}}>{fmt(tp.totalPaid)}</td>
                                <td style={{color:tp.totalRemaining>0?"#dc2626":"#16a34a",fontWeight:600}}>
                                  {fmt(tp.totalRemaining)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* No data */}
        {submitted && !loading && !error && !r && (
          <div className="section-card">
            <div style={{textAlign:"center",padding:"64px 20px",color:"#94a3b8"}}>
              <i className="fas fa-chart-simple" style={{fontSize:48,display:"block",marginBottom:16,color:"#e2e8f0"}} />
              <p style={{fontSize:15,fontWeight:600,color:"#64748b"}}>لا توجد بيانات للفترة المحددة</p>
              <p style={{fontSize:13}}>جرب تغيير السنة أو الشهر أو الفرع</p>
            </div>
          </div>
        )}
      </div>
    </>   
     </PermissionGuard>


  );
}