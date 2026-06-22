import { useState, useMemo } from "react";
import { useQuery, gql } from "@apollo/client";
import React from "react";
import { GET_ALL_BRANCHES } from "../branch/branchQueries";
import PermissionGuard from "../Login/auth/PermissionGuard";
import { Permissions } from "../Login/auth/permissions";

const GET_DEBT = gql`
  query GetDebtReport($status: String, $branchId: Int, $fromDate: DateTime, $toDate: DateTime) {
    debtReport(status: $status, branchId: $branchId, fromDate: $fromDate, toDate: $toDate) {
      totalDebtors
      totalInvoices
      totalRemainingAmount
      totalUnpaidAmount
      totalPartialAmount
      totalOverdueCount
      totalOverdueAmount
      debtors {
        patientID
        patientName
        phoneNumber
        branchID
        invoiceCount
        totalRemaining
        totalPaid
        totalInvoiced
        overdueCount
        maxOverdueDays
        worstStatus
        invoices {
          invoiceID
          invoiceDate
          dueDate
          totalAmount
          discountAmount
          paidAmount
          remainingAmount
          status
          isOverdue
          overdueDays
          servicesDescription
          notes
        }
      }
    }
  }
`;

interface DebtInvoice {
  invoiceID: number; invoiceDate: string; dueDate: string;
  totalAmount: number; discountAmount: number; paidAmount: number;
  remainingAmount: number; status: string; isOverdue: boolean;
  overdueDays: number; servicesDescription: string | null; notes: string | null;
}
interface DebtorSummary {
  patientID: number; patientName: string; phoneNumber: string | null;
  branchID: number | null; invoiceCount: number; totalRemaining: number;
  totalPaid: number; totalInvoiced: number; overdueCount: number;
  maxOverdueDays: number; worstStatus: string; invoices: DebtInvoice[];
}
interface DebtReport {
  totalDebtors: number; totalInvoices: number; totalRemainingAmount: number;
  totalUnpaidAmount: number; totalPartialAmount: number;
  totalOverdueCount: number; totalOverdueAmount: number;
  debtors: DebtorSummary[];
}
 const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

