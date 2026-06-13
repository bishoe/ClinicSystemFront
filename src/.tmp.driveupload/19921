 import { useState, useMemo, useRef, useEffect } from "react";
import { useQuery, gql, useLazyQuery } from "@apollo/client";
import React from "react";

// ── Queries ──────────────────────────────────────────────────────
const SEARCH_PATIENTS = gql`
  query SearchPatientsForDropdown($filter: PatientSearchFilterInput) {
    patients(filter: $filter) {
      patientID
      fullName
      phoneNumber
    }
  }
`;

const GET_INBODY = gql`
  query GetInBodyTracking($patientId: Int!, $fromDate: DateTime, $toDate: DateTime) {
    inBodyTracking(patientId: $patientId, fromDate: $fromDate, toDate: $toDate) {
      patientID
      patientName
      totalScans
      firstWeight   lastWeight   weightChange
      firstBMI      lastBMI      bmiChange
      firstFatPct   lastFatPct   fatPctChange
      firstMuscleMass lastMuscleMass muscleChange
      scans {
        inBodyResultID recordID recordDate
        weight skeletalMuscleMass bodyFatMass
        bmi percentBodyFat totalBodyWater
        visceralFatLevel basalMetabolicRate
        bodyType metabolicAge idealBodyWeight degreeOfObesity
        indicatorBMI indicatorFatPct indicatorVisceralFat indicatorMuscleMass
        weightChangePrev bmiChangePrev fatPctChangePrev muscleChangePrev
      }
    }
  }
`;

// ── Types ─────────────────────────────────────────────────────────
interface Scan {
  inBodyResultID: number; recordID: number; recordDate: string;
  weight: number; skeletalMuscleMass?: number; bodyFatMass?: number;
  bmi?: number; percentBodyFat?: number; totalBodyWater?: number;
  visceralFatLevel?: number; basalMetabolicRate?: number;
  bodyType?: string; metabolicAge?: number; idealBodyWeight?: number;
  degreeOfObesity?: number;
  indicatorBMI?: string; indicatorFatPct?: string;
  indicatorVisceralFat?: string; indicatorMuscleMass?: string;
  weightChangePrev?: number; bmiChangePrev?: number;
  fatPctChangePrev?: number; muscleChangePrev?: number;
}
interface InBodyData {
  patientID: number; patientName: string; totalScans: number;
  firstWeight: number; lastWeight: number; weightChange: number;
  firstBMI?: number; lastBMI?: number; bmiChange?: number;
  firstFatPct?: number; lastFatPct?: number; fatPctChange?: number;
  firstMuscleMass?: number; lastMuscleMass?: number; muscleChange?: number;
  scans: Scan[];
}

const PAGE_SIZE_OPTIONS = [5, 10, 20];

