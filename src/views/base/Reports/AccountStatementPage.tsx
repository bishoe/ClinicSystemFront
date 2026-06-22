 
import { useState, useMemo } from "react";
import { useQuery, gql } from "@apollo/client";
import React from "react";
import PermissionGuard from "../Login/auth/PermissionGuard";
import { Permissions } from "../Login/auth/permissions";

// 1. كويري جديدة لجلب قائمة المرضى بالكامل للـ Dropdown البحثي
const GET_ALL_PATIENTS_LOOKUP = gql`
  query GetPatientsLookup {
    patients {
      patientID
      fullName
    }
  }
`;

const GET_STATEMENT = gql`
  query GetPatientAccountStatement(
    $patientId: Int!
    $fromDate: DateTime
    $toDate: DateTime
  ) {
    patientAccountStatement(
      patientId: $patientId
      fromDate: $fromDate
      toDate: $toDate
    ) {
      patientID
      patientName
      phoneNumber
      totalInvoices
      totalInvoiced
      totalDiscount
      totalPaid
      totalRemaining
      unpaidInvoices
      invoices {
        invoiceID
        invoiceDate
        dueDate
        totalAmount
        discountAmount
        paidAmount
        remainingAmount
        status
        paymentMethod
        notes
        servicesDescription
      }
    }
  }
`;

interface InvoiceLine {
  invoiceID: number;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  discountAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: string;
  paymentMethod: string | null;
  notes: string | null;
  servicesDescription: string | null;
}

interface StatementData {
  patientID: number;
  patientName: string;
  phoneNumber: string | null;
  totalInvoices: number;
  totalInvoiced: number;
  totalDiscount: number;
  totalPaid: number;
  totalRemaining: number;
  unpaidInvoices: number;
  invoices: InvoiceLine[];
}

interface PatientLookup {
  patientID: number;
  fullName: string;
}

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];

const statusConfig: Record<string, { label: string; badgeClass: string; icon: string }> = {
  Paid:    { label: "مسدد",     badgeClass: "badge-paid",    icon: "fa-circle-check" },
  Partial: { label: "جزئى",     badgeClass: "badge-partial", icon: "fa-circle-half-stroke" },
  Unpaid:  { label: "غير مسدد", badgeClass: "badge-unpaid",  icon: "fa-circle-xmark" },
};

const paymentIcons: Record<string, string> = {
  Cash:      "fa-money-bill-wave",
  Card:      "fa-credit-card",
  Transfer: "fa-building-columns",
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("ar-EG", {
    year: "numeric", month: "short", day: "numeric",
  });
}