function fmt(n: number) {
  return n.toLocaleString("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });
}

function RiskBadge({ days, overdueCount }: { days: number; overdueCount: number }) {
  if (overdueCount === 0) return <span style={{ background: "#f0fdf4", color: "#15803d", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}>عادى</span>;
  if (days > 90)          return <span style={{ background: "#fee2e2", color: "#991b1b", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}><i className="fas fa-fire me-1" style={{ fontSize: 10 }} />حرج</span>;
  if (days > 30)          return <span style={{ background: "#fef3c7", color: "#92400e", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}><i className="fas fa-triangle-exclamation me-1" style={{ fontSize: 10 }} />مرتفع</span>;
  return                         <span style={{ background: "#fff7ed", color: "#c2410c", borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}><i className="fas fa-clock me-1" style={{ fontSize: 10 }} />متأخر</span>;
}

function StatusPill({ status }: { status: string }) {
 const statusMap: Record<string, {bg:string; color:string; icon:string; label:string}> = {
  Unpaid:       { bg: "#fee2e2", color: "#b91c1c", icon: "fa-circle-xmark",       label: "غير مسدد"      },
  PartiallyPaid:{ bg: "#fef9c3", color: "#92400e", icon: "fa-circle-half-stroke",  label: "مسدد جزئياً"  },
  Overdue:      { bg: "#fff1f2", color: "#e11d48", icon: "fa-clock",              label: "متأخر"         },
};
const cfg = statusMap[status] ?? { bg: "#f1f5f9", color: "#64748b", icon: "fa-circle", label: status };

  return (
    <span style={{ background: cfg.bg, color: cfg.color, borderRadius: 20, padding: "3px 11px", fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
      <i className={`fas ${cfg.icon}`} style={{ fontSize: 10 }} />{cfg.label}
    </span>
  );
}

function ProgressBar({ paid, total }: { paid: number; total: number }) {
  const pct = total > 0 ? Math.min((paid / total) * 100, 100) : 0;
  const color = pct >= 75 ? "#16a34a" : pct >= 40 ? "#f59e0b" : "#dc2626";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, background: "#f1f5f9", borderRadius: 6, height: 7, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 6, transition: "width .4s" }} />
      </div>
      <span style={{ fontSize: 11, color: "#64748b", minWidth: 32 }}>{pct.toFixed(0)}%</span>
    </div>
  );
}

export default function DebtReportPage() {
  const [status,    setStatus]    = useState("all");
  const [branchId,  setBranchId]  = useState("");
  const [fromDate,  setFromDate]  = useState("");
  const [toDate,    setToDate]    = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [expanded,  setExpanded]  = useState<number | null>(null);
  const [page,      setPage]      = useState(1);
  const [pageSize,  setPageSize]  = useState(10);
  const [search,    setSearch]    = useState("");
  const [sortBy,    setSortBy]    = useState<"remaining" | "overdue" | "name">("remaining");
const { data: branchesQueryData, loading: branchesLoading } = useQuery(GET_ALL_BRANCHES, {
    fetchPolicy: "cache-first",
  });
    const { data, loading, error } = useQuery<{ debtReport: DebtReport }>(GET_DEBT, {
    variables: {
      status:   status === "all" ? null : status,
      branchId: branchId ? +branchId : null,
      fromDate: fromDate ? new Date(fromDate).toISOString() : null,
      toDate:   toDate   ? new Date(toDate).toISOString() : null,
    },
    skip: !submitted,
    fetchPolicy: "cache-and-network",
  });

  const r = data?.debtReport;

  const filteredDebtors = useMemo(() => {
    if (!r) return [];
    let list = [...r.debtors];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(d => d.patientName.toLowerCase().includes(q) || d.phoneNumber?.includes(q));
    }
    if (sortBy === "remaining") list.sort((a, b) => b.totalRemaining - a.totalRemaining);
    if (sortBy === "overdue")   list.sort((a, b) => b.maxOverdueDays - a.maxOverdueDays);
    if (sortBy === "name")      list.sort((a, b) => a.patientName.localeCompare(b.patientName, "ar"));
    return list;
  }, [r, search, sortBy]);

  const totalPages = Math.ceil(filteredDebtors.length / pageSize);
  const paginated  = filteredDebtors.slice((page - 1) * pageSize, page * pageSize);

  function doSearch() { setSubmitted(true); setPage(1); setExpanded(null); }
  function doReset()  { setStatus("all"); setBranchId(""); setFromDate(""); setToDate(""); setSearch(""); setSubmitted(false); setPage(1); setExpanded(null); }

  return (
      <PermissionGuard permission={Permissions.DebtReports.View}>

    <>
      <style>{`
        .debt-page { background: #f4f6f9; min-height: 100vh; padding: 24px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; direction: rtl; }
        .debt-header { background: linear-gradient(135deg, #7c2d12 0%, #dc2626 100%); border-radius: 16px; padding: 28px 32px; margin-bottom: 22px; color: #fff; position: relative; overflow: hidden; }
        .debt-header::after  { content:''; position:absolute; top:-50px; left:-50px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,.05); pointer-events:none; }
        .debt-header::before { content:''; position:absolute; bottom:-60px; right:40px; width:260px; height:260px; border-radius:50%; background:rgba(255,255,255,.04); pointer-events:none; }
        .debt-header h4 { font-size: 22px; font-weight: 700; margin: 0 0 4px; }
        .debt-header p  { font-size: 13px; margin: 0; opacity: .75; }
        .filter-card { background: #fff; border-radius: 14px; padding: 20px 24px; margin-bottom: 20px; box-shadow: 0 1px 6px rgba(0,0,0,.07); border: 1px solid #e8edf2; }
        .filter-card .form-label { font-size: 12px; font-weight: 600; color: #64748b; margin-bottom: 6px; display: block; }
        .filter-card .form-control,
        .filter-card .form-select { border-radius: 10px; border: 1.5px solid #e2e8f0; font-size: 14px; padding: 9px 14px; width: 100%; outline: none; transition: border-color .2s, box-shadow .2s; }
        .filter-card .form-control:focus,
        .filter-card .form-select:focus { border-color: #dc2626; box-shadow: 0 0 0 3px rgba(220,38,38,.1); }
        .btn-search { background: linear-gradient(135deg, #dc2626, #b91c1c); color: #fff; border: none; border-radius: 10px; padding: 10px 28px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s; }
        .btn-search:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(220,38,38,.35); }
        .btn-search:disabled { opacity: .55; cursor: not-allowed; }
        .btn-reset { background: #f1f5f9; color: #475569; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 10px 16px; font-size: 14px; cursor: pointer; transition: all .2s; }
        .btn-reset:hover { background: #e2e8f0; }
        .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(155px, 1fr)); gap: 14px; margin-bottom: 20px; }
        .kpi-card { background: #fff; border-radius: 14px; padding: 16px 18px; border: 1px solid #e8edf2; box-shadow: 0 1px 6px rgba(0,0,0,.06); display: flex; align-items: center; gap: 14px; }
        .kpi-icon { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 19px; flex-shrink: 0; }
        .kpi-icon.red    { background: #fff1f2; color: #dc2626; }
        .kpi-icon.orange { background: #fff7ed; color: #ea580c; }
        .kpi-icon.yellow { background: #fefce8; color: #ca8a04; }
        .kpi-icon.blue   { background: #eff6ff; color: #2563eb; }
        .kpi-icon.purple { background: #f5f3ff; color: #7c3aed; }
        .kpi-icon.rose   { background: #fff1f2; color: #e11d48; }
        .kpi-val   { font-size: 19px; font-weight: 700; color: #1e293b; line-height: 1.15; }
        .kpi-label { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }
        .table-card { background: #fff; border-radius: 14px; box-shadow: 0 1px 6px rgba(0,0,0,.07); border: 1px solid #e8edf2; overflow: hidden; }
        .toolbar { padding: 14px 20px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .search-wrap { position: relative; }
        .search-wrap input { border-radius: 9px; border: 1.5px solid #e2e8f0; padding: 8px 14px 8px 36px; font-size: 13px; outline: none; transition: border-color .2s; min-width: 200px; }
        .search-wrap input:focus { border-color: #dc2626; }
        .search-wrap i { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 13px; }
        .toolbar select { border-radius: 9px; border: 1.5px solid #e2e8f0; padding: 8px 12px; font-size: 13px; color: #475569; outline: none; }
        .debt-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .debt-table thead th { padding: 12px 14px; text-align: right; font-size: 12px; font-weight: 600; color: #64748b; background: #f8fafc; border-bottom: 2px solid #e8edf2; white-space: nowrap; }
        .debt-table tbody tr.debtor-row { border-bottom: 1px solid #f1f5f9; transition: background .15s; cursor: pointer; }
        .debt-table tbody tr.debtor-row:hover { background: #fef7f7; }
        .debt-table tbody tr.debtor-row.expanded-row { background: #fff8f8; border-bottom: none; }
        .debt-table td { padding: 13px 14px; vertical-align: middle; color: #334155; }
        .expand-detail { background: #fafafa; border-bottom: 2px solid #fecaca; }
        .detail-inner  { padding: 0 16px 16px; }
        .inner-table   { width: 100%; border-collapse: collapse; font-size: 12.5px; border-radius: 10px; overflow: hidden; }
        .inner-table thead th { padding: 9px 12px; background: #f1f5f9; text-align: right; font-size: 11.5px; font-weight: 600; color: #64748b; }
        .inner-table tbody tr { border-bottom: 1px solid #f1f5f9; }
        .inner-table tbody tr:hover { background: #f8fafc; }
        .inner-table td { padding: 9px 12px; color: #475569; vertical-align: middle; }
        .patient-cell { display: flex; align-items: center; gap: 10px; }
        .avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #fecaca, #fca5a5); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: #991b1b; flex-shrink: 0; }
        .avatar-sm { width: 28px; height: 28px; border-radius: 50%; background: #f1f5f9; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #64748b; flex-shrink: 0; }
        .p-name { font-size: 13.5px; font-weight: 600; color: #1e293b; }
        .p-phone { font-size: 12px; color: #94a3b8; margin-top: 1px; }
        .overdue-tag { background: #fee2e2; color: #b91c1c; border-radius: 5px; font-size: 10px; font-weight: 700; padding: 2px 7px; }
        .expand-icon { transition: transform .25s; display: inline-flex; }
        .expand-icon.open { transform: rotate(180deg); }
        .pg-bar { padding: 13px 20px; border-top: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
        .pg-info { font-size: 13px; color: #94a3b8; }
        .pg-btns { display: flex; gap: 3px; }
        .pg-btn  { width: 32px; height: 32px; border-radius: 7px; border: 1.5px solid #e2e8f0; background: #fff; color: #475569; font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .15s; }
        .pg-btn:hover:not(:disabled) { background: #fff1f2; border-color: #fca5a5; color: #dc2626; }
        .pg-btn.active { background: #dc2626; border-color: #dc2626; color: #fff; }
        .pg-btn:disabled { opacity: .4; cursor: not-allowed; }
        .pg-size { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #64748b; }
        .pg-size select { border-radius: 8px; border: 1.5px solid #e2e8f0; padding: 5px 10px; font-size: 13px; color: #475569; }
        .empty-state { text-align: center; padding: 64px 20px; color: #94a3b8; }
        .empty-state i { font-size: 48px; margin-bottom: 16px; display: block; color: #fca5a5; }
        .skeleton { background: linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%); background-size:200% 100%; border-radius:6px; animation:shimmer 1.4s infinite; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>

      <div className="debt-page">

        {/* Header */}
        <div className="debt-header">
          <div className="d-flex align-items-center gap-3">
            <div style={{ background:"rgba(255,255,255,.18)", borderRadius:12, width:50, height:50, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>
              <i className="fas fa-file-circle-exclamation" />
            </div>
            <div>
              <h4>تقرير المديونيات والذمم</h4>
              <p>المرضى الذين لديهم فواتير غير مسددة أو مسددة جزئياً</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-card">
          <div className="row g-3 align-items-end">
            <div className="col-6 col-md-2">
              <label className="form-label"><i className="fas fa-filter me-1" />الحالة</label>
              <select className="form-select" value={status} onChange={e => { setStatus(e.target.value); setSubmitted(false); }}>
                <option value="all">الكل</option>
<option value="Unpaid">غير مسدد</option>
<option value="PartiallyPaid">مسدد جزئياً</option>
              </select>
            </div>
            {/* <div className="col-6 col-md-2">
              <label className="form-label"><i className="fas fa-code-branch me-1" />الفرع</label>
              <input type="number" className="form-control" placeholder="كل الفروع" value={branchId}
                onChange={e => { setBranchId(e.target.value); setSubmitted(false); }} />
            </div> */}
            <div className="col-6 col-md-2">
              <label className="form-label"><i className="fas fa-code-branch me-1" />الفرع</label>
              <select 
                className="form-select" 
                value={branchId} 
                onChange={e => { setBranchId(e.target.value); setSubmitted(false); }}
                disabled={branchesLoading}
              >
                <option value="">كل الفروع</option>
                {branchesQueryData?.allBranchesList
                  ?.filter((b: any) => b.isActive)
                  ?.map((branch: any) => (
                    <option key={branch.branchID} value={branch.branchID}>
                      {branch.branchName}
                    </option>
                  ))
                }
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-calendar-alt me-1" />من تاريخ</label>
              <input type="date" className="form-control" value={fromDate} onChange={e => setFromDate(e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-calendar-check me-1" />إلى تاريخ</label>
              <input type="date" className="form-control" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>
            <div className="col-12 col-md-2">
              <div className="d-flex gap-2">
                <button className="btn-search flex-fill" onClick={doSearch} disabled={loading}>
                  {loading ? <><i className="fas fa-spinner fa-spin me-2" />جارى</> : <><i className="fas fa-search me-2" />بحث</>}
                </button>
                <button className="btn-reset" onClick={doReset} title="إعادة تعيين">
                  <i className="fas fa-rotate-left" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{ borderRadius:12 }}>
            <i className="fas fa-triangle-exclamation fa-lg" />
            <span>حدث خطأ: {error.message}</span>
          </div>
        )}

        {/* Skeleton KPIs */}
        {loading && (
          <div className="kpi-grid">
            {Array.from({length:6}).map((_,i) => (
              <div className="kpi-card" key={i}>
                <div className="skeleton" style={{width:46,height:46,borderRadius:12,flexShrink:0}} />
                <div style={{flex:1}}>
                  <div className="skeleton" style={{height:22,width:"70%",marginBottom:6}} />
                  <div className="skeleton" style={{height:11,width:"50%"}} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* KPIs */}
        {r && !loading && (
          <>
            <div className="kpi-grid">
              {[
                { label:"إجمالى المديونيات",   val:fmt(r.totalRemainingAmount), icon:"fa-circle-dollar-to-slot", color:"red" },
                { label:"مدينون",               val:r.totalDebtors,              icon:"fa-users",                 color:"orange", isNum:true },
                { label:"فواتير غير مسددة",     val:fmt(r.totalUnpaidAmount),    icon:"fa-file-circle-xmark",     color:"rose" },
                { label:"فواتير جزئية",         val:fmt(r.totalPartialAmount),   icon:"fa-file-circle-minus",     color:"yellow" },
                { label:"فواتير متأخرة",        val:r.totalOverdueCount,         icon:"fa-clock",                 color:"purple", isNum:true },
                { label:"إجمالى المتأخرات",    val:fmt(r.totalOverdueAmount),   icon:"fa-triangle-exclamation",  color:"red" },
              ].map(k => (
                <div className="kpi-card" key={k.label}>
                  <div className={`kpi-icon ${k.color}`}>
                    <i className={`fas ${k.icon}`} />
                  </div>
                  <div>
                    <div className="kpi-val">{k.isNum ? k.val : k.val}</div>
                    <div className="kpi-label">{k.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Table Card */}
            <div className="table-card">
              {/* Toolbar */}
              <div className="toolbar">
                <i className="fas fa-list" style={{color:"#94a3b8"}} />
                <span style={{fontSize:14,fontWeight:600,color:"#334155"}}>قائمة المدينين</span>
                <div style={{marginRight:"auto",display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                  <div className="search-wrap">
                    <i className="fas fa-magnifying-glass" />
                    <input placeholder="ابحث باسم المريض أو التليفون…" value={search}
                      onChange={e => { setSearch(e.target.value); setPage(1); }} />
                  </div>
                  <select value={sortBy} onChange={e => { setSortBy(e.target.value as any); setPage(1); }}>
                    <option value="remaining">ترتيب: الأعلى مديونية</option>
                    <option value="overdue">ترتيب: الأكثر تأخراً</option>
                    <option value="name">ترتيب: الاسم</option>
                  </select>
                  <div className="pg-size">
                    <span>عرض</span>
                    <select value={pageSize} onChange={e => { setPageSize(+e.target.value); setPage(1); }}>
                      {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <span>صف</span>
                  </div>
                  <span style={{fontSize:13,color:"#94a3b8"}}>{filteredDebtors.length} مريض</span>
                </div>
              </div>

              {/* Table */}
              <div style={{overflowX:"auto"}}>
                <table className="debt-table">
                  <thead>
                    <tr>
                      <th style={{width:40}}></th>
                      <th>المريض</th>
                      <th>عدد الفواتير</th>
                      <th>إجمالى الفاتورة</th>
                      <th>المدفوع</th>
                      <th>المتبقى</th>
                      <th>نسبة السداد</th>
                      <th>فواتير متأخرة</th>
                      <th>أقصى تأخر</th>
                      <th>درجة الخطورة</th>
                      <th>الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={11}>
                          <div className="empty-state">
                            <i className="fas fa-folder-open" />
                            <p style={{fontSize:15,fontWeight:600,color:"#64748b"}}>لا توجد مديونيات بهذه الفلترة</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginated.map(d => {
                        const isExp = expanded === d.patientID;
                        return (
                          <>
                            <tr key={d.patientID} className={`debtor-row${isExp ? " expanded-row" : ""}`}
                              onClick={() => setExpanded(isExp ? null : d.patientID)}>
                              <td>
                                <span className={`expand-icon${isExp ? " open" : ""}`}>
                                  <i className="fas fa-chevron-down" style={{fontSize:13,color:"#94a3b8"}} />
                                </span>
                              </td>
                              <td>
                                <div className="patient-cell">
                                  <div className="avatar">{d.patientName.charAt(0)}</div>
                                  <div>
                                    <div className="p-name">{d.patientName}</div>
                                    <div className="p-phone">
                                      {d.phoneNumber
                                        ? <><i className="fas fa-phone" style={{fontSize:10,marginLeft:3}} />{d.phoneNumber}</>
                                        : <span style={{color:"#e2e8f0"}}>—</span>
                                      }
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td style={{textAlign:"center",fontWeight:600}}>{d.invoiceCount}</td>
                              <td style={{fontWeight:600}}>{fmt(d.totalInvoiced)}</td>
                              <td style={{color:"#16a34a",fontWeight:600}}>{fmt(d.totalPaid)}</td>
                              <td style={{color:"#dc2626",fontWeight:700,fontSize:14}}>{fmt(d.totalRemaining)}</td>
                              <td style={{minWidth:130}}>
                                <ProgressBar paid={d.totalPaid} total={d.totalInvoiced} />
                              </td>
                              <td style={{textAlign:"center"}}>
                                {d.overdueCount > 0
                                  ? <span className="overdue-tag">{d.overdueCount} فاتورة</span>
                                  : <span style={{color:"#94a3b8",fontSize:12}}>—</span>
                                }
                              </td>
                              <td style={{textAlign:"center"}}>
                                {d.maxOverdueDays > 0
                                  ? <span style={{color:"#dc2626",fontWeight:600,fontSize:13}}>{d.maxOverdueDays} يوم</span>
                                  : <span style={{color:"#94a3b8",fontSize:12}}>—</span>
                                }
                              </td>
                              <td><RiskBadge days={d.maxOverdueDays} overdueCount={d.overdueCount} /></td>
                              <td><StatusPill status={d.worstStatus} /></td>
                            </tr>

                            {/* Expanded detail */}
                            {isExp && (
                              <tr key={`${d.patientID}-detail`}>
                                <td colSpan={11} className="expand-detail">
                                  <div className="detail-inner">
                                    <div style={{fontSize:12,fontWeight:600,color:"#64748b",marginBottom:8,paddingTop:4}}>
                                      <i className="fas fa-receipt me-2" />تفاصيل فواتير {d.patientName}
                                    </div>
                                    <table className="inner-table">
                                      <thead>
                                        <tr>
                                          <th>#</th>
                                          <th>تاريخ الفاتورة</th>
                                          <th>تاريخ الاستحقاق</th>
                                          <th>الخدمات</th>
                                          <th>الإجمالى</th>
                                          <th>مدفوع</th>
                                          <th>متبقى</th>
                                          <th>حالة</th>
                                          <th>التأخر</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {d.invoices.map(inv => (
                                          <tr key={inv.invoiceID}>
                                            <td style={{color:"#2563eb",fontWeight:600}}>#{inv.invoiceID}</td>
                                            <td>{fmtDate(inv.invoiceDate)}</td>
                                            <td>
                                              {inv.isOverdue && <span className="overdue-tag" style={{marginLeft:4}}>متأخر</span>}
                                              {fmtDate(inv.dueDate)}
                                            </td>
                                            <td style={{maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:"#64748b"}}>
                                              {inv.servicesDescription || "—"}
                                            </td>
                                            <td style={{fontWeight:600}}>{fmt(inv.totalAmount)}</td>
                                            <td style={{color:"#16a34a",fontWeight:600}}>{fmt(inv.paidAmount)}</td>
                                            <td style={{color:"#dc2626",fontWeight:700}}>{fmt(inv.remainingAmount)}</td>
                                            <td><StatusPill status={inv.status} /></td>
                                            <td>
                                              {inv.overdueDays > 0
                                                ? <span style={{color:"#dc2626",fontSize:12,fontWeight:600}}>{inv.overdueDays} يوم</span>
                                                : <span style={{color:"#94a3b8",fontSize:12}}>—</span>
                                              }
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {filteredDebtors.length > 0 && (
                <div className="pg-bar">
                  <div className="pg-info">
                    عرض {((page-1)*pageSize)+1}–{Math.min(page*pageSize, filteredDebtors.length)} من {filteredDebtors.length}
                  </div>
                  <div className="pg-btns">
                    <button className="pg-btn" onClick={() => setPage(1)} disabled={page===1}><i className="fas fa-angles-right" /></button>
                    <button className="pg-btn" onClick={() => setPage(p=>p-1)} disabled={page===1}><i className="fas fa-angle-right" /></button>
                    {Array.from({length:totalPages},(_,i)=>i+1)
                      .filter(p => p===1 || p===totalPages || Math.abs(p-page)<=1)
                      .reduce<(number|"...")[]>((acc,p,idx,arr) => {
                        if (idx>0 && (p as number)-(arr[idx-1] as number)>1) acc.push("...");
                        acc.push(p); return acc;
                      },[])
                      .map((p,idx) => p==="..."
                        ? <span key={`e${idx}`} style={{padding:"0 4px",color:"#94a3b8",fontSize:14}}>…</span>
                        : <button key={p} className={`pg-btn${page===p?" active":""}`} onClick={()=>setPage(p as number)}>{p}</button>
                      )
                    }
                    <button className="pg-btn" onClick={() => setPage(p=>p+1)} disabled={page===totalPages}><i className="fas fa-angle-left" /></button>
                    <button className="pg-btn" onClick={() => setPage(totalPages)} disabled={page===totalPages}><i className="fas fa-angles-left" /></button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* No data */}
        {submitted && !loading && !error && !r && (
          <div className="table-card">
            <div className="empty-state">
              <i className="fas fa-folder-open" />
              <p style={{fontSize:15,fontWeight:600,color:"#64748b"}}>لا توجد مديونيات</p>
              <p style={{fontSize:13}}>جرب تغيير الفلاتر أو نطاق التاريخ</p>
            </div>
          </div>
        )}
      </div>
    </>
    </PermissionGuard>
  );
}