function fmt(d: string) {
  return new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });
}
function fmtN(n?: number | null, dec = 1) {
  return n != null ? n.toLocaleString("ar-EG", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : "—";
}

function ChangeChip({ val, unit = "", inverse = false }: { val?: number | null; unit?: string; inverse?: boolean }) {
  if (val == null || val === 0) return <span style={{ color: "#94a3b8", fontSize: 11 }}>—</span>;
  const improved = inverse ? val > 0 : val < 0;
  const color = improved ? "#16a34a" : "#dc2626";
  const bg    = improved ? "#dcfce7" : "#fee2e2";
  const icon  = val < 0 ? "fa-arrow-down" : "fa-arrow-up";
  return (
    <span style={{ background: bg, color, borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
      <i className={`fas ${icon}`} style={{ fontSize: 9 }} />
      {Math.abs(val).toFixed(1)}{unit}
    </span>
  );
}

function IndicatorBadge({ v }: { v?: string | null }) {
  if (!v) return <span style={{ color: "#cbd5e1", fontSize: 11 }}>—</span>;
  const map: Record<string, { bg: string; fg: string }> = {
    normal: { bg: "#dcfce7", fg: "#15803d" },
    high:   { bg: "#fee2e2", fg: "#b91c1c" },
    low:    { bg: "#dbeafe", fg: "#1d4ed8" },
  };
  const key = Object.keys(map).find(k => v.toLowerCase().includes(k));
  const c = key ? map[key] : { bg: "#f1f5f9", fg: "#475569" };
  return <span style={{ background: c.bg, color: c.fg, borderRadius: 20, padding: "2px 9px", fontSize: 11, fontWeight: 700 }}>{v}</span>;
}

function MiniChart({ scans, field, color }: { scans: Scan[]; field: keyof Scan; color: string }) {
  const vals = scans.map(s => s[field] as number | undefined).filter((v): v is number => v != null);
  if (vals.length < 2) return <span style={{ fontSize: 11, color: "#94a3b8" }}>لا يوجد رسم</span>;
  const min = Math.min(...vals); const max = Math.max(...vals);
  const range = max - min || 1;
  const W = 120; const H = 36; const pad = 4;
  const pts = vals.map((v, i) => {
    const x = pad + (i / (vals.length - 1)) * (W - pad * 2);
    const y = H - pad - ((v - min) / range) * (H - pad * 2);
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W, height: H }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      {vals.map((v, i) => {
        const x = pad + (i / (vals.length - 1)) * (W - pad * 2);
        const y = H - pad - ((v - min) / range) * (H - pad * 2);
        return <circle key={i} cx={x} cy={y} r={2.5} fill={color} />;
      })}
    </svg>
  );
}

export default function InBodyTrackingPage() {
  const [pid, setPid]           = useState("");
  const [patientLabel, setLabel]= useState("");
  const [search, setSearch]     = useState("");
  const [dropOpen, setDropOpen] = useState(false);
  const [from, setFrom]         = useState("");
  const [to, setTo]             = useState("");
  const [submitted, setSub]     = useState(false);
  const [page, setPage]         = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortDesc, setSortDesc] = useState(true);
  const dropRef                 = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const [searchPatients, { data: searchData, loading: searchLoading }] = useLazyQuery(SEARCH_PATIENTS);
  useEffect(() => {
    if (!search.trim()) return;
    const t = setTimeout(() => {
      searchPatients({ variables: { filter: { searchTerm: search, page: 1, pageSize: 10 } } });
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const patients = searchData?.patients ?? [];

  const { data, loading, error } = useQuery<{ inBodyTracking: InBodyData }>(GET_INBODY, {
    variables: { patientId: parseInt(pid), fromDate: from || null, toDate: to || null },
    skip: !submitted || !pid,
    fetchPolicy: "cache-and-network",
  });

  const r = data?.inBodyTracking;

  const sortedScans = useMemo(() => {
    if (!r) return [];
    return [...r.scans].sort((a, b) =>
      sortDesc
        ? new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime()
        : new Date(a.recordDate).getTime() - new Date(b.recordDate).getTime()
    );
  }, [r, sortDesc]);

  const totalPages = Math.ceil(sortedScans.length / pageSize);
  const paginated  = sortedScans.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <style>{`
        .ib-page { background: #f0f4f8; min-height: 100vh; padding: 24px; font-family: 'Segoe UI', Tahoma, Arial, sans-serif; direction: rtl; }
        .ib-header { background: linear-gradient(135deg, #4c0080 0%, #a855f7 100%); border-radius: 16px; padding: 28px 32px; margin-bottom: 22px; color: #fff; position: relative; overflow: hidden; }
        .ib-header::after  { content:''; position:absolute; top:-50px; left:-50px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,.05); pointer-events:none; }
        .ib-header::before { content:''; position:absolute; bottom:-60px; right:40px; width:260px; height:260px; border-radius:50%; background:rgba(255,255,255,.04); pointer-events:none; }
        .ib-header h4 { font-size:22px; font-weight:700; margin:0 0 4px; }
        .ib-header p  { font-size:13px; margin:0; opacity:.75; }
        .filter-card { background:#fff; border-radius:14px; padding:20px 24px; margin-bottom:20px; box-shadow:0 1px 6px rgba(0,0,0,.07); border:1px solid #e8edf2; }
        .filter-card .form-label { font-size:12px; font-weight:600; color:#64748b; margin-bottom:6px; display:block; }
        .filter-card .form-control { border-radius:10px; border:1.5px solid #e2e8f0; font-size:14px; padding:9px 14px; width:100%; outline:none; transition:border-color .2s, box-shadow .2s; }
        .filter-card .form-control:focus { border-color:#a855f7; box-shadow:0 0 0 3px rgba(168,85,247,.12); }
        .btn-search { background:linear-gradient(135deg,#a855f7,#7c3aed); color:#fff; border:none; border-radius:10px; padding:10px 28px; font-size:14px; font-weight:600; cursor:pointer; transition:all .2s; }
        .btn-search:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 4px 16px rgba(168,85,247,.35); }
        .btn-search:disabled { opacity:.55; cursor:not-allowed; }
        .btn-reset { background:#f1f5f9; color:#475569; border:1.5px solid #e2e8f0; border-radius:10px; padding:10px 16px; font-size:14px; cursor:pointer; transition:all .2s; }
        .btn-reset:hover { background:#e2e8f0; }
        .kpi-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:14px; margin-bottom:20px; }
        .kpi-card { background:#fff; border-radius:14px; padding:18px 20px; border:1px solid #e8edf2; box-shadow:0 1px 6px rgba(0,0,0,.06); }
        .kpi-top  { display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; }
        .kpi-icon { width:44px; height:44px; border-radius:11px; display:flex; align-items:center; justify-content:center; font-size:18px; }
        .kpi-vals { display:flex; align-items:baseline; gap:6px; margin-bottom:4px; }
        .kpi-now  { font-size:22px; font-weight:700; color:#1e293b; }
        .kpi-prev { font-size:12px; color:#94a3b8; }
        .kpi-label { font-size:12px; color:#94a3b8; }
        .table-card { background:#fff; border-radius:14px; box-shadow:0 1px 6px rgba(0,0,0,.07); border:1px solid #e8edf2; overflow:hidden; }
        .toolbar { padding:14px 20px; border-bottom:1px solid #f1f5f9; display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
        .toolbar select { border-radius:9px; border:1.5px solid #e2e8f0; padding:7px 12px; font-size:13px; color:#475569; outline:none; }
        .ib-table { width:100%; border-collapse:collapse; font-size:13px; }
        .ib-table thead th { padding:12px 13px; text-align:right; font-size:11.5px; font-weight:600; color:#64748b; background:#f8fafc; border-bottom:2px solid #e8edf2; white-space:nowrap; cursor:pointer; user-select:none; }
        .ib-table thead th:hover { color:#a855f7; }
        .ib-table tbody tr { border-bottom:1px solid #f1f5f9; transition:background .15s; }
        .ib-table tbody tr:hover { background:#fdf4ff; }
        .ib-table td { padding:11px 13px; vertical-align:middle; color:#334155; }
        .pg-bar { padding:13px 20px; border-top:1px solid #f1f5f9; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; }
        .pg-info { font-size:13px; color:#94a3b8; }
        .pg-btns { display:flex; gap:3px; }
        .pg-btn  { width:32px; height:32px; border-radius:7px; border:1.5px solid #e2e8f0; background:#fff; color:#475569; font-size:12px; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all .15s; }
        .pg-btn:hover:not(:disabled) { background:#f5f3ff; border-color:#d8b4fe; color:#7c3aed; }
        .pg-btn.active { background:#a855f7; border-color:#a855f7; color:#fff; }
        .pg-btn:disabled { opacity:.4; cursor:not-allowed; }
        .pg-size { display:flex; align-items:center; gap:8px; font-size:13px; color:#64748b; }
        .pg-size select { border-radius:8px; border:1.5px solid #e2e8f0; padding:5px 10px; font-size:13px; color:#475569; }
        .empty-state { text-align:center; padding:64px 20px; color:#94a3b8; }
        .empty-state i { font-size:48px; display:block; margin-bottom:16px; color:#e2e8f0; }
        .skeleton { background:linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%); background-size:200% 100%; border-radius:6px; animation:shimmer 1.4s infinite; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .scan-num { width:28px; height:28px; border-radius:50%; background:#f5f3ff; color:#7c3aed; font-size:12px; font-weight:700; display:inline-flex; align-items:center; justify-content:center; }
      `}</style>

      <div className="ib-page">

        {/* Header */}
        <div className="ib-header">
          <div className="d-flex align-items-center gap-3">
            <div style={{ background:"rgba(255,255,255,.18)", borderRadius:12, width:50, height:50, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>
              <i className="fas fa-weight-scale" />
            </div>
            <div>
              <h4>متابعة InBody للمريض</h4>
              <p>تتبع الوزن، BMI، نسبة الدهون، والكتلة العضلية على مدار الوقت</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-card">
          <div className="row g-3 align-items-end">

            {/* Patient Dropdown */}
            <div className="col-12 col-md-4" ref={dropRef} style={{ position:"relative" }}>
              <label className="form-label"><i className="fas fa-user me-1" />المريض</label>
              <div style={{ position:"relative" }}>
                <input
                  className="form-control"
                  placeholder="ابحث باسم أو تليفون..."
                  value={dropOpen ? search : patientLabel}
                  onFocus={() => { setDropOpen(true); setSearch(""); }}
                  onChange={e => { setSearch(e.target.value); setDropOpen(true); }}
                  style={{ paddingLeft: 32 }}
                />
                <i className="fas fa-magnifying-glass" style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"#94a3b8", fontSize:13, pointerEvents:"none" }} />
                {pid && (
                  <i className="fas fa-circle-xmark" onClick={() => { setPid(""); setLabel(""); setSearch(""); setSub(false); setDropOpen(false); }}
                    style={{ position:"absolute", left:32, top:"50%", transform:"translateY(-50%)", color:"#cbd5e1", fontSize:14, cursor:"pointer" }} />
                )}
              </div>

              {dropOpen && (
                <div style={{ position:"absolute", top:"100%", right:0, left:0, zIndex:999, background:"#fff", border:"1.5px solid #e2e8f0", borderRadius:10, boxShadow:"0 8px 24px rgba(0,0,0,.1)", maxHeight:220, overflowY:"auto", marginTop:4 }}>
                  {searchLoading && <div style={{ padding:"12px 14px", fontSize:13, color:"#94a3b8" }}><i className="fas fa-spinner fa-spin me-2" />جارى البحث...</div>}
                  {!searchLoading && search.trim() && patients.length === 0 && <div style={{ padding:"12px 14px", fontSize:13, color:"#94a3b8" }}>لا توجد نتائج</div>}
                  {!search.trim() && !searchLoading && <div style={{ padding:"12px 14px", fontSize:13, color:"#94a3b8" }}>اكتب للبحث...</div>}
                  {patients.map((pt: any) => (
                    <div key={pt.patientID}
                      onClick={() => { setPid(String(pt.patientID)); setLabel(`${pt.fullName} — ${pt.phoneNumber ?? ""}`); setSearch(""); setDropOpen(false); setSub(false); }}
                      style={{ padding:"10px 14px", cursor:"pointer", fontSize:13, borderBottom:"1px solid #f1f5f9", display:"flex", alignItems:"center", gap:10 }}
                      onMouseEnter={e => (e.currentTarget.style.background = "#fdf4ff")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <div style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,#e9d5ff,#c084fc)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#6d28d9", flexShrink:0 }}>
                        {pt.fullName.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight:600, color:"#1e293b" }}>{pt.fullName}</div>
                        <div style={{ fontSize:11, color:"#94a3b8" }}>{pt.phoneNumber ?? ""} · #{pt.patientID}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Date filters */}
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-calendar-alt me-1" />من تاريخ</label>
              <input type="date" className="form-control" value={from} onChange={e => setFrom(e.target.value)} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-calendar-check me-1" />إلى تاريخ</label>
              <input type="date" className="form-control" value={to} onChange={e => setTo(e.target.value)} />
            </div>
            <div className="col-12 col-md-2">
              <div className="d-flex gap-2">
                <button className="btn-search flex-fill" onClick={() => { setSub(true); setPage(1); }} disabled={!pid || loading}>
                  {loading ? <><i className="fas fa-spinner fa-spin me-2" />جارى</> : <><i className="fas fa-chart-line me-2" />عرض</>}
                </button>
                <button className="btn-reset" onClick={() => { setPid(""); setFrom(""); setTo(""); setSub(false); setLabel(""); }} title="إعادة">
                  <i className="fas fa-rotate-left" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{ borderRadius:12 }}>
            <i className="fas fa-triangle-exclamation fa-lg" /><span>خطأ: {error.message}</span>
          </div>
        )}

        {/* Skeleton */}
        {loading && (
          <div className="kpi-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <div className="kpi-card" key={i}>
                <div className="skeleton" style={{ height:44, width:44, borderRadius:11, marginBottom:12 }} />
                <div className="skeleton" style={{ height:24, width:"60%", marginBottom:6 }} />
                <div className="skeleton" style={{ height:12, width:"40%" }} />
              </div>
            ))}
          </div>
        )}

        {/* No data */}
        {submitted && !loading && !error && !r && (
          <div className="table-card">
            <div className="empty-state">
              <i className="fas fa-weight-scale" />
              <p style={{ fontSize:15, fontWeight:600, color:"#64748b" }}>لا توجد قياسات InBody لهذا المريض</p>
              <p style={{ fontSize:13 }}>تأكد من اختيار المريض أو نطاق التاريخ</p>
            </div>
          </div>
        )}

        {/* Results */}
        {r && !loading && (
          <>
            {/* Patient banner */}
            <div style={{ background:"#fff", borderRadius:14, padding:"14px 20px", marginBottom:18, border:"1px solid #e8edf2", boxShadow:"0 1px 6px rgba(0,0,0,.06)", display:"flex", alignItems:"center", gap:14, flexWrap:"wrap" }}>
              <div style={{ width:48, height:48, borderRadius:"50%", background:"linear-gradient(135deg,#e9d5ff,#c084fc)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, fontWeight:700, color:"#6d28d9", flexShrink:0 }}>
                {r.patientName.charAt(0)}
              </div>
              <div>
                <div style={{ fontSize:17, fontWeight:700, color:"#1e293b" }}>{r.patientName}</div>
                <div style={{ fontSize:13, color:"#64748b" }}>
                  <i className="fas fa-weight-scale me-1" />{r.totalScans} قياس InBody
                </div>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid">
              {[
                { label:"الوزن الحالى",      icon:"fa-weight-scale", color:"purple", bg:"#f5f3ff", fc:"#7c3aed",
                  now: `${fmtN(r.lastWeight)} كج`, prev: `كان ${fmtN(r.firstWeight)} كج`,
                  change: r.weightChange, unit:" كج", inverse: false },
                { label:"مؤشر كتلة الجسم BMI", icon:"fa-chart-simple", color:"blue", bg:"#eff6ff", fc:"#2563eb",
                  now: fmtN(r.lastBMI), prev: `كان ${fmtN(r.firstBMI)}`,
                  change: r.bmiChange, unit:"", inverse: false },
                { label:"نسبة الدهون",      icon:"fa-droplet",     color:"orange", bg:"#fff7ed", fc:"#ea580c",
                  now: `${fmtN(r.lastFatPct)}%`, prev: `كانت ${fmtN(r.firstFatPct)}%`,
                  change: r.fatPctChange, unit:"%", inverse: false },
                { label:"الكتلة العضلية",   icon:"fa-dumbbell",    color:"green",  bg:"#f0fdf4", fc:"#16a34a",
                  now: `${fmtN(r.lastMuscleMass)} كج`, prev: `كانت ${fmtN(r.firstMuscleMass)} كج`,
                  change: r.muscleChange, unit:" كج", inverse: true },
              ].map(k => (
                <div className="kpi-card" key={k.label}>
                  <div className="kpi-top">
                    <div>
                      <div className="kpi-vals">
                        <span className="kpi-now">{k.now}</span>
                        {k.change != null && k.change !== 0 && (
                          <ChangeChip val={k.change} unit={k.unit} inverse={k.inverse} />
                        )}
                      </div>
                      <div className="kpi-label">{k.label}</div>
                      <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>{k.prev}</div>
                    </div>
                    <div className="kpi-icon" style={{ background:k.bg, color:k.fc }}>
                      <i className={`fas ${k.icon}`} />
                    </div>
                  </div>
                  <MiniChart scans={[...r.scans].sort((a,b)=>new Date(a.recordDate).getTime()-new Date(b.recordDate).getTime())}
                    field={k.label.includes("BMI") ? "bmi" : k.label.includes("دهون") && k.label.includes("نسبة") ? "percentBodyFat" : k.label.includes("عضلية") ? "skeletalMuscleMass" : "weight"}
                    color={k.fc} />
                </div>
              ))}
            </div>

            {/* Table */}
            <div className="table-card">
              <div className="toolbar">
                <i className="fas fa-table-list" style={{ color:"#94a3b8" }} />
                <span style={{ fontSize:14, fontWeight:600, color:"#334155" }}>تفاصيل القياسات</span>
                <div style={{ marginRight:"auto", display:"flex", alignItems:"center", gap:10, flexWrap:"wrap" }}>
                  <button onClick={() => setSortDesc(d => !d)}
                    style={{ background:"#f5f3ff", border:"1.5px solid #e9d5ff", borderRadius:8, padding:"6px 14px", fontSize:12, color:"#7c3aed", cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
                    <i className={`fas fa-arrow-${sortDesc ? "down" : "up"}`} />
                    {sortDesc ? "الأحدث أولاً" : "الأقدم أولاً"}
                  </button>
                  <div className="pg-size">
                    <span>عرض</span>
                    <select value={pageSize} onChange={e => { setPageSize(+e.target.value); setPage(1); }}>
                      {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <span>صف</span>
                  </div>
                  <span style={{ fontSize:13, color:"#94a3b8" }}>{r.scans.length} قياس</span>
                </div>
              </div>

              <div style={{ overflowX:"auto" }}>
                <table className="ib-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>تاريخ القياس</th>
                      <th>الوزن (كج)</th>
                      <th>BMI</th>
                      <th>نسبة الدهون %</th>
                      <th>دهون الجسم (كج)</th>
                      <th>كتلة عضلية (كج)</th>
                      <th>دهون حشوية</th>
                      <th>معدل الأيض</th>
                      <th>العمر الأيضى</th>
                      <th>نوع الجسم</th>
                      <th>مؤشرات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0 ? (
                      <tr><td colSpan={12}>
                        <div className="empty-state" style={{ padding:"32px" }}>
                          <i className="fas fa-inbox" style={{ fontSize:32, color:"#e2e8f0", display:"block", marginBottom:8 }} />
                          <p style={{ fontSize:13, color:"#94a3b8" }}>لا توجد بيانات</p>
                        </div>
                      </td></tr>
                    ) : (
                      paginated.map((s, idx) => {
                        const globalIdx = sortDesc
                          ? r.scans.length - (page - 1) * pageSize - idx
                          : (page - 1) * pageSize + idx + 1;
                        return (
                          <tr key={s.inBodyResultID}>
                            <td><span className="scan-num">{globalIdx}</span></td>
                            <td style={{ whiteSpace:"nowrap", color:"#7c3aed", fontWeight:600 }}>{fmt(s.recordDate)}</td>
                            <td>
                              <div style={{ fontWeight:700, color:"#1e293b" }}>{fmtN(s.weight)}</div>
                              {s.weightChangePrev != null && <ChangeChip val={s.weightChangePrev} unit=" كج" />}
                            </td>
                            <td>
                              <div style={{ fontWeight:600 }}>{fmtN(s.bmi)}</div>
                              {s.bmiChangePrev != null && <ChangeChip val={s.bmiChangePrev} />}
                            </td>
                            <td>
                              <div style={{ fontWeight:600 }}>{s.percentBodyFat != null ? `${fmtN(s.percentBodyFat)}%` : "—"}</div>
                              {s.fatPctChangePrev != null && <ChangeChip val={s.fatPctChangePrev} unit="%" />}
                            </td>
                            <td>{fmtN(s.bodyFatMass)}</td>
                            <td>
                              <div style={{ fontWeight:600, color:"#16a34a" }}>{fmtN(s.skeletalMuscleMass)}</div>
                              {s.muscleChangePrev != null && <ChangeChip val={s.muscleChangePrev} unit=" كج" inverse />}
                            </td>
                            <td>
                              {s.visceralFatLevel != null
                                ? <span style={{ background: s.visceralFatLevel > 13 ? "#fee2e2" : s.visceralFatLevel > 9 ? "#fef9c3" : "#f0fdf4", color: s.visceralFatLevel > 13 ? "#b91c1c" : s.visceralFatLevel > 9 ? "#92400e" : "#15803d", borderRadius:20, padding:"2px 10px", fontSize:12, fontWeight:700 }}>
                                    {s.visceralFatLevel}
                                  </span>
                                : <span style={{ color:"#cbd5e1" }}>—</span>
                              }
                            </td>
                            <td>{s.basalMetabolicRate != null ? `${s.basalMetabolicRate.toLocaleString("ar-EG")} كالورى` : "—"}</td>
                            <td>{s.metabolicAge != null ? `${s.metabolicAge} سنة` : "—"}</td>
                            <td>{s.bodyType || <span style={{ color:"#cbd5e1" }}>—</span>}</td>
                            <td>
                              <div style={{ display:"flex", flexDirection:"column", gap:3 }}>
                                {s.indicatorBMI && <div style={{ fontSize:11 }}><span style={{ color:"#94a3b8" }}>BMI </span><IndicatorBadge v={s.indicatorBMI} /></div>}
                                {s.indicatorFatPct && <div style={{ fontSize:11 }}><span style={{ color:"#94a3b8" }}>دهون </span><IndicatorBadge v={s.indicatorFatPct} /></div>}
                                {s.indicatorVisceralFat && <div style={{ fontSize:11 }}><span style={{ color:"#94a3b8" }}>حشوية </span><IndicatorBadge v={s.indicatorVisceralFat} /></div>}
                                {s.indicatorMuscleMass && <div style={{ fontSize:11 }}><span style={{ color:"#94a3b8" }}>عضلات </span><IndicatorBadge v={s.indicatorMuscleMass} /></div>}
                                {!s.indicatorBMI && !s.indicatorFatPct && !s.indicatorVisceralFat && !s.indicatorMuscleMass && <span style={{ color:"#cbd5e1", fontSize:11 }}>—</span>}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {sortedScans.length > 0 && (
                <div className="pg-bar">
                  <div className="pg-info">
                    عرض {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, sortedScans.length)} من {sortedScans.length}
                  </div>
                  <div className="pg-btns">
                    <button className="pg-btn" onClick={() => setPage(1)} disabled={page === 1}><i className="fas fa-angles-right" /></button>
                    <button className="pg-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}><i className="fas fa-angle-right" /></button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                      .reduce<(number | "...")[]>((acc, p, i, arr) => {
                        if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push("...");
                        acc.push(p); return acc;
                      }, [])
                      .map((p, i) => p === "..."
                        ? <span key={`e${i}`} style={{ padding:"0 4px", color:"#94a3b8", fontSize:13 }}>…</span>
                        : <button key={p} className={`pg-btn${page === p ? " active" : ""}`} onClick={() => setPage(p as number)}>{p}</button>
                      )
                    }
                    <button className="pg-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}><i className="fas fa-angle-left" /></button>
                    <button className="pg-btn" onClick={() => setPage(totalPages)} disabled={page === totalPages}><i className="fas fa-angles-left" /></button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
 