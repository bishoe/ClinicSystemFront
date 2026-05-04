 import React, { useState, useMemo } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "../../../base/Login/AuthContext";
import { GET_ALL_EMPLOYEES } from "../employeeQueries";
import {
  GET_ATTENDANCE,
  RECORD_ATTENDANCE, UPDATE_ATTENDANCE, DELETE_ATTENDANCE,
  RECORD_ABSENCE,    UPDATE_ABSENCE,    DELETE_ABSENCE,
  APPROVE_ABSENCE,
} from "./attendance";
import "./Attendance.css";

// ─── Types ────────────────────────────────────────────────────────────────────
interface AttendanceRecord {
  attendanceID: number;
  employeeID:   number;
  employeeName: string;
  branchName?:  string;
  attendanceDate: string;
  checkIn?:     string;
  checkOut?:    string;
  status:       "Present" | "Absent" | "Leave";
  notes?:       string;
  workMinutes?: number;
  absenceID?:   number;
  absenceType?: string;
  absenceReason?: string;
  isApproved?:  boolean;
}
interface Employee { employeeID: number; fullName: string; branchID?: number; }

// ─── Constants ────────────────────────────────────────────────────────────────
const ABSENCE_TYPES = [
  { value: "AnnualLeave",         label: "إجازة سنوية",   icon: "fa-umbrella-beach",     color: "#059669" },
  { value: "SickLeave",           label: "إجازة مرضية",   icon: "fa-kit-medical",         color: "#0891b2" },
  { value: "Emergency",           label: "إجازة طارئة",   icon: "fa-circle-exclamation",  color: "#d97706" },
  { value: "UnauthorizedAbsence", label: "غياب بدون إذن", icon: "fa-ban",                 color: "#dc2626" },
];

const STATUS_META: Record<string,{bg:string;color:string;icon:string;label:string}> = {
  Present: { bg:"#d1fae5", color:"#065f46", icon:"fa-circle-check",   label:"حاضر"  },
  Absent:  { bg:"#fee2e2", color:"#991b1b", icon:"fa-circle-xmark",   label:"غائب"  },
  Leave:   { bg:"#fef9c3", color:"#854d0e", icon:"fa-calendar-minus", label:"إجازة" },
};

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

const fmtTime = (t?: string) => t ? t.substring(0,5) : "—";
const fmtMins = (m?: number) => m ? `${Math.floor(m/60)}س ${m%60}د` : "—";
const todayStr = () => new Date().toISOString().split("T")[0];

// ─── Initial Form State ───────────────────────────────────────────────────────
const INIT_FORM = {
  employeeId:     0,
  attendanceDate: todayStr(),
  checkIn:        "",
  checkOut:       "",
  notes:          "",
  mode:           "present" as "present" | "absent",
  absenceType:    "AnnualLeave",
  reason:         "",
};