function formatMoney(n: number) {
  return n.toLocaleString("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function isOverdue(dueDate: string, status: string) {
  return status !== "Paid" && new Date(dueDate) < new Date();
}

const pageStyles = `
  .stmt-page { background: #f0f4f8; min-height: 100vh; padding: 24px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; direction: rtl; }
  .stmt-header { background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%); border-radius: 16px; padding: 28px 32px; margin-bottom: 24px; color: #fff; position: relative; overflow: hidden; }
  .stmt-header::after  { content: ''; position: absolute; top: -40px; left: -40px; width: 180px; height: 180px; border-radius: 50%; background: rgba(255,255,255,.06); pointer-events: none; }
  .stmt-header::before { content: ''; position: absolute; bottom: -60px; right: 60px; width: 240px; height: 240px; border-radius: 50%; background: rgba(255,255,255,.04); pointer-events: none; }
  .stmt-header h4 { font-size: 22px; font-weight: 700; margin: 0 0 4px; }
  .stmt-header p  { font-size: 13px; margin: 0; opacity: .75; }
  .filter-card { background: #fff; border-radius: 14px; padding: 20px 24px; margin-bottom: 22px; box-shadow: 0 1px 6px rgba(0,0,0,.07); border: 1px solid #e8edf2; }
  .filter-card .form-label { font-size: 12px; font-weight: 600; color: #64748b; letter-spacing: .3px; margin-bottom: 6px; }
  .filter-card .form-control,
  .filter-card .form-select { border-radius: 10px; border: 1.5px solid #e2e8f0; font-size: 14px; padding: 9px 14px; transition: border-color .2s, box-shadow .2s; }
  .filter-card .form-control:focus,
  .filter-card .form-select:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,.12); outline: none; }
  .btn-search { background: linear-gradient(135deg, #2563eb, #1d4ed8); color: #fff; border: none; border-radius: 10px; padding: 10px 28px; font-size: 14px; font-weight: 600; transition: all .2s; cursor: pointer; }
  .btn-search:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(37,99,235,.35); }
  .btn-search:disabled { opacity: .55; cursor: not-allowed; }
  .btn-reset { background: #f1f5f9; color: #475569; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 10px 16px; font-size: 14px; font-weight: 500; transition: all .2s; cursor: pointer; }
  .btn-reset:hover { background: #e2e8f0; }
  .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin-bottom: 22px; }
  .kpi-card { background: #fff; border-radius: 14px; padding: 18px 20px; border: 1px solid #e8edf2; box-shadow: 0 1px 6px rgba(0,0,0,.06); display: flex; align-items: center; gap: 14px; }
  .kpi-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
  .kpi-icon.blue   { background: #eff6ff; color: #2563eb; }
  .kpi-icon.green  { background: #f0fdf4; color: #16a34a; }
  .kpi-icon.yellow { background: #fefce8; color: #ca8a04; }
  .kpi-icon.red    { background: #fff1f2; color: #dc2626; }
  .kpi-icon.orange { background: #fff7ed; color: #ea580c; }
  .kpi-val   { font-size: 20px; font-weight: 700; color: #1e293b; line-height: 1.1; }
  .kpi-label { font-size: 12px; color: #94a3b8; margin-top: 2px; }
  .patient-banner { background: #fff; border-radius: 14px; padding: 16px 22px; margin-bottom: 18px; border: 1px solid #e8edf2; box-shadow: 0 1px 6px rgba(0,0,0,.06); display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
  .patient-avatar { width: 52px; height: 52px; border-radius: 50%; background: linear-gradient(135deg, #dbeafe, #bfdbfe); display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 700; color: #1d4ed8; flex-shrink: 0; }
  .patient-name { font-size: 17px; font-weight: 700; color: #1e293b; }
  .patient-meta { font-size: 13px; color: #64748b; margin-top: 2px; }
  .table-card { background: #fff; border-radius: 14px; box-shadow: 0 1px 6px rgba(0,0,0,.07); border: 1px solid #e8edf2; overflow: hidden; }
  .table-toolbar { padding: 14px 20px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .table-toolbar .form-select { border-radius: 8px; font-size: 13px; border: 1.5px solid #e2e8f0; padding: 7px 12px; min-width: 130px; color: #475569; }
  .stmt-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  .stmt-table thead tr { background: #f8fafc; }
  .stmt-table thead th { padding: 13px 14px; text-align: right; font-size: 12px; font-weight: 600; color: #64748b; letter-spacing: .3px; border-bottom: 2px solid #e8edf2; white-space: nowrap; cursor: pointer; user-select: none; }
  .stmt-table thead th:hover { color: #2563eb; }
  .stmt-table tbody tr { border-bottom: 1px solid #f1f5f9; transition: background .15s; }
  .stmt-table tbody tr:hover { background: #f8fafd; }
  .stmt-table tbody tr.overdue-row { background: #fff8f8; }
  .stmt-table tbody tr.overdue-row:hover { background: #fff1f1; }
  .stmt-table td { padding: 12px 14px; vertical-align: middle; color: #334155; }
  .badge-paid    { background: #dcfce7; color: #15803d; border-radius: 20px; padding: 4px 12px; font-size: 12px; font-weight: 600; white-space: nowrap; display: inline-block; }
  .badge-partial { background: #fef9c3; color: #92400e; border-radius: 20px; padding: 4px 12px; font-size: 12px; font-weight: 600; white-space: nowrap; display: inline-block; }
  .badge-unpaid  { background: #fee2e2; color: #b91c1c; border-radius: 20px; padding: 4px 12px; font-size: 12px; font-weight: 600; white-space: nowrap; display: inline-block; }
  .amount-positive { color: #1e293b; font-weight: 600; }
  .amount-green    { color: #16a34a; font-weight: 600; }
  .amount-yellow   { color: #ca8a04; font-weight: 600; }
  .amount-red      { color: #dc2626; font-weight: 700; }
  .services-cell   { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #64748b; font-size: 12.5px; display: block; }
  .overdue-tag { background: #fee2e2; color: #b91c1c; border-radius: 4px; font-size: 10px; font-weight: 700; padding: 1px 6px; margin-left: 4px; }
  .pagination-bar { padding: 14px 20px; border-top: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
  .pagination-info { font-size: 13px; color: #94a3b8; }
  .pagination-btns { display: flex; align-items: center; gap: 4px; }
  .pg-btn { width: 34px; height: 34px; border-radius: 8px; border: 1.5px solid #e2e8f0; background: #fff; color: #475569; font-size: 13px; font-weight: 500; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .15s; }
  .pg-btn:hover:not(:disabled) { background: #eff6ff; border-color: #bfdbfe; color: #2563eb; }
  .pg-btn.active { background: #2563eb; border-color: #2563eb; color: #fff; }
  .pg-btn:disabled { opacity: .4; cursor: not-allowed; }
  .pg-size { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #64748b; }
  .pg-size select { border-radius: 8px; border: 1.5px solid #e2e8f0; padding: 5px 10px; font-size: 13px; color: #475569; }
  .empty-state { text-align: center; padding: 64px 20px; color: #94a3b8; }
  .empty-state i  { font-size: 48px; margin-bottom: 16px; display: block; color: #cbd5e1; }
  .skeleton-row td { padding: 14px; }
  .skeleton-block { height: 14px; background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%); background-size: 200% 100%; border-radius: 6px; animation: shimmer 1.4s infinite; }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;

export default function AccountStatementPage() {
  // الحقول الخاصة بالبحث والـ Selection
  const [selectedPatientSearch, setSelectedPatientSearch] = useState<string>("");
  const [patientId, setPatientId]     = useState<string>("");
  
  const [fromDate, setFromDate]       = useState<string>("");
  const [toDate, setToDate]           = useState<string>("");
  const [submitted, setSubmitted]     = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize]       = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortField, setSortField]     = useState<keyof InvoiceLine>("invoiceDate");
  const [sortDir, setSortDir]         = useState<"asc" | "desc">("desc");

  // 2. جلب قائمة كل المرضى لتعبئة الـ Datalist والبحث بداخلها
  const { data: patientsData } = useQuery<{ patients: PatientLookup[] }>(GET_ALL_PATIENTS_LOOKUP);

  const { data, loading, error } = useQuery<{ patientAccountStatement: StatementData }>(
    GET_STATEMENT,
    {
      variables: {
        patientId: parseInt(patientId),
        fromDate: fromDate ? new Date(fromDate).toISOString() : null,
        toDate:   toDate ? new Date(toDate).toISOString() : null,
      },
      skip: !submitted || !patientId,
      fetchPolicy: "cache-and-network",
    }
  );

  const stmt = data?.patientAccountStatement;

  const filteredInvoices = useMemo(() => {
    if (!stmt) return [];
    let list = [...stmt.invoices];
    if (statusFilter !== "all") list = list.filter(i => i.status === statusFilter);
    list.sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [stmt, statusFilter, sortField, sortDir]);

  const totalPages = Math.ceil(filteredInvoices.length / pageSize);
  const paginated  = filteredInvoices.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function handleSearch() {
    if (!patientId) return;
    setSubmitted(true);
    setCurrentPage(1);
  }

  function handleReset() {
    setSelectedPatientSearch("");
    setPatientId("");
    setFromDate("");
    setToDate("");
    setSubmitted(false);
    setStatusFilter("all");
    setCurrentPage(1);
  }

  // 3. دالة تُنفذ عند اختيار المريض من القائمة للربط بين الاسم المختار والـ ID الخاص به
  function handlePatientInputChange(value: string) {
    setSelectedPatientSearch(value);
    setSubmitted(false);

    // البحث في القائمة لمعرفة المريض المقابل للاسم المكتوب/المختار
    const found = patientsData?.patients.find(
      p => `${p.fullName} (#${p.patientID})` === value || p.fullName === value
    );

    if (found) {
      setPatientId(found.patientID.toString());
    } else {
      setPatientId(""); // تصفير الـ ID إذا لم يطابق الاختيار أي مريض بالسيستم
    }
  }

  function toggleSort(field: keyof InvoiceLine) {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
    setCurrentPage(1);
  }

  function SortIcon({ field }: { field: keyof InvoiceLine }) {
    if (sortField !== field) return <i className="fas fa-sort text-muted ms-1" style={{ fontSize: 11 }} />;
    return <i className={`fas fa-sort-${sortDir === "asc" ? "up" : "down"} ms-1`} style={{ fontSize: 11, color: "#3b82f6" }} />;
  }

  const overdueCnt = stmt?.invoices.filter(i => isOverdue(i.dueDate, i.status)).length ?? 0;

  return (
          <PermissionGuard permission={Permissions.AccountStatements.View}>

    <>

      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />

      <div className="stmt-page">
        {/* Header */}
        <div className="stmt-header">
          <div className="d-flex align-items-center gap-3">
            <div style={{ background: "rgba(255,255,255,.18)", borderRadius: 12, width: 50, height: 50, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
              <i className="fas fa-file-invoice-dollar" />
            </div>
            <div>
              <h4>كشف حساب مريض</h4>
              <p>عرض تفصيلى لكل الفواتير والمدفوعات والمتبقيات</p>
            </div>
          </div>
        </div>

        {/* Filter Card */}
        <div className="filter-card">
          <div className="row g-3 align-items-end">
            
            {/* 4. استبدال حقل كود المريض العادي بحقل يبحث بـ Datalist (مريض/Dropdown) */}
            <div className="col-6 col-md-3">
              <label className="form-label">
                <i className="fas fa-user me-1" />اسم المريض
              </label>
              <input
                list="patientsList"
                type="text"
                className="form-control"
                placeholder="ابحث باسم المريض..."
                value={selectedPatientSearch}
                onChange={e => handlePatientInputChange(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
              />
              {/* قائمة الـ Options التي يتم تصفيتها تلقائياً من المتصفح عند كتابة أي حرف */}
              <datalist id="patientsList">
                {patientsData?.patients.map(p => (
                  <option key={p.patientID} value={`${p.fullName} (#${p.patientID})`} />
                ))}
              </datalist>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label">
                <i className="fas fa-calendar-alt me-1" />من تاريخ
              </label>
              <input type="date" className="form-control" value={fromDate} onChange={e => setFromDate(e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label">
                <i className="fas fa-calendar-check me-1" />إلى تاريخ
              </label>
              <input type="date" className="form-control" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <div className="d-flex gap-2">
                <button
                  className="btn-search flex-fill"
                  onClick={handleSearch}
                  disabled={!patientId || loading}
                >
                  {loading
                    ? <><i className="fas fa-spinner fa-spin me-2" />جارى البحث</>
                    : <><i className="fas fa-search me-2" />عرض الكشف</>
                  }
                </button>
                <button className="btn-reset" onClick={handleReset} title="إعادة تعيين">
                  <i className="fas fa-rotate-left" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{ borderRadius: 12 }}>
            <i className="fas fa-triangle-exclamation fa-lg" />
            <span>حدث خطأ: {error.message}</span>
          </div>
        )}

        {/* No Data */}
        {submitted && !loading && !error && !stmt && (
          <div className="table-card">
            <div className="empty-state">
              <i className="fas fa-folder-open" />
              <p style={{ fontSize: 15, fontWeight: 600, color: "#64748b" }}>لا توجد بيانات لهذا المريض</p>
              <p style={{ fontSize: 13 }}>تأكد من كود المريض أو نطاق التاريخ</p>
            </div>
          </div>
        )}

        {/* Results */}
        {stmt && (
          <>
            {/* Patient Banner */}
            <div className="patient-banner">
              <div className="patient-avatar">{stmt.patientName?.charAt(0) || "P"}</div>
              <div className="flex-grow-1">
                <div className="patient-name">{stmt.patientName}</div>
                <div className="patient-meta">
                  <i className="fas fa-phone me-1" />
                  {stmt.phoneNumber ?? "—"}
                  <span className="mx-2">·</span>
                  <i className="fas fa-file-invoice me-1" />
                  {stmt.totalInvoices} فاتورة
                  {stmt.unpaidInvoices > 0 && (
                    <span className="badge-unpaid ms-2">{stmt.unpaidInvoices} غير مسدد</span>
                  )}
                </div>
              </div>
            </div>

            {/* Overdue Alert */}
            {overdueCnt > 0 && (
              <div className="alert alert-warning d-flex align-items-center gap-2 mb-3" style={{ borderRadius: 12, fontSize: 13 }}>
                <i className="fas fa-clock fa-lg" />
                <span>
                  <strong>{overdueCnt} فاتورة</strong> تجاوزت تاريخ الاستحقاق ولم تُسدد بعد
                </span>
              </div>
            )}

            {/* KPI Cards */}
            <div className="kpi-grid">
              {[
                { label: "إجمالى الفواتير",  value: stmt.totalInvoiced,  icon: "fa-file-invoice-dollar", color: "blue",   isMoney: true  },
                { label: "إجمالى المدفوع",   value: stmt.totalPaid,       icon: "fa-circle-check",        color: "green",  isMoney: true  },
                { label: "إجمالى الخصومات", value: stmt.totalDiscount,  icon: "fa-tags",                color: "yellow", isMoney: true  },
                { label: "إجمالى المتبقى",   value: stmt.totalRemaining, icon: "fa-triangle-exclamation",color: "red",    isMoney: true  },
                { label: "عدد الفواتير",     value: stmt.totalInvoices,  icon: "fa-layer-group",         color: "orange", isMoney: false },
              ].map(kpi => (
                <div className="kpi-card" key={kpi.label}>
                  <div className={`kpi-icon ${kpi.color}`}>
                    <i className={`fas ${kpi.icon}`} />
                  </div>
                  <div>
                    <div className="kpi-val">
                      {kpi.isMoney ? formatMoney(kpi.value as number) : kpi.value}
                    </div>
                    <div className="kpi-label">{kpi.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Table Card */}
            <div className="table-card">
              {/* Toolbar */}
              <div className="table-toolbar">
                <i className="fas fa-table-list" style={{ color: "#64748b" }} />
                <span style={{ fontSize: 14, fontWeight: 600, color: "#334155" }}>تفاصيل الفواتير</span>
                <div style={{ marginRight: "auto", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    style={{ minWidth: 140 }}
                  >
                    <option value="all">كل الحالات</option>
                    <option value="Paid">مسدد</option>
                    <option value="Partial">جزئى</option>
                    <option value="Unpaid">غير مسدد</option>
                  </select>
                  <div className="pg-size">
                    <span>عرض</span>
                    <select
                      value={pageSize}
                      onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    >
                      {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <span>صف</span>
                  </div>
                  <span style={{ fontSize: 13, color: "#94a3b8" }}>{filteredInvoices.length} نتيجة</span>
                </div>
              </div>

              {/* Table */}
              <div style={{ overflowX: "auto" }}>
                <table className="stmt-table">
                  <thead>
                    <tr>
                      <th onClick={() => toggleSort("invoiceID")}># <SortIcon field="invoiceID" /></th>
                      <th onClick={() => toggleSort("invoiceDate")}>تاريخ الفاتورة <SortIcon field="invoiceDate" /></th>
                      <th onClick={() => toggleSort("dueDate")}>تاريخ الاستحقاق <SortIcon field="dueDate" /></th>
                      <th>الخدمات</th>
                      <th onClick={() => toggleSort("totalAmount")}>الإجمالى <SortIcon field="totalAmount" /></th>
                      <th onClick={() => toggleSort("discountAmount")}>خصم <SortIcon field="discountAmount" /></th>
                      <th onClick={() => toggleSort("paidAmount")}>مدفوع <SortIcon field="paidAmount" /></th>
                      <th onClick={() => toggleSort("remainingAmount")}>متبقى <SortIcon field="remainingAmount" /></th>
                      <th onClick={() => toggleSort("status")}>الحالة <SortIcon field="status" /></th>
                      <th>طريقة الدفع</th>
                      <th>ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i} className="skeleton-row">
                          {Array.from({ length: 11 }).map((_, j) => (
                            <td key={j}><div className="skeleton-block" style={{ width: j === 3 ? 120 : j === 10 ? 80 : 60 }} /></td>
                          ))}
                        </tr>
                      ))
                    ) : paginated.length === 0 ? (
                      <tr>
                        <td colSpan={11}>
                          <div className="empty-state">
                            <i className="fas fa-inbox" />
                            <p style={{ fontSize: 14, color: "#94a3b8" }}>لا توجد فواتير بهذه الفلترة</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginated.map(inv => {
                        const overdueFlag = isOverdue(inv.dueDate, inv.status);
                        const sc = statusConfig[inv.status] ?? { label: inv.status, badgeClass: "badge-unpaid", icon: "fa-circle" };
                        const pmIcon = paymentIcons[inv.paymentMethod ?? ""] ?? "fa-money-check";
                        return (
                          <tr key={inv.invoiceID} className={overdueFlag ? "overdue-row" : ""}>
                            <td style={{ fontWeight: 600, color: "#2563eb" }}>#{inv.invoiceID}</td>
                            <td>{formatDate(inv.invoiceDate)}</td>
                            <td>
                              {overdueFlag && <span className="overdue-tag">متأخر</span>}
                              {formatDate(inv.dueDate)}
                            </td>
                            <td>
                              <span className="services-cell" title={inv.servicesDescription ?? ""}>
                                {inv.servicesDescription || <span style={{ color: "#cbd5e1" }}>—</span>}
                              </span>
                            </td>
                            <td className="amount-positive">{formatMoney(inv.totalAmount)}</td>
                            <td className="amount-yellow">
                              {inv.discountAmount > 0
                                ? <>{formatMoney(inv.discountAmount)}-</>
                                : <span style={{ color: "#cbd5e1" }}>—</span>
                              }
                            </td>
                            <td className="amount-green">{formatMoney(inv.paidAmount)}</td>
                            <td className={inv.remainingAmount > 0 ? "amount-red" : "amount-green"}>
                              {formatMoney(inv.remainingAmount)}
                            </td>
                            <td>
                              <span className={sc.badgeClass}>
                                <i className={`fas ${sc.icon} me-1`} style={{ fontSize: 10 }} />
                                {sc.label}
                              </span>
                            </td>
                            <td>
                              {inv.paymentMethod
                                ? <span style={{ fontSize: 13, color: "#475569" }}>
                                    <i className={`fas ${pmIcon} me-1`} style={{ color: "#94a3b8" }} />
                                    {inv.paymentMethod}
                                  </span>
                                : <span style={{ color: "#cbd5e1" }}>—</span>
                              }
                            </td>
                            <td style={{ fontSize: 12.5, color: "#94a3b8", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {inv.notes || <span style={{ color: "#e2e8f0" }}>—</span>}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {!loading && filteredInvoices.length > 0 && (
                <div className="pagination-bar">
                  <div className="pagination-info">
                    عرض {((currentPage - 1) * pageSize) + 1}–{Math.min(currentPage * pageSize, filteredInvoices.length)} من {filteredInvoices.length}
                  </div>
                  <div className="pagination-btns">
                    <button className="pg-btn" onClick={() => setCurrentPage(1)} disabled={currentPage === 1} title="الأولى">
                      <i className="fas fa-angles-right" />
                    </button>
                    <button className="pg-btn" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1} title="السابقة">
                      <i className="fas fa-angle-right" />
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                      .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                        if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) acc.push("...");
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((p, idx) =>
                        p === "..." ? (
                          <span key={`e${idx}`} style={{ padding: "0 4px", color: "#94a3b8", fontSize: 14 }}>…</span>
                        ) : (
                          <button
                            key={p}
                            className={`pg-btn${currentPage === p ? " active" : ""}`}
                            onClick={() => setCurrentPage(p as number)}
                          >
                            {p}
                          </button>
                        )
                      )
                    }

                    <button className="pg-btn" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages} title="التالية">
                      <i className="fas fa-angle-left" />
                    </button>
                    <button className="pg-btn" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} title="الأخيرة">
                      <i className="fas fa-angles-left" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
    </PermissionGuard>

  );
  
}

 