// ─── Component ────────────────────────────────────────────────────────────────
const AttendanceManager: React.FC = () => {
  const { user } = useAuth();
  const permissions = user?.permissions || [];

  // UI state
  const [activeTab,  setActiveTab]  = useState<"record" | "list">("record");
  const [toast,      setToast]      = useState<{msg:string; type:"success"|"error"|"info"}|null>(null);
  const [filterDate, setFilterDate] = useState(todayStr());
  const [filterEmp,  setFilterEmp]  = useState<number|"">("");

  // ─── Pagination & Search ─────────────────────────────────────────────────
  const [searchText, setSearchText] = useState("");
  const [pageSize,   setPageSize]   = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // form (shared: add + edit)
  const [form,      setForm]      = useState(INIT_FORM);
  const [editingId, setEditingId] = useState<number|null>(null);
  const [editAbsId, setEditAbsId] = useState<number|null>(null);
  const [editMode,  setEditMode]  = useState<"attendance"|"absence"|null>(null);

  const showToast = (msg: string, type: "success"|"error"|"info" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const resetForm = () => {
    setForm(INIT_FORM);
    setEditingId(null);
    setEditAbsId(null);
    setEditMode(null);
  };

  // ─── Queries ─────────────────────────────────────────────────────────────
  const { data: empData } = useQuery(GET_ALL_EMPLOYEES, {
    variables: { branchId: user?.branchID ?? 0 },
    skip: !user,
  });
  const employees: Employee[] = empData?.allEmployees || [];

  const { data: attData, refetch } = useQuery(GET_ATTENDANCE, {
    variables: {
      employeeId: filterEmp || null,
      fromDate: filterDate ? `${filterDate}T00:00:00Z` : null,
      toDate:   filterDate ? `${filterDate}T23:59:59Z` : null,
    },
    skip: !user,
  });
  const records: AttendanceRecord[] = attData?.attendance || [];

  // ─── Mutations ───────────────────────────────────────────────────────────
  const [recordAttendance] = useMutation(RECORD_ATTENDANCE);
  const [updateAttendance] = useMutation(UPDATE_ATTENDANCE);
  const [deleteAttendance] = useMutation(DELETE_ATTENDANCE);
  const [recordAbsence]    = useMutation(RECORD_ABSENCE);
  const [updateAbsence]    = useMutation(UPDATE_ABSENCE);
  const [deleteAbsence]    = useMutation(DELETE_ABSENCE);
  const [approveAbsence]   = useMutation(APPROVE_ABSENCE);

  // ─── Stats (من كل السجلات مش الصفحة الحالية) ─────────────────────────────
  const stats = useMemo(() => ({
    present: records.filter(r => r.status === "Present").length,
    absent:  records.filter(r => r.status === "Absent").length,
    leave:   records.filter(r => r.status === "Leave").length,
    total:   records.length,
  }), [records]);

  // ─── Search + Pagination ─────────────────────────────────────────────────
  const filteredRecords = useMemo(() => {
    if (!searchText.trim()) return records;
    const q = searchText.toLowerCase();
    return records.filter(r =>
      r.employeeName?.toLowerCase().includes(q) ||
      r.branchName?.toLowerCase().includes(q)   ||
      r.absenceReason?.toLowerCase().includes(q)
    );
  }, [records, searchText]);

  const totalPages   = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage     = Math.min(currentPage, totalPages);
  const pagedRecords = filteredRecords.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSearchChange = (val: string) => {
    setSearchText(val);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (val: number) => {
    setPageSize(val);
    setCurrentPage(1);
  };

  // ─── Handlers ────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!form.employeeId)     { showToast("يجب اختيار الموظف", "error");  return; }
    if (!form.attendanceDate) { showToast("يجب تحديد التاريخ", "error"); return; }
    try {
      if (form.mode === "present") {
        await recordAttendance({
          variables: {
            employeeId:     form.employeeId,
            attendanceDate: new Date(form.attendanceDate).toISOString(),
            checkIn:        form.checkIn  || null,
            checkOut:       form.checkOut || null,
            notes:          form.notes    || null,
            branchId:       user?.branchID ?? 0,
          },
        });
        showToast("✓ تم تسجيل الحضور بنجاح");
      } else {
        await recordAbsence({
          variables: {
            employeeId:  form.employeeId,
            absenceDate: new Date(form.attendanceDate).toISOString(),
            absenceType: form.absenceType,
            reason:      form.reason || null,
            branchId:    user?.branchID ?? 0,
          },
        });
        showToast("✓ تم تسجيل الغياب/الإجازة بنجاح");
      }
      refetch();
      resetForm();
    } catch (err: any) {
      showToast("خطأ: " + (err.message || "حدث خطأ"), "error");
    }
  };

  const handleUpdateAttendance = async () => {
    if (!editingId) return;
    try {
      await updateAttendance({
        variables: {
          attendanceId: editingId,
          checkIn:      form.checkIn  || null,
          checkOut:     form.checkOut || null,
          status:       "Present",
          notes:        form.notes    || null,
        },
      });
      showToast("✓ تم تعديل سجل الحضور");
      refetch(); resetForm(); setActiveTab("list");
    } catch (err: any) {
      showToast("خطأ في التعديل: " + err.message, "error");
    }
  };

  const handleUpdateAbsence = async () => {
    if (!editAbsId) return;
    try {
      await updateAbsence({
        variables: {
          absenceId:   editAbsId,
          absenceType: form.absenceType,
          reason:      form.reason || null,
        },
      });
      showToast("✓ تم تعديل سجل الغياب");
      refetch(); resetForm(); setActiveTab("list");
    } catch (err: any) {
      showToast("خطأ في التعديل: " + err.message, "error");
    }
  };

  const handleDeleteAttendance = async (attendanceId: number) => {
    if (!window.confirm("هل تريد حذف سجل الحضور؟")) return;
    try {
      await deleteAttendance({ variables: { attendanceId } });
      showToast("✓ تم حذف سجل الحضور");
      refetch();
    } catch (err: any) {
      showToast("خطأ في الحذف: " + err.message, "error");
    }
  };

  const handleDeleteAbsence = async (absenceId: number) => {
    if (!window.confirm("حذف الغياب سيحول الموظف لـ 'حاضر'. هل أنت متأكد؟")) return;
    try {
      await deleteAbsence({ variables: { absenceId } });
      showToast("✓ تم حذف الغياب وتحويله لحضور");
      refetch();
    } catch (err: any) {
      showToast("خطأ في الحذف: " + err.message, "error");
    }
  };

  const handleApprove = async (absenceId: number) => {
    try {
      await approveAbsence({ variables: { absenceId } });
      showToast("✓ تمت الموافقة على الإجازة");
      refetch();
    } catch {
      showToast("خطأ في الموافقة", "error");
    }
  };
// ── تحويل PT9H30M أو 09:30:00 لـ 09:30 ──
const toTimeInput = (t?: string): string => {
  if (!t) return "";
  // صيغة ISO زي PT9H30M أو PT21H
  if (t.toUpperCase().startsWith("PT")) {
    const match = t.toUpperCase().match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (match) {
      const h = String(match[1] || "0").padStart(2, "0");
      const m = String(match[2] || "0").padStart(2, "0");
      return `${h}:${m}`;
    }
    return "";
  }
  // صيغة عادية 09:30:00 أو 09:30
  return t.substring(0, 5);
};
  const loadForEdit = (r: AttendanceRecord) => {
    if (r.absenceID) {
      setEditAbsId(r.absenceID);
      setEditingId(r.attendanceID);
      setEditMode("absence");
      setForm({ ...INIT_FORM, employeeId: r.employeeID, attendanceDate: r.attendanceDate.split("T")[0], mode: "absent", absenceType: r.absenceType || "AnnualLeave", reason: r.absenceReason || "" });
    } else {
      setEditingId(r.attendanceID);
      setEditAbsId(null);
      setEditMode("attendance");
      setForm({ ...INIT_FORM, employeeId: r.employeeID, attendanceDate: r.attendanceDate.split("T")[0], mode: "present",  checkIn:  toTimeInput(r.checkIn),
checkOut: toTimeInput(r.checkOut)
 || "", notes: r.notes || "" });
    }
    setActiveTab("record");
  };

  const isEditing  = !!editingId;
  const selAbsInfo = ABSENCE_TYPES.find(t => t.value === form.absenceType);
  const selEmpName = employees.find(e => e.employeeID === form.employeeId)?.fullName || "";

  // ─── Pagination helper ────────────────────────────────────────────────────
  const getPagesArray = () => {
    const pages: (number|string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push("...");
      for (let i = Math.max(2, safePage-1); i <= Math.min(totalPages-1, safePage+1); i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  // ─── JSX ─────────────────────────────────────────────────────────────────
  return (
    <>
      <div className="am-root">

        {/* {process.env.NODE_ENV === "development" && (
          <div style={{background:"#1e293b",color:"#94a3b8",fontSize:".75rem",fontFamily:"monospace",padding:".7rem 1rem",borderRadius:"10px",marginBottom:"1rem",lineHeight:1.7}}>
            <strong style={{color:"#60a5fa"}}>DEBUG</strong> |
            userID: <span style={{color:"#4ade80"}}>{user?.userID}</span> |
            branchID: <span style={{color:"#4ade80"}}>{user?.branchID ?? 0} {!user?.branchID ? "(مدير - 0)" : ""}</span> |
            permissions: <span style={{color:"#fbbf24"}}>{permissions.length === 0 ? "⚠️ لا توجد permissions!" : permissions.join(", ")}</span>
          </div>
        )} */}

        {/* Header */}
        <div className="am-header">
          <div className="am-header-icon"><i className="fas fa-calendar-check"/></div>
          <div>
            <h1>الحضور والانصراف</h1>
            <p>تسجيل ومتابعة حضور الموظفين والإجازات والغياب</p>
          </div>
        </div>

        {/* Stats */}
        <div className="am-stats">
          <div className="am-stat" style={{"--sc":"var(--green)"} as any}>
            <div className="sn">{stats.present}</div>
            <div className="sl"><i className="fas fa-circle-check me-1"/>حاضرون</div>
          </div>
          <div className="am-stat" style={{"--sc":"var(--red)"} as any}>
            <div className="sn">{stats.absent}</div>
            <div className="sl"><i className="fas fa-circle-xmark me-1"/>غائبون</div>
          </div>
          <div className="am-stat" style={{"--sc":"var(--amber)"} as any}>
            <div className="sn">{stats.leave}</div>
            <div className="sl"><i className="fas fa-calendar-minus me-1"/>إجازات</div>
          </div>
          <div className="am-stat" style={{"--sc":"#6366f1"} as any}>
            <div className="sn">{stats.total}</div>
            <div className="sl"><i className="fas fa-users me-1"/>الإجمالي</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="am-tabs">
          <button className={`am-tab ${activeTab==="record"?"active":""}`} onClick={()=>setActiveTab("record")}>
            <i className={`fas fa-${isEditing?"pen-to-square":"plus-circle"}`}/>
            {isEditing ? "تعديل السجل" : "تسجيل حضور / غياب"}
          </button>
          <button className={`am-tab ${activeTab==="list"?"active":""}`} onClick={()=>setActiveTab("list")}>
            <i className="fas fa-list-check"/>
            السجلات
            <span className="badge">{filteredRecords.length}</span>
          </button>
        </div>

        {/* ══ RECORD TAB ══ */}
        {activeTab === "record" && (
          <div className="am-card">
            {isEditing && (
              <div className="edit-banner">
                <i className="fas fa-pen-to-square"/>
                وضع التعديل — <strong>{selEmpName}</strong> &nbsp;|&nbsp; {form.attendanceDate}
                <button className="cancel-btn" onClick={resetForm}>
                  <i className="fas fa-xmark me-1"/>إلغاء التعديل
                </button>
              </div>
            )}

            {!isEditing && (
              <div className="mode-toggle">
                <button className={`mode-btn ${form.mode==="present"?"m-present":""}`} onClick={()=>setForm(f=>({...f,mode:"present"}))}>
                  <i className="fas fa-circle-check"/>تسجيل حضور
                </button>
                <button className={`mode-btn ${form.mode==="absent"?"m-absent":""}`} onClick={()=>setForm(f=>({...f,mode:"absent"}))}>
                  <i className="fas fa-circle-xmark"/>تسجيل غياب / إجازة
                </button>
              </div>
            )}

            <div className="am-grid">
              <div className="am-field full">
                <label><i className="fas fa-user" style={{color:"var(--green)"}}/>الموظف <span className="req">*</span></label>
                <select className="form-select" value={form.employeeId || ""} disabled={isEditing} onChange={e=>setForm(f=>({...f,employeeId:Number(e.target.value)}))}>
                  <option value="">— اختر الموظف —</option>
                  {employees.map((e:Employee)=>(
                    <option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>
                  ))}
                </select>
              </div>

              <div className="am-field full">
                <label><i className="fas fa-calendar" style={{color:"var(--green)"}}/>التاريخ <span className="req">*</span></label>
                <input type="date" className="form-control" value={form.attendanceDate} disabled={isEditing} onChange={e=>setForm(f=>({...f,attendanceDate:e.target.value}))}/>
              </div>

              {form.mode === "present" && <>
                <div className="am-field">
                  <label><i className="fas fa-right-to-bracket" style={{color:"var(--green)"}}/>وقت الحضور</label>
                  <input type="time" className="form-control" value={form.checkIn} onChange={e=>setForm(f=>({...f,checkIn:e.target.value}))}/>
                </div>
                <div className="am-field">
                  <label><i className="fas fa-right-from-bracket" style={{color:"var(--muted)"}}/>وقت الانصراف</label>
                  <input type="time" className="form-control" value={form.checkOut} onChange={e=>setForm(f=>({...f,checkOut:e.target.value}))}/>
                </div>
                <div className="am-field full">
                  <label><i className="fas fa-note-sticky" style={{color:"var(--amber)"}}/>ملاحظات</label>
                  <input type="text" className="form-control" placeholder="اختياري..." value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
                </div>
              </>}

              {form.mode === "absent" && <>
                <div className="am-field full">
                  <label><i className="fas fa-tags" style={{color:"var(--red)"}}/>نوع الغياب / الإجازة <span className="req">*</span></label>
                  <div className="abs-grid">
                    {ABSENCE_TYPES.map(t=>(
                      <div key={t.value} className={`abs-card ${form.absenceType===t.value?"sel":""}`} style={{"--ac":t.color,"--abg":t.color+"22"} as any} onClick={()=>setForm(f=>({...f,absenceType:t.value}))}>
                        <i className={`fas ${t.icon}`} style={{color:t.color}}/>
                        <span style={{color:form.absenceType===t.value?t.color:"#374151"}}>{t.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="am-field full">
                  <label><i className="fas fa-comment" style={{color:"var(--muted)"}}/>سبب الغياب</label>
                  <input type="text" className="form-control" placeholder="اختياري — مطلوب للغياب غير المصرح..." value={form.reason} onChange={e=>setForm(f=>({...f,reason:e.target.value}))}/>
                </div>
              </>}
            </div>

            <hr className="am-divider"/>

            {isEditing ? (
              <button className="am-submit s-edit" onClick={editMode==="attendance" ? handleUpdateAttendance : handleUpdateAbsence}>
                <i className="fas fa-floppy-disk"/>حفظ التعديلات
              </button>
            ) : (
              <button className={`am-submit ${form.mode==="present"?"s-present":"s-absent"}`} onClick={handleSubmit}>
                <i className={`fas fa-${form.mode==="present"?"check":"xmark"}`}/>
                {form.mode==="present" ? "تسجيل الحضور" : `تسجيل ${selAbsInfo?.label || "الغياب"}`}
              </button>
            )}
          </div>
        )}

        {/* ══ LIST TAB ══ */}
        {activeTab === "list" && (
          <div className="am-card">

            {/* Filter bar */}
            <div className="filter-bar">
              <div className="filter-group">
                <label><i className="fas fa-calendar me-1"/>التاريخ</label>
                <input type="date" className="form-control" value={filterDate}
                  onChange={e=>{ setFilterDate(e.target.value); setCurrentPage(1); refetch(); }}/>
              </div>
              <div className="filter-group">
                <label><i className="fas fa-user me-1"/>الموظف</label>
                <select className="form-select" value={filterEmp}
                  onChange={e=>{ setFilterEmp(e.target.value ? Number(e.target.value) : ""); setCurrentPage(1); refetch(); }}>
                  <option value="">كل الموظفين</option>
                  {employees.map((e:Employee)=>(
                    <option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>
                  ))}
                </select>
              </div>
              {/* Search */}
              <div className="filter-group search-wrap">
                <label><i className="fas fa-magnifying-glass me-1"/>بحث</label>
                <div style={{position:"relative"}}>
                  <i className="fas fa-magnifying-glass" style={{position:"absolute",right:".9rem",top:"50%",transform:"translateY(-50%)",color:"var(--muted)",fontSize:".85rem",pointerEvents:"none"}}/>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="ابحث بالاسم أو السبب..."
                    value={searchText}
                    style={{paddingRight:"2.3rem"}}
                    onChange={e=>handleSearchChange(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Page size + info */}
            <div className="pg-meta">
              <div className="pg-meta-info">
                {filteredRecords.length === 0 ? "لا توجد نتائج" :
                  `عرض ${Math.min((safePage-1)*pageSize+1, filteredRecords.length)}–${Math.min(safePage*pageSize, filteredRecords.length)} من ${filteredRecords.length} سجل`
                }
                {searchText && <span style={{marginRight:".4rem",color:"var(--blue)",fontWeight:700}}>(نتائج البحث: "{searchText}")</span>}
              </div>
              <div className="pg-size-wrap">
                <span>عدد الصفوف:</span>
                <select value={pageSize} onChange={e=>handlePageSizeChange(Number(e.target.value))}>
                  {PAGE_SIZE_OPTIONS.map(s=>(
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="am-empty">
                <i className="fas fa-calendar-xmark"/>
                <p>{searchText ? "لا توجد نتائج تطابق البحث" : "لا توجد سجلات لهذا التاريخ"}</p>
              </div>
            ) : (
              <>
                <div className="am-records">
                  {pagedRecords.map((r:AttendanceRecord) => {
                    const st      = STATUS_META[r.status] || STATUS_META.Absent;
                    const initials = r.employeeName?.split(" ").map((w:string)=>w[0]).join("").slice(0,2) || "؟";
                    const absInfo  = ABSENCE_TYPES.find(t => t.value === r.absenceType);

                    return (
                      <div key={r.attendanceID} className="am-rec">
                        <div className="am-rec-avatar" style={{background:`linear-gradient(135deg,${st.color}99,${st.color})`}}>
                          {initials}
                        </div>
                        <div className="am-rec-body">
                          <div className="am-rec-name">
                            {r.employeeName}
                            {r.branchName && <small style={{color:"var(--muted)",fontWeight:500,marginRight:".4rem"}}>— {r.branchName}</small>}
                          </div>
                          <div className="am-rec-meta">
                            <span>
                              <span className="s-pill" style={{background:st.bg,color:st.color}}>
                                <i className={`fas ${st.icon}`}/>{st.label}
                              </span>
                            </span>
                            {r.checkIn  && <span><i className="fas fa-right-to-bracket"/>{fmtTime(r.checkIn)}</span>}
                            {r.checkOut && <span><i className="fas fa-right-from-bracket"/>{fmtTime(r.checkOut)}</span>}
                            {r.workMinutes != null && r.workMinutes > 0 && <span><i className="fas fa-clock"/>{fmtMins(r.workMinutes)}</span>}
                            {absInfo && (
                              <span>
                                <span className="abs-pill" style={{background:absInfo.color+"22",color:absInfo.color}}>
                                  <i className={`fas ${absInfo.icon} me-1`}/>{absInfo.label}
                                </span>
                              </span>
                            )}
                            {r.absenceReason && <span><i className="fas fa-comment"/>{r.absenceReason}</span>}
                          </div>
                        </div>
                        <div className="am-rec-actions">
                          {r.absenceID && r.absenceType !== "UnauthorizedAbsence" && (
                            r.isApproved
                              ? <span className="approved-badge"><i className="fas fa-circle-check"/>معتمد</span>
                              : <button className="approve-btn" onClick={()=>handleApprove(r.absenceID!)}><i className="fas fa-check me-1"/>اعتماد</button>
                          )}
                          <button className="arc-btn edit" title="تعديل" onClick={()=>loadForEdit(r)}><i className="fas fa-pen"/></button>
                          {r.absenceID && (
                            <button className="arc-btn undel" title="إلغاء الغياب وتحويله لحضور" onClick={()=>handleDeleteAbsence(r.absenceID!)}><i className="fas fa-user-check"/></button>
                          )}
                          <button className="arc-btn del" title="حذف السجل كاملاً" onClick={()=>handleDeleteAttendance(r.attendanceID)}><i className="fas fa-trash"/></button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* ── Pagination ── */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button className="pg-btn" disabled={safePage === 1} onClick={()=>setCurrentPage(1)} title="الأول">
                      <i className="fas fa-angles-right"/>
                    </button>
                    <button className="pg-btn" disabled={safePage === 1} onClick={()=>setCurrentPage(p=>p-1)} title="السابق">
                      <i className="fas fa-angle-right"/>
                    </button>

                    {getPagesArray().map((p, i) =>
                      p === "..." ? (
                        <button key={`dots-${i}`} className="pg-btn dots">•••</button>
                      ) : (
                        <button key={p} className={`pg-btn ${safePage === p ? "active" : ""}`} onClick={()=>setCurrentPage(Number(p))}>
                          {p}
                        </button>
                      )
                    )}

                    <button className="pg-btn" disabled={safePage === totalPages} onClick={()=>setCurrentPage(p=>p+1)} title="التالي">
                      <i className="fas fa-angle-left"/>
                    </button>
                    <button className="pg-btn" disabled={safePage === totalPages} onClick={()=>setCurrentPage(totalPages)} title="الأخير">
                      <i className="fas fa-angles-left"/>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {toast && (
        <div className={`am-toast ${toast.type}`}>
          <i className={`fas fa-${toast.type==="success"?"circle-check":toast.type==="error"?"circle-xmark":"circle-info"}`}/>
          {toast.msg}
        </div>
      )}
    </>
  );
};

export default AttendanceManager;
// import React, { useState, useMemo } from "react";
// import { useQuery, useMutation } from "@apollo/client";
// import { useAuth } from "../../../base/Login/AuthContext";
// import { GET_ALL_EMPLOYEES } from "../employeeQueries";
// import {
//   GET_ATTENDANCE,
//   RECORD_ATTENDANCE, UPDATE_ATTENDANCE, DELETE_ATTENDANCE,
//   RECORD_ABSENCE,    UPDATE_ABSENCE,    DELETE_ABSENCE,
//   APPROVE_ABSENCE,
// } from "./attendance";

// // ─── Types ────────────────────────────────────────────────────────────────────
// interface AttendanceRecord {
//   attendanceID: number;
//   employeeID:   number;
//   employeeName: string;
//   branchName?:  string;
//   attendanceDate: string;
//   checkIn?:     string;
//   checkOut?:    string;
//   status:       "Present" | "Absent" | "Leave";
//   notes?:       string;
//   workMinutes?: number;
//   absenceID?:   number;
//   absenceType?: string;
//   absenceReason?: string;
//   isApproved?:  boolean;
// }
// interface Employee { employeeID: number; fullName: string; branchID?: number; }

// // ─── Constants ────────────────────────────────────────────────────────────────
// const ABSENCE_TYPES = [
//   { value: "AnnualLeave",         label: "إجازة سنوية",   icon: "fa-umbrella-beach",     color: "#059669" },
//   { value: "SickLeave",           label: "إجازة مرضية",   icon: "fa-kit-medical",         color: "#0891b2" },
//   { value: "Emergency",           label: "إجازة طارئة",   icon: "fa-circle-exclamation",  color: "#d97706" },
//   { value: "UnauthorizedAbsence", label: "غياب بدون إذن", icon: "fa-ban",                 color: "#dc2626" },
// ];

// const STATUS_META: Record<string,{bg:string;color:string;icon:string;label:string}> = {
//   Present: { bg:"#d1fae5", color:"#065f46", icon:"fa-circle-check",   label:"حاضر"  },
//   Absent:  { bg:"#fee2e2", color:"#991b1b", icon:"fa-circle-xmark",   label:"غائب"  },
//   Leave:   { bg:"#fef9c3", color:"#854d0e", icon:"fa-calendar-minus", label:"إجازة" },
// };

// const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// const fmtTime = (t?: string) => t ? t.substring(0,5) : "—";
// const fmtMins = (m?: number) => m ? `${Math.floor(m/60)}س ${m%60}د` : "—";
// const todayStr = () => new Date().toISOString().split("T")[0];

// // ─── Initial Form State ───────────────────────────────────────────────────────
// const INIT_FORM = {
//   employeeId:     0,
//   attendanceDate: todayStr(),
//   checkIn:        "",
//   checkOut:       "",
//   notes:          "",
//   mode:           "present" as "present" | "absent",
//   absenceType:    "AnnualLeave",
//   reason:         "",
// };

// // ─── Component ────────────────────────────────────────────────────────────────
// const AttendanceManager: React.FC = () => {
//   const { user } = useAuth();
//   const permissions = user?.permissions || [];

//   // UI state
//   const [activeTab,  setActiveTab]  = useState<"record" | "list">("record");
//   const [toast,      setToast]      = useState<{msg:string; type:"success"|"error"|"info"}|null>(null);
//   const [filterDate, setFilterDate] = useState(todayStr());
//   const [filterEmp,  setFilterEmp]  = useState<number|"">("");

//   // ─── Pagination & Search ─────────────────────────────────────────────────
//   const [searchText, setSearchText] = useState("");
//   const [pageSize,   setPageSize]   = useState(10);
//   const [currentPage, setCurrentPage] = useState(1);

//   // form (shared: add + edit)
//   const [form,      setForm]      = useState(INIT_FORM);
//   const [editingId, setEditingId] = useState<number|null>(null);
//   const [editAbsId, setEditAbsId] = useState<number|null>(null);
//   const [editMode,  setEditMode]  = useState<"attendance"|"absence"|null>(null);

//   const showToast = (msg: string, type: "success"|"error"|"info" = "success") => {
//     setToast({ msg, type });
//     setTimeout(() => setToast(null), 3500);
//   };

//   const resetForm = () => {
//     setForm(INIT_FORM);
//     setEditingId(null);
//     setEditAbsId(null);
//     setEditMode(null);
//   };

//   // ─── Queries ─────────────────────────────────────────────────────────────
//   const { data: empData } = useQuery(GET_ALL_EMPLOYEES, {
//     variables: { branchId: user?.branchID ?? 0 },
//     skip: !user,
//   });
//   const employees: Employee[] = empData?.allEmployees || [];

//   const { data: attData, refetch } = useQuery(GET_ATTENDANCE, {
//     variables: {
//       employeeId: filterEmp || null,
//       fromDate: filterDate ? `${filterDate}T00:00:00Z` : null,
//       toDate:   filterDate ? `${filterDate}T23:59:59Z` : null,
//     },
//     skip: !user,
//   });
//   const records: AttendanceRecord[] = attData?.attendance || [];

//   // ─── Mutations ───────────────────────────────────────────────────────────
//   const [recordAttendance] = useMutation(RECORD_ATTENDANCE);
//   const [updateAttendance] = useMutation(UPDATE_ATTENDANCE);
//   const [deleteAttendance] = useMutation(DELETE_ATTENDANCE);
//   const [recordAbsence]    = useMutation(RECORD_ABSENCE);
//   const [updateAbsence]    = useMutation(UPDATE_ABSENCE);
//   const [deleteAbsence]    = useMutation(DELETE_ABSENCE);
//   const [approveAbsence]   = useMutation(APPROVE_ABSENCE);

//   // ─── Stats (من كل السجلات مش الصفحة الحالية) ─────────────────────────────
//   const stats = useMemo(() => ({
//     present: records.filter(r => r.status === "Present").length,
//     absent:  records.filter(r => r.status === "Absent").length,
//     leave:   records.filter(r => r.status === "Leave").length,
//     total:   records.length,
//   }), [records]);

//   // ─── Search + Pagination ─────────────────────────────────────────────────
//   const filteredRecords = useMemo(() => {
//     if (!searchText.trim()) return records;
//     const q = searchText.toLowerCase();
//     return records.filter(r =>
//       r.employeeName?.toLowerCase().includes(q) ||
//       r.branchName?.toLowerCase().includes(q)   ||
//       r.absenceReason?.toLowerCase().includes(q)
//     );
//   }, [records, searchText]);

//   const totalPages   = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
//   const safePage     = Math.min(currentPage, totalPages);
//   const pagedRecords = filteredRecords.slice((safePage - 1) * pageSize, safePage * pageSize);

//   const handleSearchChange = (val: string) => {
//     setSearchText(val);
//     setCurrentPage(1);
//   };

//   const handlePageSizeChange = (val: number) => {
//     setPageSize(val);
//     setCurrentPage(1);
//   };

//   // ─── Handlers ────────────────────────────────────────────────────────────
//   const handleSubmit = async () => {
//     if (!form.employeeId)     { showToast("يجب اختيار الموظف", "error");  return; }
//     if (!form.attendanceDate) { showToast("يجب تحديد التاريخ", "error"); return; }
//     try {
//       if (form.mode === "present") {
//         await recordAttendance({
//           variables: {
//             employeeId:     form.employeeId,
//             attendanceDate: new Date(form.attendanceDate).toISOString(),
//             checkIn:        form.checkIn  || null,
//             checkOut:       form.checkOut || null,
//             notes:          form.notes    || null,
//             branchId:       user?.branchID ?? 0,
//           },
//         });
//         showToast("✓ تم تسجيل الحضور بنجاح");
//       } else {
//         await recordAbsence({
//           variables: {
//             employeeId:  form.employeeId,
//             absenceDate: new Date(form.attendanceDate).toISOString(),
//             absenceType: form.absenceType,
//             reason:      form.reason || null,
//             branchId:    user?.branchID ?? 0,
//           },
//         });
//         showToast("✓ تم تسجيل الغياب/الإجازة بنجاح");
//       }
//       refetch();
//       resetForm();
//     } catch (err: any) {
//       showToast("خطأ: " + (err.message || "حدث خطأ"), "error");
//     }
//   };

//   const handleUpdateAttendance = async () => {
//     if (!editingId) return;
//     try {
//       await updateAttendance({
//         variables: {
//           attendanceId: editingId,
//           checkIn:      form.checkIn  || null,
//           checkOut:     form.checkOut || null,
//           status:       "Present",
//           notes:        form.notes    || null,
//         },
//       });
//       showToast("✓ تم تعديل سجل الحضور");
//       refetch(); resetForm(); setActiveTab("list");
//     } catch (err: any) {
//       showToast("خطأ في التعديل: " + err.message, "error");
//     }
//   };

//   const handleUpdateAbsence = async () => {
//     if (!editAbsId) return;
//     try {
//       await updateAbsence({
//         variables: {
//           absenceId:   editAbsId,
//           absenceType: form.absenceType,
//           reason:      form.reason || null,
//         },
//       });
//       showToast("✓ تم تعديل سجل الغياب");
//       refetch(); resetForm(); setActiveTab("list");
//     } catch (err: any) {
//       showToast("خطأ في التعديل: " + err.message, "error");
//     }
//   };

//   const handleDeleteAttendance = async (attendanceId: number) => {
//     if (!window.confirm("هل تريد حذف سجل الحضور؟")) return;
//     try {
//       await deleteAttendance({ variables: { attendanceId } });
//       showToast("✓ تم حذف سجل الحضور");
//       refetch();
//     } catch (err: any) {
//       showToast("خطأ في الحذف: " + err.message, "error");
//     }
//   };

//   const handleDeleteAbsence = async (absenceId: number) => {
//     if (!window.confirm("حذف الغياب سيحول الموظف لـ 'حاضر'. هل أنت متأكد؟")) return;
//     try {
//       await deleteAbsence({ variables: { absenceId } });
//       showToast("✓ تم حذف الغياب وتحويله لحضور");
//       refetch();
//     } catch (err: any) {
//       showToast("خطأ في الحذف: " + err.message, "error");
//     }
//   };

//   const handleApprove = async (absenceId: number) => {
//     try {
//       await approveAbsence({ variables: { absenceId } });
//       showToast("✓ تمت الموافقة على الإجازة");
//       refetch();
//     } catch {
//       showToast("خطأ في الموافقة", "error");
//     }
//   };
// // ── تحويل PT9H30M أو 09:30:00 لـ 09:30 ──
// const toTimeInput = (t?: string): string => {
//   if (!t) return "";
//   // صيغة ISO زي PT9H30M أو PT21H
//   if (t.toUpperCase().startsWith("PT")) {
//     const match = t.toUpperCase().match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
//     if (match) {
//       const h = String(match[1] || "0").padStart(2, "0");
//       const m = String(match[2] || "0").padStart(2, "0");
//       return `${h}:${m}`;
//     }
//     return "";
//   }
//   // صيغة عادية 09:30:00 أو 09:30
//   return t.substring(0, 5);
// };
//   const loadForEdit = (r: AttendanceRecord) => {
//     if (r.absenceID) {
//       setEditAbsId(r.absenceID);
//       setEditingId(r.attendanceID);
//       setEditMode("absence");
//       setForm({ ...INIT_FORM, employeeId: r.employeeID, attendanceDate: r.attendanceDate.split("T")[0], mode: "absent", absenceType: r.absenceType || "AnnualLeave", reason: r.absenceReason || "" });
//     } else {
//       setEditingId(r.attendanceID);
//       setEditAbsId(null);
//       setEditMode("attendance");
//       setForm({ ...INIT_FORM, employeeId: r.employeeID, attendanceDate: r.attendanceDate.split("T")[0], mode: "present",  checkIn:  toTimeInput(r.checkIn),
// checkOut: toTimeInput(r.checkOut)
//  || "", notes: r.notes || "" });
//     }
//     setActiveTab("record");
//   };

//   const isEditing  = !!editingId;
//   const selAbsInfo = ABSENCE_TYPES.find(t => t.value === form.absenceType);
//   const selEmpName = employees.find(e => e.employeeID === form.employeeId)?.fullName || "";

//   // ─── Pagination helper ────────────────────────────────────────────────────
//   const getPagesArray = () => {
//     const pages: (number|string)[] = [];
//     if (totalPages <= 7) {
//       for (let i = 1; i <= totalPages; i++) pages.push(i);
//     } else {
//       pages.push(1);
//       if (safePage > 3) pages.push("...");
//       for (let i = Math.max(2, safePage-1); i <= Math.min(totalPages-1, safePage+1); i++) pages.push(i);
//       if (safePage < totalPages - 2) pages.push("...");
//       pages.push(totalPages);
//     }
//     return pages;
//   };

//   // ─── JSX ─────────────────────────────────────────────────────────────────
//   return (
//     <>
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');
//         :root {
//           --green:#059669;--green-d:#047857;--green-l:#d1fae5;--green-t:#05966922;
//           --red:#dc2626;--red-d:#b91c1c;--red-l:#fee2e2;--red-t:#dc262622;
//           --amber:#d97706;--amber-l:#fef9c3;--amber-t:#d9770622;
//           --blue:#2563eb;--blue-l:#dbeafe;--blue-t:#2563eb22;--cyan:#0891b2;
//           --ink:#0f172a;--muted:#64748b;--border:#e2e8f0;
//           --card:#ffffff;--bg:#f1f5f9;
//           --radius:16px;--radius-sm:10px;
//           --shadow:0 2px 16px rgba(0,0,0,.07);
//           --shadow-md:0 6px 28px rgba(0,0,0,.11);
//         }
//         *{box-sizing:border-box;}
//         .am-root{font-family:'Cairo',sans-serif;direction:rtl;background:var(--bg);min-height:100vh;padding:2rem 1rem;}
//         .am-header{background:linear-gradient(135deg,#064e3b 0%,#059669 60%,#10b981 100%);border-radius:22px;padding:2rem 2.5rem;margin-bottom:2rem;color:white;display:flex;align-items:center;gap:1.2rem;box-shadow:0 10px 40px rgba(5,150,105,0.35),0 2px 0 rgba(255,255,255,.1) inset;position:relative;overflow:hidden;}
//         .am-header::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 80% 50%,rgba(255,255,255,.07) 0%,transparent 60%);}
//         .am-header-icon{width:58px;height:58px;background:rgba(255,255,255,.18);border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:1.7rem;backdrop-filter:blur(4px);flex-shrink:0;border:1px solid rgba(255,255,255,.25);}
//         .am-header h1{font-size:1.65rem;font-weight:900;margin:0;letter-spacing:-.5px;}
//         .am-header p{font-size:.84rem;margin:.2rem 0 0;opacity:.75;}
//         .am-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:2rem;}
//         @media(max-width:600px){.am-stats{grid-template-columns:repeat(2,1fr);}}
//         .am-stat{background:var(--card);border-radius:var(--radius);padding:1.2rem 1rem;text-align:center;box-shadow:var(--shadow);border-top:4px solid var(--sc,var(--green));transition:transform .2s,box-shadow .2s;cursor:default;}
//         .am-stat:hover{transform:translateY(-4px);box-shadow:var(--shadow-md);}
//         .am-stat .sn{font-size:2.1rem;font-weight:900;color:var(--sc,var(--green));line-height:1;}
//         .am-stat .sl{font-size:.75rem;color:var(--muted);margin-top:.35rem;font-weight:600;}
//         .am-tabs{display:flex;gap:.5rem;background:var(--card);border-radius:14px;padding:.4rem;margin-bottom:1.5rem;box-shadow:var(--shadow);}
//         .am-tab{flex:1;padding:.65rem 1rem;border:none;background:transparent;border-radius:var(--radius-sm);font-family:'Cairo',sans-serif;font-weight:700;font-size:.88rem;color:var(--muted);cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:.5rem;}
//         .am-tab.active{background:var(--green);color:white;box-shadow:0 4px 14px rgba(5,150,105,.3);}
//         .am-tab .badge{background:rgba(255,255,255,.25);padding:.1rem .45rem;border-radius:20px;font-size:.72rem;font-weight:800;}
//         .am-tab:not(.active) .badge{background:#e0e7ff;color:#3730a3;}
//         .am-card{background:var(--card);border-radius:20px;padding:2rem;box-shadow:var(--shadow);}
//         .edit-banner{background:linear-gradient(90deg,#eff6ff,#dbeafe);border:1.5px solid #bfdbfe;border-radius:12px;padding:.75rem 1rem;margin-bottom:1.5rem;display:flex;align-items:center;gap:.7rem;font-size:.88rem;font-weight:700;color:#1e40af;}
//         .edit-banner .cancel-btn{margin-right:auto;padding:.3rem .75rem;border-radius:8px;border:1.5px solid #93c5fd;background:transparent;color:#1e40af;font-family:'Cairo',sans-serif;font-weight:700;font-size:.78rem;cursor:pointer;transition:all .2s;}
//         .edit-banner .cancel-btn:hover{background:#dbeafe;}
//         .mode-toggle{display:flex;gap:.6rem;margin-bottom:1.6rem;}
//         .mode-btn{flex:1;padding:.8rem;border-radius:12px;border:2px solid var(--border);font-family:'Cairo',sans-serif;font-weight:800;font-size:.9rem;cursor:pointer;transition:all .2s;background:var(--card);display:flex;align-items:center;justify-content:center;gap:.5rem;color:var(--muted);}
//         .mode-btn:hover{border-color:#94a3b8;}
//         .mode-btn.m-present{border-color:var(--green);background:var(--green-l);color:#064e3b;}
//         .mode-btn.m-absent{border-color:var(--red);background:var(--red-l);color:#7f1d1d;}
//         .am-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.2rem;}
//         @media(max-width:640px){.am-grid{grid-template-columns:1fr;}}
//         .am-grid .full{grid-column:1/-1;}
//         .am-field label{display:flex;font-weight:700;font-size:.83rem;color:#374151;margin-bottom:.4rem;align-items:center;gap:.35rem;}
//         .am-field label .req{color:var(--red);}
//         .am-field .form-control,.am-field .form-select{border:2px solid var(--border);border-radius:12px;padding:.65rem 1rem;font-family:'Cairo',sans-serif;font-size:.9rem;width:100%;transition:border-color .2s,box-shadow .2s;background:white;color:var(--ink);}
//         .am-field .form-control:focus,.am-field .form-select:focus{border-color:var(--green);box-shadow:0 0 0 4px var(--green-t);outline:none;}
//         .abs-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.7rem;margin-top:.4rem;}
//         .abs-card{padding:.85rem .7rem;border-radius:12px;border:2px solid var(--border);cursor:pointer;transition:all .2s;text-align:center;background:white;}
//         .abs-card:hover{border-color:#94a3b8;transform:translateY(-1px);}
//         .abs-card.sel{border-color:var(--ac,var(--green));background:var(--abg,var(--green-t));}
//         .abs-card i{font-size:1.3rem;display:block;margin-bottom:.35rem;}
//         .abs-card span{font-size:.78rem;font-weight:800;display:block;line-height:1.3;}
//         .am-submit{width:100%;padding:.9rem;border:none;border-radius:14px;font-family:'Cairo',sans-serif;font-weight:900;font-size:1rem;cursor:pointer;transition:all .25s;margin-top:1.5rem;display:flex;align-items:center;justify-content:center;gap:.6rem;letter-spacing:.3px;}
//         .am-submit.s-present{background:var(--green);color:white;}
//         .am-submit.s-present:hover{background:var(--green-d);box-shadow:0 6px 22px rgba(5,150,105,.4);transform:translateY(-1px);}
//         .am-submit.s-absent{background:var(--red);color:white;}
//         .am-submit.s-absent:hover{background:var(--red-d);box-shadow:0 6px 22px rgba(220,38,38,.4);transform:translateY(-1px);}
//         .am-submit.s-edit{background:var(--blue);color:white;}
//         .am-submit.s-edit:hover{background:#1d4ed8;box-shadow:0 6px 22px rgba(37,99,235,.4);transform:translateY(-1px);}

//         /* ── Filter + Search + PageSize bar ── */
//         .filter-bar{display:flex;gap:.7rem;margin-bottom:1rem;flex-wrap:wrap;background:#f8fafc;border-radius:14px;padding:.85rem;border:1.5px solid var(--border);}
//         .filter-bar label{font-size:.78rem;font-weight:700;color:var(--muted);margin-bottom:.25rem;display:block;}
//         .filter-group{flex:1;min-width:140px;}
//         .filter-bar .form-control,.filter-bar .form-select{border:2px solid var(--border);border-radius:10px;padding:.55rem .9rem;font-family:'Cairo',sans-serif;font-size:.88rem;width:100%;transition:border-color .2s;}
//         .filter-bar .form-control:focus,.filter-bar .form-select:focus{border-color:var(--green);outline:none;}

//         /* ── Search box ── */
//         .search-wrap{position:relative;flex:1;min-width:180px;}
//         .search-wrap i{position:absolute;right:.9rem;top:50%;transform:translateY(-50%);color:var(--muted);font-size:.85rem;pointer-events:none;}
//         .search-wrap input{padding-right:2.3rem !important;}

//         /* ── Page size + info bar ── */
//         .pg-meta{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.6rem;margin-bottom:.85rem;}
//         .pg-meta-info{font-size:.8rem;color:var(--muted);font-weight:600;}
//         .pg-size-wrap{display:flex;align-items:center;gap:.5rem;font-size:.8rem;color:var(--muted);font-weight:600;}
//         .pg-size-wrap select{border:2px solid var(--border);border-radius:8px;padding:.3rem .6rem;font-family:'Cairo',sans-serif;font-size:.82rem;background:white;cursor:pointer;}
//         .pg-size-wrap select:focus{border-color:var(--green);outline:none;}

//         /* ── Pagination ── */
//         .pagination{display:flex;align-items:center;justify-content:center;gap:.35rem;margin-top:1.2rem;flex-wrap:wrap;}
//         .pg-btn{min-width:36px;height:36px;padding:0 .6rem;border:2px solid var(--border);border-radius:9px;background:white;font-family:'Cairo',sans-serif;font-weight:700;font-size:.82rem;color:var(--ink);cursor:pointer;transition:all .18s;display:flex;align-items:center;justify-content:center;}
//         .pg-btn:hover:not(:disabled):not(.active){border-color:var(--green);color:var(--green);background:var(--green-l);}
//         .pg-btn.active{background:var(--green);color:white;border-color:var(--green);box-shadow:0 3px 10px rgba(5,150,105,.3);}
//         .pg-btn:disabled{opacity:.35;cursor:not-allowed;}
//         .pg-btn.dots{border-color:transparent;background:transparent;cursor:default;color:var(--muted);}

//         /* ── Records ── */
//         .am-records{display:flex;flex-direction:column;gap:.75rem;}
//         .am-rec{border-radius:var(--radius);border:1.5px solid var(--border);padding:1rem 1.2rem;display:flex;align-items:center;gap:1rem;transition:all .2s;background:#f8fafc;}
//         .am-rec:hover{background:white;border-color:#6ee7b7;box-shadow:0 4px 18px rgba(5,150,105,.1);}
//         .am-rec-avatar{width:46px;height:46px;min-width:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1rem;font-weight:900;color:white;}
//         .am-rec-body{flex:1;min-width:0;}
//         .am-rec-name{font-weight:800;font-size:.92rem;color:var(--ink);}
//         .am-rec-meta{display:flex;gap:.6rem;margin-top:.3rem;flex-wrap:wrap;align-items:center;}
//         .am-rec-meta > span{font-size:.76rem;color:var(--muted);display:flex;align-items:center;gap:.2rem;}
//         .s-pill{display:inline-flex;align-items:center;gap:.3rem;padding:.2rem .75rem;border-radius:20px;font-size:.74rem;font-weight:800;}
//         .abs-pill{font-size:.72rem;padding:.2rem .6rem;border-radius:20px;font-weight:700;}
//         .am-rec-actions{display:flex;gap:.4rem;flex-shrink:0;}
//         .arc-btn{width:34px;height:34px;border:none;border-radius:9px;cursor:pointer;font-size:.82rem;display:flex;align-items:center;justify-content:center;transition:all .2s;}
//         .arc-btn.edit{background:#eff6ff;color:var(--blue);}
//         .arc-btn.edit:hover{background:var(--blue);color:white;}
//         .arc-btn.del{background:#fef2f2;color:var(--red);}
//         .arc-btn.del:hover{background:var(--red);color:white;}
//         .arc-btn.undel{background:#f0fdf4;color:var(--green);}
//         .arc-btn.undel:hover{background:var(--green);color:white;}
//         .approve-btn{padding:.35rem .85rem;border-radius:9px;border:1.5px solid var(--green);background:transparent;color:var(--green);font-family:'Cairo',sans-serif;font-weight:800;font-size:.76rem;cursor:pointer;transition:all .2s;white-space:nowrap;}
//         .approve-btn:hover{background:var(--green);color:white;}
//         .approved-badge{padding:.3rem .75rem;border-radius:9px;background:var(--green-l);color:#065f46;font-size:.74rem;font-weight:800;display:flex;align-items:center;gap:.3rem;}
//         .am-toast{position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);z-index:9999;min-width:280px;max-width:420px;padding:.9rem 1.4rem;border-radius:14px;display:flex;align-items:center;gap:.8rem;font-family:'Cairo',sans-serif;font-weight:700;font-size:.92rem;box-shadow:0 10px 40px rgba(0,0,0,.2);animation:toastin .3s cubic-bezier(.34,1.56,.64,1);}
//         @keyframes toastin{from{opacity:0;transform:translateX(-50%) translateY(24px) scale(.95);}to{opacity:1;transform:translateX(-50%) translateY(0) scale(1);}}
//         .am-toast.success{background:#0d2b1f;color:#4ade80;border:1.5px solid #16a34a;}
//         .am-toast.error{background:#2d0f0f;color:#f87171;border:1.5px solid #dc2626;}
//         .am-toast.info{background:#0f1e36;color:#60a5fa;border:1.5px solid #2563eb;}
//         .am-empty{text-align:center;padding:3.5rem 2rem;color:#94a3b8;}
//         .am-empty i{font-size:2.8rem;display:block;margin-bottom:1rem;opacity:.6;}
//         .am-empty p{font-size:.9rem;font-weight:600;margin:0;}
//         .am-divider{border:none;border-top:1.5px solid var(--border);margin:1.5rem 0;}
//       `}</style>

//       <div className="am-root">

//         {process.env.NODE_ENV === "development" && (
//           <div style={{background:"#1e293b",color:"#94a3b8",fontSize:".75rem",fontFamily:"monospace",padding:".7rem 1rem",borderRadius:"10px",marginBottom:"1rem",lineHeight:1.7}}>
//             <strong style={{color:"#60a5fa"}}>DEBUG</strong> |
//             userID: <span style={{color:"#4ade80"}}>{user?.userID}</span> |
//             branchID: <span style={{color:"#4ade80"}}>{user?.branchID ?? 0} {!user?.branchID ? "(مدير - 0)" : ""}</span> |
//             permissions: <span style={{color:"#fbbf24"}}>{permissions.length === 0 ? "⚠️ لا توجد permissions!" : permissions.join(", ")}</span>
//           </div>
//         )}

//         {/* Header */}
//         <div className="am-header">
//           <div className="am-header-icon"><i className="fas fa-calendar-check"/></div>
//           <div>
//             <h1>الحضور والانصراف</h1>
//             <p>تسجيل ومتابعة حضور الموظفين والإجازات والغياب</p>
//           </div>
//         </div>

//         {/* Stats */}
//         <div className="am-stats">
//           <div className="am-stat" style={{"--sc":"var(--green)"} as any}>
//             <div className="sn">{stats.present}</div>
//             <div className="sl"><i className="fas fa-circle-check me-1"/>حاضرون</div>
//           </div>
//           <div className="am-stat" style={{"--sc":"var(--red)"} as any}>
//             <div className="sn">{stats.absent}</div>
//             <div className="sl"><i className="fas fa-circle-xmark me-1"/>غائبون</div>
//           </div>
//           <div className="am-stat" style={{"--sc":"var(--amber)"} as any}>
//             <div className="sn">{stats.leave}</div>
//             <div className="sl"><i className="fas fa-calendar-minus me-1"/>إجازات</div>
//           </div>
//           <div className="am-stat" style={{"--sc":"#6366f1"} as any}>
//             <div className="sn">{stats.total}</div>
//             <div className="sl"><i className="fas fa-users me-1"/>الإجمالي</div>
//           </div>
//         </div>

//         {/* Tabs */}
//         <div className="am-tabs">
//           <button className={`am-tab ${activeTab==="record"?"active":""}`} onClick={()=>setActiveTab("record")}>
//             <i className={`fas fa-${isEditing?"pen-to-square":"plus-circle"}`}/>
//             {isEditing ? "تعديل السجل" : "تسجيل حضور / غياب"}
//           </button>
//           <button className={`am-tab ${activeTab==="list"?"active":""}`} onClick={()=>setActiveTab("list")}>
//             <i className="fas fa-list-check"/>
//             السجلات
//             <span className="badge">{filteredRecords.length}</span>
//           </button>
//         </div>

//         {/* ══ RECORD TAB ══ */}
//         {activeTab === "record" && (
//           <div className="am-card">
//             {isEditing && (
//               <div className="edit-banner">
//                 <i className="fas fa-pen-to-square"/>
//                 وضع التعديل — <strong>{selEmpName}</strong> &nbsp;|&nbsp; {form.attendanceDate}
//                 <button className="cancel-btn" onClick={resetForm}>
//                   <i className="fas fa-xmark me-1"/>إلغاء التعديل
//                 </button>
//               </div>
//             )}

//             {!isEditing && (
//               <div className="mode-toggle">
//                 <button className={`mode-btn ${form.mode==="present"?"m-present":""}`} onClick={()=>setForm(f=>({...f,mode:"present"}))}>
//                   <i className="fas fa-circle-check"/>تسجيل حضور
//                 </button>
//                 <button className={`mode-btn ${form.mode==="absent"?"m-absent":""}`} onClick={()=>setForm(f=>({...f,mode:"absent"}))}>
//                   <i className="fas fa-circle-xmark"/>تسجيل غياب / إجازة
//                 </button>
//               </div>
//             )}

//             <div className="am-grid">
//               <div className="am-field full">
//                 <label><i className="fas fa-user" style={{color:"var(--green)"}}/>الموظف <span className="req">*</span></label>
//                 <select className="form-select" value={form.employeeId || ""} disabled={isEditing} onChange={e=>setForm(f=>({...f,employeeId:Number(e.target.value)}))}>
//                   <option value="">— اختر الموظف —</option>
//                   {employees.map((e:Employee)=>(
//                     <option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>
//                   ))}
//                 </select>
//               </div>

//               <div className="am-field full">
//                 <label><i className="fas fa-calendar" style={{color:"var(--green)"}}/>التاريخ <span className="req">*</span></label>
//                 <input type="date" className="form-control" value={form.attendanceDate} disabled={isEditing} onChange={e=>setForm(f=>({...f,attendanceDate:e.target.value}))}/>
//               </div>

//               {form.mode === "present" && <>
//                 <div className="am-field">
//                   <label><i className="fas fa-right-to-bracket" style={{color:"var(--green)"}}/>وقت الحضور</label>
//                   <input type="time" className="form-control" value={form.checkIn} onChange={e=>setForm(f=>({...f,checkIn:e.target.value}))}/>
//                 </div>
//                 <div className="am-field">
//                   <label><i className="fas fa-right-from-bracket" style={{color:"var(--muted)"}}/>وقت الانصراف</label>
//                   <input type="time" className="form-control" value={form.checkOut} onChange={e=>setForm(f=>({...f,checkOut:e.target.value}))}/>
//                 </div>
//                 <div className="am-field full">
//                   <label><i className="fas fa-note-sticky" style={{color:"var(--amber)"}}/>ملاحظات</label>
//                   <input type="text" className="form-control" placeholder="اختياري..." value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}/>
//                 </div>
//               </>}

//               {form.mode === "absent" && <>
//                 <div className="am-field full">
//                   <label><i className="fas fa-tags" style={{color:"var(--red)"}}/>نوع الغياب / الإجازة <span className="req">*</span></label>
//                   <div className="abs-grid">
//                     {ABSENCE_TYPES.map(t=>(
//                       <div key={t.value} className={`abs-card ${form.absenceType===t.value?"sel":""}`} style={{"--ac":t.color,"--abg":t.color+"22"} as any} onClick={()=>setForm(f=>({...f,absenceType:t.value}))}>
//                         <i className={`fas ${t.icon}`} style={{color:t.color}}/>
//                         <span style={{color:form.absenceType===t.value?t.color:"#374151"}}>{t.label}</span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//                 <div className="am-field full">
//                   <label><i className="fas fa-comment" style={{color:"var(--muted)"}}/>سبب الغياب</label>
//                   <input type="text" className="form-control" placeholder="اختياري — مطلوب للغياب غير المصرح..." value={form.reason} onChange={e=>setForm(f=>({...f,reason:e.target.value}))}/>
//                 </div>
//               </>}
//             </div>

//             <hr className="am-divider"/>

//             {isEditing ? (
//               <button className="am-submit s-edit" onClick={editMode==="attendance" ? handleUpdateAttendance : handleUpdateAbsence}>
//                 <i className="fas fa-floppy-disk"/>حفظ التعديلات
//               </button>
//             ) : (
//               <button className={`am-submit ${form.mode==="present"?"s-present":"s-absent"}`} onClick={handleSubmit}>
//                 <i className={`fas fa-${form.mode==="present"?"check":"xmark"}`}/>
//                 {form.mode==="present" ? "تسجيل الحضور" : `تسجيل ${selAbsInfo?.label || "الغياب"}`}
//               </button>
//             )}
//           </div>
//         )}

//         {/* ══ LIST TAB ══ */}
//         {activeTab === "list" && (
//           <div className="am-card">

//             {/* Filter bar */}
//             <div className="filter-bar">
//               <div className="filter-group">
//                 <label><i className="fas fa-calendar me-1"/>التاريخ</label>
//                 <input type="date" className="form-control" value={filterDate}
//                   onChange={e=>{ setFilterDate(e.target.value); setCurrentPage(1); refetch(); }}/>
//               </div>
//               <div className="filter-group">
//                 <label><i className="fas fa-user me-1"/>الموظف</label>
//                 <select className="form-select" value={filterEmp}
//                   onChange={e=>{ setFilterEmp(e.target.value ? Number(e.target.value) : ""); setCurrentPage(1); refetch(); }}>
//                   <option value="">كل الموظفين</option>
//                   {employees.map((e:Employee)=>(
//                     <option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>
//                   ))}
//                 </select>
//               </div>
//               {/* Search */}
//               <div className="filter-group search-wrap">
//                 <label><i className="fas fa-magnifying-glass me-1"/>بحث</label>
//                 <div style={{position:"relative"}}>
//                   <i className="fas fa-magnifying-glass" style={{position:"absolute",right:".9rem",top:"50%",transform:"translateY(-50%)",color:"var(--muted)",fontSize:".85rem",pointerEvents:"none"}}/>
//                   <input
//                     type="text"
//                     className="form-control"
//                     placeholder="ابحث بالاسم أو السبب..."
//                     value={searchText}
//                     style={{paddingRight:"2.3rem"}}
//                     onChange={e=>handleSearchChange(e.target.value)}
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Page size + info */}
//             <div className="pg-meta">
//               <div className="pg-meta-info">
//                 {filteredRecords.length === 0 ? "لا توجد نتائج" :
//                   `عرض ${Math.min((safePage-1)*pageSize+1, filteredRecords.length)}–${Math.min(safePage*pageSize, filteredRecords.length)} من ${filteredRecords.length} سجل`
//                 }
//                 {searchText && <span style={{marginRight:".4rem",color:"var(--blue)",fontWeight:700}}>(نتائج البحث: "{searchText}")</span>}
//               </div>
//               <div className="pg-size-wrap">
//                 <span>عدد الصفوف:</span>
//                 <select value={pageSize} onChange={e=>handlePageSizeChange(Number(e.target.value))}>
//                   {PAGE_SIZE_OPTIONS.map(s=>(
//                     <option key={s} value={s}>{s}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {filteredRecords.length === 0 ? (
//               <div className="am-empty">
//                 <i className="fas fa-calendar-xmark"/>
//                 <p>{searchText ? "لا توجد نتائج تطابق البحث" : "لا توجد سجلات لهذا التاريخ"}</p>
//               </div>
//             ) : (
//               <>
//                 <div className="am-records">
//                   {pagedRecords.map((r:AttendanceRecord) => {
//                     const st      = STATUS_META[r.status] || STATUS_META.Absent;
//                     const initials = r.employeeName?.split(" ").map((w:string)=>w[0]).join("").slice(0,2) || "؟";
//                     const absInfo  = ABSENCE_TYPES.find(t => t.value === r.absenceType);

//                     return (
//                       <div key={r.attendanceID} className="am-rec">
//                         <div className="am-rec-avatar" style={{background:`linear-gradient(135deg,${st.color}99,${st.color})`}}>
//                           {initials}
//                         </div>
//                         <div className="am-rec-body">
//                           <div className="am-rec-name">
//                             {r.employeeName}
//                             {r.branchName && <small style={{color:"var(--muted)",fontWeight:500,marginRight:".4rem"}}>— {r.branchName}</small>}
//                           </div>
//                           <div className="am-rec-meta">
//                             <span>
//                               <span className="s-pill" style={{background:st.bg,color:st.color}}>
//                                 <i className={`fas ${st.icon}`}/>{st.label}
//                               </span>
//                             </span>
//                             {r.checkIn  && <span><i className="fas fa-right-to-bracket"/>{fmtTime(r.checkIn)}</span>}
//                             {r.checkOut && <span><i className="fas fa-right-from-bracket"/>{fmtTime(r.checkOut)}</span>}
//                             {r.workMinutes != null && r.workMinutes > 0 && <span><i className="fas fa-clock"/>{fmtMins(r.workMinutes)}</span>}
//                             {absInfo && (
//                               <span>
//                                 <span className="abs-pill" style={{background:absInfo.color+"22",color:absInfo.color}}>
//                                   <i className={`fas ${absInfo.icon} me-1`}/>{absInfo.label}
//                                 </span>
//                               </span>
//                             )}
//                             {r.absenceReason && <span><i className="fas fa-comment"/>{r.absenceReason}</span>}
//                           </div>
//                         </div>
//                         <div className="am-rec-actions">
//                           {r.absenceID && r.absenceType !== "UnauthorizedAbsence" && (
//                             r.isApproved
//                               ? <span className="approved-badge"><i className="fas fa-circle-check"/>معتمد</span>
//                               : <button className="approve-btn" onClick={()=>handleApprove(r.absenceID!)}><i className="fas fa-check me-1"/>اعتماد</button>
//                           )}
//                           <button className="arc-btn edit" title="تعديل" onClick={()=>loadForEdit(r)}><i className="fas fa-pen"/></button>
//                           {r.absenceID && (
//                             <button className="arc-btn undel" title="إلغاء الغياب وتحويله لحضور" onClick={()=>handleDeleteAbsence(r.absenceID!)}><i className="fas fa-user-check"/></button>
//                           )}
//                           <button className="arc-btn del" title="حذف السجل كاملاً" onClick={()=>handleDeleteAttendance(r.attendanceID)}><i className="fas fa-trash"/></button>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>

//                 {/* ── Pagination ── */}
//                 {totalPages > 1 && (
//                   <div className="pagination">
//                     <button className="pg-btn" disabled={safePage === 1} onClick={()=>setCurrentPage(1)} title="الأول">
//                       <i className="fas fa-angles-right"/>
//                     </button>
//                     <button className="pg-btn" disabled={safePage === 1} onClick={()=>setCurrentPage(p=>p-1)} title="السابق">
//                       <i className="fas fa-angle-right"/>
//                     </button>

//                     {getPagesArray().map((p, i) =>
//                       p === "..." ? (
//                         <button key={`dots-${i}`} className="pg-btn dots">•••</button>
//                       ) : (
//                         <button key={p} className={`pg-btn ${safePage === p ? "active" : ""}`} onClick={()=>setCurrentPage(Number(p))}>
//                           {p}
//                         </button>
//                       )
//                     )}

//                     <button className="pg-btn" disabled={safePage === totalPages} onClick={()=>setCurrentPage(p=>p+1)} title="التالي">
//                       <i className="fas fa-angle-left"/>
//                     </button>
//                     <button className="pg-btn" disabled={safePage === totalPages} onClick={()=>setCurrentPage(totalPages)} title="الأخير">
//                       <i className="fas fa-angles-left"/>
//                     </button>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//         )}
//       </div>

//       {toast && (
//         <div className={`am-toast ${toast.type}`}>
//           <i className={`fas fa-${toast.type==="success"?"circle-check":toast.type==="error"?"circle-xmark":"circle-info"}`}/>
//           {toast.msg}
//         </div>
//       )}
//     </>
//   );
// };

// export default AttendanceManager;