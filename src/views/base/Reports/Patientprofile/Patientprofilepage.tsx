import { useState, useMemo, useEffect, useRef } from "react";
import { useQuery, gql, useLazyQuery } from "@apollo/client";
import React from "react";
const SEARCH_PATIENTS = gql`
  query SearchPatientsForDropdown($filter: PatientSearchFilterInput) {
    patients(filter: $filter) {
      patientID
      fullName
      phoneNumber
    }
  }
`;
const GET_PROFILE = gql`
  query GetPatientFullProfile($patientId: Int!, $fromDate: DateTime, $toDate: DateTime) {
    patientFullProfile(patientId: $patientId, fromDate: $fromDate, toDate: $toDate) {
      patient {
        patientID fullName gender age dateOfBirth phoneNumber
        address medicationAllergies history branchID registeredAt
      }
      totalVisits totalLabTests totalImagingTests totalPrescriptions totalDrugs totalInBodyScans
      visits {
        recordID recordDate chiefComplaint diagnosis
        bloodPressure heartRate temperature respiratoryRate oxygenSaturation
        weight height waistCircumference hipCircumference calculatedBMI
      }
      labResults {
        patientLabResultID recordID recordDate testName unit
        referenceRange labCategory resultValue doctorNotes
      }
      imagingResults {
        patientImagingResultID recordID recordDate
        imagingTypeName findingDescription
      }
      prescriptions {
        prescriptionID recordID prescriptionDate doctorName
        prescriptionItemID drugName dosage frequency duration drugNotes
      }
      treatmentPlans {
        planID planType planTitle description startDate targetDate
        initialWeight targetWeight initialBMI initialWaist
        status completionDate completionNotes doctorName
      }
      inBodyResults {
        inBodyResultID recordDate weight skeletalMuscleMass bodyFatMass
        bmi percentBodyFat visceralFatLevel basalMetabolicRate
        bodyType metabolicAge idealBodyWeight degreeOfObesity
        indicatorFatPct indicatorBMI indicatorVisceralFat indicatorMuscleMass
      }
    }
  }
`;

// ── Types ────────────────────────────────────────────────────────
type Tab = "visits"|"labs"|"imaging"|"prescriptions"|"plans"|"inbody";

const PAGE_SIZE = 5;

function fmt(d: string) {
  return new Date(d).toLocaleDateString("ar-EG",{year:"numeric",month:"short",day:"numeric"});
}
function fmtN(n?: number|null, dec=1) {
  return n != null ? n.toLocaleString("ar-EG",{minimumFractionDigits:dec,maximumFractionDigits:dec}) : "—";
}

function Badge({label,color}:{label:string;color:string}) {
  const map:Record<string,{bg:string;fg:string}> = {
    green:{bg:"#dcfce7",fg:"#15803d"}, blue:{bg:"#dbeafe",fg:"#1d4ed8"},
    red:{bg:"#fee2e2",fg:"#b91c1c"},   yellow:{bg:"#fef9c3",fg:"#92400e"},
    purple:{bg:"#ede9fe",fg:"#6d28d9"},orange:{bg:"#fff7ed",fg:"#c2410c"},
    gray:{bg:"#f1f5f9",fg:"#475569"},
  };
  const c = map[color]??map.gray;
  return <span style={{background:c.bg,color:c.fg,borderRadius:20,padding:"3px 11px",fontSize:11,fontWeight:700,display:"inline-block"}}>{label}</span>;
}

function PlanStatusBadge({s}:{s:string}) {
  const cfg:Record<string,string> = {Active:"green",Completed:"blue",Cancelled:"red",Paused:"yellow"};
  const labels:Record<string,string> = {Active:"نشط",Completed:"مكتمل",Cancelled:"ملغى",Paused:"موقف"};
  return <Badge label={labels[s]??s} color={cfg[s]??"gray"} />;
}

function IndicatorBadge({v}:{v?:string|null}) {
  if(!v) return <span style={{color:"#cbd5e1"}}>—</span>;
  const map:Record<string,string> = {Normal:"green",High:"red",Low:"blue","Very High":"red","Under":"blue"};
  const found = Object.keys(map).find(k=>v.toLowerCase().includes(k.toLowerCase()));
  return <Badge label={v} color={found ? map[found] : "gray"} />;
}

function Pagination({total,page,setPage}:{
  total:number;
  page:number;
  setPage:(n:number|((p:number)=>number))=>void;
}) {
  const pages = Math.ceil(total/PAGE_SIZE);
  if(pages<=1) return null;
  return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 16px",borderTop:"1px solid #f1f5f9",flexWrap:"wrap",gap:8}}>
      <span style={{fontSize:12,color:"#94a3b8"}}>
        {((page-1)*PAGE_SIZE)+1}–{Math.min(page*PAGE_SIZE,total)} من {total}
      </span>
      <div style={{display:"flex",gap:3}}>
        <button className="pg-btn" onClick={()=>setPage(1)} disabled={page===1}><i className="fas fa-angles-right"/></button>
        <button className="pg-btn" onClick={()=>setPage((p)=>p-1)} disabled={page===1}><i className="fas fa-angle-right"/></button>
        {Array.from({length:pages},(_,i)=>i+1)
          .filter(p=>p===1||p===pages||Math.abs(p-page)<=1)
          .reduce<(number|"...")[]>((acc,p,i,arr)=>{
            if(i>0&&(p as number)-(arr[i-1] as number)>1) acc.push("...");
            acc.push(p); return acc;
          },[])
          .map((p,i)=>p==="..."
            ?<span key={`e${i}`} style={{padding:"0 4px",color:"#94a3b8",fontSize:13}}>…</span>
            :<button key={p} className={`pg-btn${page===p?" active":""}`} onClick={()=>setPage(p as number)}>{p}</button>
          )
        }
        <button className="pg-btn" onClick={()=>setPage((p)=>p+1)} disabled={page===pages}><i className="fas fa-angle-left"/></button>
        <button className="pg-btn" onClick={()=>setPage(pages)} disabled={page===pages}><i className="fas fa-angles-left"/></button>
      </div>
    </div>
  );
}

export default function PatientProfilePage() {
  const [pid,setPid]           = useState("");
  const [patientLabel,setLabel]= useState("");   // اسم المريض المختار للعرض
  const [search,setSearch]     = useState("");   // نص البحث فى الدروب داون
  const [dropOpen,setDropOpen] = useState(false);
  const [from,setFrom]         = useState("");
  const [to,setTo]             = useState("");
  const [submitted,setSub]     = useState(false);
  const [tab,setTab]           = useState<Tab>("visits");
  const [pages,setPages]       = useState<Record<Tab,number>>({visits:1,labs:1,imaging:1,prescriptions:1,plans:1,inbody:1});
  const dropRef                = useRef<HTMLDivElement>(null);

  // أغلق الدروب داون لو الكليك برا
  useEffect(()=>{
    function handle(e:MouseEvent){
      if(dropRef.current && !dropRef.current.contains(e.target as Node))
        setDropOpen(false);
    }
    document.addEventListener("mousedown",handle);
    return ()=>document.removeEventListener("mousedown",handle);
  },[]);

  const [searchPatients, {data:searchData, loading:searchLoading}] = useLazyQuery(SEARCH_PATIENTS);

  // ابحث بعد 300ms من التوقف
  useEffect(()=>{
    if(!search.trim()){ return; }
    const t = setTimeout(()=>{
      searchPatients({ variables:{ filter:{ searchTerm: search ,      page: 1,        // ← ضيفها
      pageSize: 10    // ← لو موجودة كمان
  } } });
    }, 300);
    return ()=>clearTimeout(t);
  },[search]);

  const patients = searchData?.patients ?? [];

  const {data,loading,error} = useQuery(GET_PROFILE,{
    variables:{patientId:parseInt(pid),fromDate:from||null,toDate:to||null},
    skip:!submitted||!pid,
    fetchPolicy:"cache-and-network",
  });

  const p = data?.patientFullProfile;

  // ── Derived item types from the query result ──────────────────
  type ProfileData   = NonNullable<typeof p>;
  type Visit         = ProfileData["visits"][0];
  type LabResult     = ProfileData["labResults"][0];
  type ImagingResult = ProfileData["imagingResults"][0];
  type Prescription  = ProfileData["prescriptions"][0];
  type Plan          = ProfileData["treatmentPlans"][0];
  type InBodyResult  = ProfileData["inBodyResults"][0];

  const pg = (t:Tab) => pages[t];
  const sp = (t:Tab,n:number) => setPages(prev=>({...prev,[t]:n}));
  const slice = <T,>(arr:T[],t:Tab) => arr.slice((pg(t)-1)*PAGE_SIZE, pg(t)*PAGE_SIZE);

  // group prescriptions by prescriptionID
  const groupedRx = useMemo(()=>{
    if(!p) return [];
    const map = new Map<number,{date:string;doctor:string;drugs:Prescription[]}>();
    for(const rx of p.prescriptions){
      if(!map.has(rx.prescriptionID))
        map.set(rx.prescriptionID,{date:rx.prescriptionDate,doctor:rx.doctorName,drugs:[]});
      map.get(rx.prescriptionID)!.drugs.push(rx);
    }
    return Array.from(map.values());
  },[p]);

  const TABS:{key:Tab;label:string;icon:string;count?:number}[] = p ? [
    {key:"visits",      label:"الزيارات",     icon:"fa-stethoscope",      count:p.totalVisits},
    {key:"labs",        label:"التحاليل",      icon:"fa-flask",            count:p.totalLabTests},
    {key:"imaging",     label:"الأشعة",       icon:"fa-x-ray",            count:p.totalImagingTests},
    {key:"prescriptions",label:"الوصفات",     icon:"fa-prescription",     count:p.totalPrescriptions},
    {key:"plans",       label:"خطط العلاج",   icon:"fa-clipboard-list",   count:p.treatmentPlans.length},
    {key:"inbody",      label:"InBody",        icon:"fa-weight-scale",     count:p.totalInBodyScans},
  ] : [];

  return (
    <>
      <style>{`
        .prof-page{background:#f0f4f8;min-height:100vh;padding:24px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;direction:rtl;}
        .prof-header{background:linear-gradient(135deg,#1e3a5f 0%,#0ea5e9 100%);border-radius:16px;padding:28px 32px;margin-bottom:22px;color:#fff;position:relative;overflow:hidden;}
        .prof-header::after{content:'';position:absolute;top:-50px;left:-50px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.05);pointer-events:none;}
        .prof-header::before{content:'';position:absolute;bottom:-60px;right:40px;width:260px;height:260px;border-radius:50%;background:rgba(255,255,255,.04);pointer-events:none;}
        .prof-header h4{font-size:22px;font-weight:700;margin:0 0 4px;}
        .prof-header p{font-size:13px;margin:0;opacity:.75;}
        .filter-card{background:#fff;border-radius:14px;padding:20px 24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,.07);border:1px solid #e8edf2;}
        .filter-card .form-label{font-size:12px;font-weight:600;color:#64748b;margin-bottom:6px;display:block;}
        .filter-card .form-control{border-radius:10px;border:1.5px solid #e2e8f0;font-size:14px;padding:9px 14px;width:100%;outline:none;transition:border-color .2s,box-shadow .2s;}
        .filter-card .form-control:focus{border-color:#0ea5e9;box-shadow:0 0 0 3px rgba(14,165,233,.12);}
        .btn-search{background:linear-gradient(135deg,#0ea5e9,#0284c7);color:#fff;border:none;border-radius:10px;padding:10px 28px;font-size:14px;font-weight:600;cursor:pointer;transition:all .2s;}
        .btn-search:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 4px 16px rgba(14,165,233,.35);}
        .btn-search:disabled{opacity:.55;cursor:not-allowed;}
        .btn-reset{background:#f1f5f9;color:#475569;border:1.5px solid #e2e8f0;border-radius:10px;padding:10px 16px;font-size:14px;cursor:pointer;transition:all .2s;}
        .btn-reset:hover{background:#e2e8f0;}
        .pat-card{background:#fff;border-radius:14px;padding:20px 24px;margin-bottom:20px;box-shadow:0 1px 6px rgba(0,0,0,.07);border:1px solid #e8edf2;display:flex;gap:20px;flex-wrap:wrap;align-items:flex-start;}
        .pat-avatar{width:70px;height:70px;border-radius:50%;background:linear-gradient(135deg,#bae6fd,#7dd3fc);display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;color:#0369a1;flex-shrink:0;}
        .pat-name{font-size:20px;font-weight:700;color:#1e293b;}
        .pat-sub{font-size:13px;color:#64748b;margin-top:3px;}
        .pat-meta-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-top:14px;width:100%;}
        .pat-meta-item{background:#f8fafc;border-radius:10px;padding:10px 14px;display:flex;align-items:center;gap:10px;}
        .pat-meta-icon{width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0;}
        .pat-meta-label{font-size:11px;color:#94a3b8;}
        .pat-meta-val{font-size:13px;font-weight:600;color:#334155;}
        .kpi-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px;margin-bottom:20px;}
        .kpi-mini{background:#fff;border-radius:12px;padding:14px 16px;border:1px solid #e8edf2;box-shadow:0 1px 4px rgba(0,0,0,.05);text-align:center;}
        .kpi-mini-val{font-size:24px;font-weight:700;color:#1e293b;}
        .kpi-mini-lbl{font-size:11px;color:#94a3b8;margin-top:2px;}
        .tab-wrap{background:#fff;border-radius:14px;box-shadow:0 1px 6px rgba(0,0,0,.07);border:1px solid #e8edf2;overflow:hidden;}
        .tab-bar{display:flex;overflow-x:auto;border-bottom:2px solid #f1f5f9;background:#fafbfc;padding:0 6px;}
        .tab-btn{padding:13px 18px;border:none;background:transparent;font-size:13px;font-weight:500;color:#64748b;cursor:pointer;white-space:nowrap;transition:all .2s;border-bottom:2px solid transparent;margin-bottom:-2px;display:flex;align-items:center;gap:7px;}
        .tab-btn:hover{color:#0ea5e9;}
        .tab-btn.active{color:#0ea5e9;border-bottom-color:#0ea5e9;font-weight:600;background:#fff;}
        .tab-count{background:#e0f2fe;color:#0369a1;border-radius:20px;padding:1px 8px;font-size:11px;font-weight:700;}
        .tab-btn.active .tab-count{background:#0ea5e9;color:#fff;}
        .tab-content{padding:16px 20px;}
        .prof-table{width:100%;border-collapse:collapse;font-size:13px;}
        .prof-table thead th{padding:10px 13px;text-align:right;font-size:11.5px;font-weight:600;color:#64748b;background:#f8fafc;border-bottom:2px solid #e8edf2;white-space:nowrap;}
        .prof-table tbody tr{border-bottom:1px solid #f1f5f9;transition:background .15s;}
        .prof-table tbody tr:hover{background:#f0f9ff;}
        .prof-table td{padding:10px 13px;vertical-align:middle;color:#334155;}
        .vital-chip{display:inline-flex;align-items:center;gap:5px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:4px 10px;font-size:12px;color:#0369a1;font-weight:500;}
        .vital-chip i{font-size:11px;color:#7dd3fc;}
        .drug-item{background:#f8fafc;border-radius:8px;padding:8px 12px;margin-bottom:6px;display:flex;align-items:flex-start;gap:10px;}
        .drug-dot{width:8px;height:8px;border-radius:50%;background:#0ea5e9;flex-shrink:0;margin-top:5px;}
        .ib-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;}
        .ib-metric{background:#f8fafc;border-radius:10px;padding:12px 14px;border:1px solid #e8edf2;}
        .ib-val{font-size:18px;font-weight:700;color:#1e293b;}
        .ib-lbl{font-size:11px;color:#94a3b8;margin-top:2px;}
        .pg-btn{width:30px;height:30px;border-radius:7px;border:1.5px solid #e2e8f0;background:#fff;color:#475569;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;}
        .pg-btn:hover:not(:disabled){background:#e0f2fe;border-color:#7dd3fc;color:#0284c7;}
        .pg-btn.active{background:#0ea5e9;border-color:#0ea5e9;color:#fff;}
        .pg-btn:disabled{opacity:.4;cursor:not-allowed;}
        .allergy-bar{background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:10px 14px;display:flex;align-items:flex-start;gap:10px;font-size:13px;color:#92400e;margin-bottom:14px;}
        .skeleton{background:linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%);background-size:200% 100%;border-radius:6px;animation:shimmer 1.4s infinite;}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .empty-tab{text-align:center;padding:40px 20px;color:#94a3b8;}
        .empty-tab i{font-size:36px;display:block;margin-bottom:12px;color:#e2e8f0;}
      `}</style>

      <div className="prof-page">
        {/* Header */}
        <div className="prof-header">
          <div className="d-flex align-items-center gap-3">
            <div style={{background:"rgba(255,255,255,.18)",borderRadius:12,width:50,height:50,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>
              <i className="fas fa-user-injured"/>
            </div>
            <div>
              <h4>الملف الطبى الكامل للمريض</h4>
              <p>عرض شامل لكل البيانات الطبية — الزيارات، التحاليل، الأشعة، الوصفات، خطط العلاج، InBody</p>
            </div>
          </div>
        </div>

         {/* <div className="filter-card">
          <div className="row g-3 align-items-end">
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-hashtag me-1"/>كود المريض</label>
              <input type="number" className="form-control" placeholder="أدخل كود المريض"
                value={pid} onChange={e=>{setPid(e.target.value);setSub(false);}}
                onKeyDown={e=>e.key==="Enter"&&setSub(true)}/>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-calendar-alt me-1"/>من تاريخ</label>
              <input type="date" className="form-control" value={from} onChange={e=>setFrom(e.target.value)}/>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label"><i className="fas fa-calendar-check me-1"/>إلى تاريخ</label>
              <input type="date" className="form-control" value={to} onChange={e=>setTo(e.target.value)}/>
            </div>
            <div className="col-6 col-md-3">
              <div className="d-flex gap-2">
                <button className="btn-search flex-fill" onClick={()=>setSub(true)} disabled={!pid||loading}>
                  {loading?<><i className="fas fa-spinner fa-spin me-2"/>جارى</>:<><i className="fas fa-search me-2"/>عرض الملف</>}
                </button>
                <button className="btn-reset" onClick={()=>{setPid("");setFrom("");setTo("");setSub(false);}} title="إعادة تعيين">
                  <i className="fas fa-rotate-left"/>
                </button>
              </div>
            </div>
          </div>
        </div> */}
{/* Filters */}
<div className="filter-card">
  <div className="row g-3 align-items-end">

    {/* ── dropdown المريض ── */}
    <div className="col-6 col-md-3" ref={dropRef} style={{position:"relative"}}>
      <label className="form-label"><i className="fas fa-user me-1"/>المريض</label>
      <div style={{position:"relative"}}>
        <input
          className="form-control"
          placeholder="ابحث باسم أو تليفون..."
          value={dropOpen ? search : patientLabel}
          onFocus={()=>{ setDropOpen(true); setSearch(""); }}
          onChange={e=>{ setSearch(e.target.value); setDropOpen(true); }}
          style={{paddingLeft:32}}
        />
        <i className="fas fa-magnifying-glass" style={{
          position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",
          color:"#94a3b8",fontSize:13,pointerEvents:"none"
        }}/>
        {pid&&(
          <i className="fas fa-circle-xmark" onClick={()=>{
            setPid(""); setLabel(""); setSearch(""); setSub(false); setDropOpen(false);
          }} style={{
            position:"absolute",left:32,top:"50%",transform:"translateY(-50%)",
            color:"#cbd5e1",fontSize:14,cursor:"pointer"
          }}/>
        )}
      </div>  {/* ← إغلاق div الـ relative */}

      {/* Dropdown list */}
      {dropOpen&&(
        <div style={{
          position:"absolute",top:"100%",right:0,left:0,zIndex:999,
          background:"#fff",border:"1.5px solid #e2e8f0",borderRadius:10,
          boxShadow:"0 8px 24px rgba(0,0,0,.1)",maxHeight:220,overflowY:"auto",
          marginTop:4,
        }}>
          {searchLoading&&(
            <div style={{padding:"12px 14px",fontSize:13,color:"#94a3b8"}}>
              <i className="fas fa-spinner fa-spin me-2"/>جارى البحث...
            </div>
          )}
          {!searchLoading&&search.trim()&&patients.length===0&&(
            <div style={{padding:"12px 14px",fontSize:13,color:"#94a3b8"}}>لا توجد نتائج</div>
          )}
          {!search.trim()&&!searchLoading&&(
            <div style={{padding:"12px 14px",fontSize:13,color:"#94a3b8"}}>اكتب للبحث...</div>
          )}
          {patients.map((pt:any)=>(
            <div key={pt.patientID}
              onClick={()=>{
                setPid(String(pt.patientID));
                setLabel(`${pt.fullName} — ${pt.phoneNumber??""}`);
                setSearch("");
                setDropOpen(false);
                setSub(false);
              }}
              style={{
                padding:"10px 14px",cursor:"pointer",fontSize:13,
                borderBottom:"1px solid #f1f5f9",display:"flex",
                alignItems:"center",gap:10,transition:"background .15s"
              }}
              onMouseEnter={e=>(e.currentTarget.style.background="#f0f9ff")}
              onMouseLeave={e=>(e.currentTarget.style.background="transparent")}
            >
              <div style={{
                width:32,height:32,borderRadius:"50%",
                background:"linear-gradient(135deg,#bae6fd,#7dd3fc)",
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:13,fontWeight:700,color:"#0369a1",flexShrink:0
              }}>
                {pt.fullName.charAt(0)}
              </div>
              <div>
                <div style={{fontWeight:600,color:"#1e293b"}}>{pt.fullName}</div>
                <div style={{fontSize:11,color:"#94a3b8"}}>{pt.phoneNumber??""} · #{pt.patientID}</div>
              </div>
            </div>
          ))}
        </div>
      )}  {/* ← إغلاق dropOpen && */}
    </div>  {/* ← إغلاق col-6 col-md-3 */}

    {/* ── من تاريخ ── */}
    <div className="col-6 col-md-3">
      <label className="form-label"><i className="fas fa-calendar-alt me-1"/>من تاريخ</label>
      <input type="date" className="form-control" value={from} onChange={e=>setFrom(e.target.value)}/>
    </div>

    {/* ── إلى تاريخ ── */}
    <div className="col-6 col-md-3">
      <label className="form-label"><i className="fas fa-calendar-check me-1"/>إلى تاريخ</label>
      <input type="date" className="form-control" value={to} onChange={e=>setTo(e.target.value)}/>
    </div>

    {/* ── زر البحث ── */}
    <div className="col-6 col-md-3">
      <div className="d-flex gap-2">
        <button className="btn-search flex-fill" onClick={()=>setSub(true)} disabled={!pid||loading}>
          {loading?<><i className="fas fa-spinner fa-spin me-2"/>جارى</>:<><i className="fas fa-search me-2"/>عرض الملف</>}
        </button>
        <button className="btn-reset" onClick={()=>{setPid("");setFrom("");setTo("");setSub(false);setLabel("");}} title="إعادة تعيين">
          <i className="fas fa-rotate-left"/>
        </button>
      </div>
    </div>

  </div>  {/* ← إغلاق row */}
</div>  {/* ← إغلاق filter-card */}
        {error&&<div className="alert alert-danger d-flex align-items-center gap-2 mb-4" style={{borderRadius:12}}>
          <i className="fas fa-triangle-exclamation fa-lg"/><span>خطأ: {error.message}</span>
        </div>}

        {/* Skeleton */}
        {loading&&<>
          <div className="pat-card">
            <div className="skeleton" style={{width:70,height:70,borderRadius:"50%",flexShrink:0}}/>
            <div style={{flex:1}}>
              <div className="skeleton" style={{height:22,width:"40%",marginBottom:8}}/>
              <div className="skeleton" style={{height:14,width:"25%"}}/>
            </div>
          </div>
          <div className="kpi-row">
            {Array.from({length:6}).map((_,i)=>(
              <div className="kpi-mini" key={i}>
                <div className="skeleton" style={{height:28,width:"60%",margin:"0 auto 6px"}}/>
                <div className="skeleton" style={{height:11,width:"80%",margin:"0 auto"}}/>
              </div>
            ))}
          </div>
        </>}

        {/* No data */}
        {submitted&&!loading&&!error&&!p&&(
          <div className="tab-wrap"><div className="empty-tab">
            <i className="fas fa-user-slash"/>
            <p style={{fontSize:15,fontWeight:600,color:"#64748b"}}>لا توجد بيانات لهذا المريض</p>
            <p style={{fontSize:13}}>تأكد من الكود أو نطاق التاريخ</p>
          </div></div>
        )}

        {p&&!loading&&<>
          {/* Patient Card */}
          <div className="pat-card">
            <div className="pat-avatar">{p.patient!.fullName.charAt(0)}</div>
            <div style={{flex:1}}>
              <div className="pat-name">{p.patient!.fullName}</div>
              <div className="pat-sub">
                <i className="fas fa-venus-mars me-1"/>{p.patient!.gender === "Male" ? "ذكر" : "أنثى"}
                <span className="mx-2">·</span>
                <i className="fas fa-cake-candles me-1"/>{p.patient!.age} سنة
                <span className="mx-2">·</span>
                <i className="fas fa-phone me-1"/>{p.patient!.phoneNumber ?? "—"}
              </div>
              <div className="pat-meta-grid">
                {[
                  {icon:"fa-calendar",color:"#dbeafe",fc:"#1d4ed8",label:"تاريخ الميلاد",val:fmt(p.patient!.dateOfBirth)},
                  {icon:"fa-location-dot",color:"#fce7f3",fc:"#be185d",label:"العنوان",val:p.patient!.address||"—"},
                  {icon:"fa-code-branch",color:"#d1fae5",fc:"#065f46",label:"الفرع",val:p.patient!.branchID?`فرع ${p.patient!.branchID}`:"—"},
                  {icon:"fa-clock-rotate-left",color:"#ede9fe",fc:"#6d28d9",label:"تاريخ التسجيل",val:fmt(p.patient!.registeredAt)},
                ].map(m=>(
                  <div className="pat-meta-item" key={m.label}>
                    <div className="pat-meta-icon" style={{background:m.color,color:m.fc}}>
                      <i className={`fas ${m.icon}`}/>
                    </div>
                    <div>
                      <div className="pat-meta-label">{m.label}</div>
                      <div className="pat-meta-val">{m.val}</div>
                    </div>
                  </div>
                ))}
              </div>
              {p.patient!.medicationAllergies&&(
                <div className="allergy-bar mt-3">
                  <i className="fas fa-triangle-exclamation" style={{flexShrink:0,marginTop:1}}/>
                  <div><strong>حساسية الأدوية: </strong>{p.patient!.medicationAllergies}</div>
                </div>
              )}
            </div>
          </div>

          {/* KPIs */}
          <div className="kpi-row">
            {[
              {val:p.totalVisits,       lbl:"زيارة",       icon:"fa-stethoscope", color:"#0ea5e9"},
              {val:p.totalLabTests,     lbl:"تحليل",       icon:"fa-flask",       color:"#8b5cf6"},
              {val:p.totalImagingTests, lbl:"أشعة",        icon:"fa-x-ray",       color:"#06b6d4"},
              {val:p.totalPrescriptions,lbl:"وصفة",        icon:"fa-prescription",color:"#10b981"},
              {val:p.totalDrugs,        lbl:"دواء",        icon:"fa-pills",       color:"#f59e0b"},
              {val:p.totalInBodyScans,  lbl:"InBody",      icon:"fa-weight-scale",color:"#ec4899"},
            ].map(k=>(
              <div className="kpi-mini" key={k.lbl}>
                <div style={{color:k.color,marginBottom:4}}><i className={`fas ${k.icon}`} style={{fontSize:18}}/></div>
                <div className="kpi-mini-val">{k.val}</div>
                <div className="kpi-mini-lbl">{k.lbl}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="tab-wrap">
            <div className="tab-bar">
              {TABS.map(t=>(
                <button key={t.key} className={`tab-btn${tab===t.key?" active":""}`} onClick={()=>{setTab(t.key);sp(t.key,1);}}>
                  <i className={`fas ${t.icon}`}/>
                  {t.label}
                  {t.count!=null&&<span className="tab-count">{t.count}</span>}
                </button>
              ))}
            </div>

            {/* ── Visits ── */}
            {tab==="visits"&&(
              <div className="tab-content">
                {p.visits.length===0
                  ?<div className="empty-tab"><i className="fas fa-stethoscope"/><p>لا توجد زيارات</p></div>
                  :<>
                    <div style={{overflowX:"auto"}}>
                      <table className="prof-table">
                        <thead><tr>
                          <th>التاريخ</th><th>الشكوى</th><th>التشخيص</th>
                          <th>ضغط الدم</th><th>نبضات</th><th>حرارة</th>
                          <th>وزن</th><th>طول</th><th>BMI</th><th>خصر</th>
                        </tr></thead>
                        <tbody>
                          {slice(p.visits,"visits").map((v:Visit)=>(
                            <tr key={v.recordID}>
                              <td style={{whiteSpace:"nowrap",color:"#0ea5e9",fontWeight:600}}>{fmt(v.recordDate)}</td>
                              <td style={{maxWidth:150,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={v.chiefComplaint??""}>
                                {v.chiefComplaint||<span style={{color:"#cbd5e1"}}>—</span>}
                              </td>
                              <td style={{maxWidth:150,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={v.diagnosis??""}>
                                {v.diagnosis||<span style={{color:"#cbd5e1"}}>—</span>}
                              </td>
                              <td>{v.bloodPressure?<span className="vital-chip"><i className="fas fa-heart-pulse"/>{v.bloodPressure}</span>:<span style={{color:"#cbd5e1"}}>—</span>}</td>
                              <td>{v.heartRate?<span className="vital-chip"><i className="fas fa-heart"/>{v.heartRate}</span>:<span style={{color:"#cbd5e1"}}>—</span>}</td>
                              <td>{fmtN(v.temperature)} °C</td>
                              <td>{fmtN(v.weight)} كج</td>
                              <td>{fmtN(v.height)} سم</td>
                              <td>{v.calculatedBMI?<strong style={{color:v.calculatedBMI>30?"#dc2626":v.calculatedBMI>25?"#f59e0b":"#16a34a"}}>{fmtN(v.calculatedBMI)}</strong>:<span style={{color:"#cbd5e1"}}>—</span>}</td>
                              <td>{fmtN(v.waistCircumference)} سم</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <Pagination total={p.visits.length} page={pg("visits")} setPage={n=>sp("visits",n as number)}/>
                  </>
                }
              </div>
            )}

            {/* ── Labs ── */}
            {tab==="labs"&&(
              <div className="tab-content">
                {p.labResults.length===0
                  ?<div className="empty-tab"><i className="fas fa-flask"/><p>لا توجد تحاليل</p></div>
                  :<>
                    <div style={{overflowX:"auto"}}>
                      <table className="prof-table">
                        <thead><tr>
                          <th>التاريخ</th><th>التحليل</th><th>التصنيف</th>
                          <th>النتيجة</th><th>الوحدة</th><th>المرجع الطبيعى</th><th>ملاحظات الطبيب</th>
                        </tr></thead>
                        <tbody>
                          {slice(p.labResults,"labs").map((l:LabResult)=>(
                            <tr key={l.patientLabResultID}>
                              <td style={{whiteSpace:"nowrap",color:"#8b5cf6",fontWeight:600}}>{fmt(l.recordDate)}</td>
                              <td style={{fontWeight:600}}>{l.testName}</td>
                              <td>{l.labCategory?<Badge label={l.labCategory} color="purple"/>:<span style={{color:"#cbd5e1"}}>—</span>}</td>
                              <td style={{fontWeight:700,color:"#1e293b"}}>{l.resultValue}</td>
                              <td style={{color:"#64748b"}}>{l.unit||"—"}</td>
                              <td style={{color:"#64748b",fontSize:12}}>{l.referenceRange||"—"}</td>
                              <td style={{fontSize:12,color:"#94a3b8"}}>{l.doctorNotes||"—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <Pagination total={p.labResults.length} page={pg("labs")} setPage={n=>sp("labs",n as number)}/>
                  </>
                }
              </div>
            )}

            {/* ── Imaging ── */}
            {tab==="imaging"&&(
              <div className="tab-content">
                {p.imagingResults.length===0
                  ?<div className="empty-tab"><i className="fas fa-x-ray"/><p>لا توجد أشعة</p></div>
                  :<>
                    <div style={{overflowX:"auto"}}>
                      <table className="prof-table">
                        <thead><tr><th>التاريخ</th><th>نوع الأشعة</th><th>النتيجة / الوصف</th><th>مرفق</th></tr></thead>
                        <tbody>
                          {slice(p.imagingResults,"imaging").map((im:ImagingResult)=>(
                            <tr key={im.patientImagingResultID}>
                              <td style={{whiteSpace:"nowrap",color:"#06b6d4",fontWeight:600}}>{fmt(im.recordDate)}</td>
                              <td><Badge label={im.imagingTypeName} color="blue"/></td>
                              <td style={{maxWidth:300}}>{im.findingDescription}</td>
                              <td><span style={{color:"#cbd5e1"}}>—</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <Pagination total={p.imagingResults.length} page={pg("imaging")} setPage={n=>sp("imaging",n as number)}/>
                  </>
                }
              </div>
            )}

            {/* ── Prescriptions ── */}
            {tab==="prescriptions"&&(
              <div className="tab-content">
                {groupedRx.length===0
                  ?<div className="empty-tab"><i className="fas fa-prescription"/><p>لا توجد وصفات</p></div>
                  :<>
                    {slice(groupedRx,"prescriptions").map((rx,i)=>(
                      <div key={i} style={{background:"#f8fafc",borderRadius:12,padding:"14px 16px",marginBottom:12,border:"1px solid #e8edf2"}}>
                        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10,flexWrap:"wrap",gap:8}}>
                          <div>
                            <span style={{fontWeight:700,color:"#10b981",fontSize:14}}><i className="fas fa-prescription me-2"/>{fmt(rx.date)}</span>
                            <span style={{fontSize:12,color:"#64748b",marginRight:12}}><i className="fas fa-user-doctor me-1"/>{rx.doctor}</span>
                          </div>
                          <Badge label={`${rx.drugs.length} دواء`} color="green"/>
                        </div>
                        {rx.drugs.map((d:Prescription,j:number)=>(
                          <div className="drug-item" key={j}>
                            <div className="drug-dot"/>
                            <div style={{flex:1}}>
                              <div style={{fontWeight:600,color:"#1e293b",fontSize:13}}>{d.drugName}</div>
                              <div style={{fontSize:12,color:"#64748b",marginTop:2}}>
                                <span style={{marginLeft:10}}><i className="fas fa-pills me-1"/>الجرعة: {d.dosage}</span>
                                <span style={{marginLeft:10}}><i className="fas fa-clock me-1"/>التكرار: {d.frequency}</span>
                                <span><i className="fas fa-calendar-days me-1"/>المدة: {d.duration}</span>
                                {d.drugNotes&&<span style={{marginRight:10,color:"#94a3b8"}}>· {d.drugNotes}</span>}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                    <Pagination total={groupedRx.length} page={pg("prescriptions")} setPage={n=>sp("prescriptions",n as number)}/>
                  </>
                }
              </div>
            )}

            {/* ── Plans ── */}
            {tab==="plans"&&(
              <div className="tab-content">
                {p.treatmentPlans.length===0
                  ?<div className="empty-tab"><i className="fas fa-clipboard-list"/><p>لا توجد خطط علاج</p></div>
                  :<>
                    {slice(p.treatmentPlans,"plans").map((pl:Plan)=>(
                      <div key={pl.planID} style={{background:"#f8fafc",borderRadius:12,padding:"16px 18px",marginBottom:12,border:"1px solid #e8edf2"}}>
                        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:10,marginBottom:10}}>
                          <div>
                            <div style={{fontWeight:700,fontSize:15,color:"#1e293b"}}>{pl.planTitle}</div>
                            <div style={{fontSize:12,color:"#64748b",marginTop:2}}>
                              <Badge label={pl.planType} color="blue"/>
                              <span style={{marginRight:8}}><i className="fas fa-user-doctor me-1"/>{pl.doctorName}</span>
                            </div>
                          </div>
                          <PlanStatusBadge s={pl.status}/>
                        </div>
                        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:8}}>
                          {[
                            {l:"البداية",v:fmt(pl.startDate),icon:"fa-calendar-plus"},
                            {l:"الهدف",v:pl.targetDate?fmt(pl.targetDate):"—",icon:"fa-calendar-check"},
                            {l:"الوزن الأولى",v:fmtN(pl.initialWeight)+" كج",icon:"fa-weight-scale"},
                            {l:"الوزن المستهدف",v:fmtN(pl.targetWeight)+" كج",icon:"fa-bullseye"},
                            {l:"BMI الأولى",v:fmtN(pl.initialBMI),icon:"fa-chart-simple"},
                            {l:"الخصر الأولى",v:fmtN(pl.initialWaist)+" سم",icon:"fa-ruler"},
                          ].map(m=>(
                            <div key={m.l} style={{background:"#fff",borderRadius:8,padding:"8px 12px",border:"1px solid #e8edf2"}}>
                              <div style={{fontSize:11,color:"#94a3b8"}}><i className={`fas ${m.icon} me-1`}/>{m.l}</div>
                              <div style={{fontWeight:600,fontSize:13,color:"#334155",marginTop:2}}>{m.v}</div>
                            </div>
                          ))}
                        </div>
                        {pl.description&&<p style={{fontSize:12,color:"#64748b",marginTop:10,marginBottom:0}}>{pl.description}</p>}
                      </div>
                    ))}
                    <Pagination total={p.treatmentPlans.length} page={pg("plans")} setPage={n=>sp("plans",n as number)}/>
                  </>
                }
              </div>
            )}

            {/* ── InBody ── */}
            {tab==="inbody"&&(
              <div className="tab-content">
                {p.inBodyResults.length===0
                  ?<div className="empty-tab"><i className="fas fa-weight-scale"/><p>لا توجد نتائج InBody</p></div>
                  :<>
                    {slice(p.inBodyResults,"inbody").map((ib:InBodyResult)=>(
                      <div key={ib.inBodyResultID} style={{background:"#f8fafc",borderRadius:12,padding:"16px 18px",marginBottom:14,border:"1px solid #e8edf2"}}>
                        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12,flexWrap:"wrap",gap:8}}>
                          <span style={{fontWeight:700,color:"#ec4899",fontSize:14}}><i className="fas fa-weight-scale me-2"/>{fmt(ib.recordDate)}</span>
                          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                            {ib.bodyType&&<Badge label={ib.bodyType} color="purple"/>}
                            {ib.metabolicAge&&<Badge label={`العمر الأيضى: ${ib.metabolicAge}`} color="orange"/>}
                          </div>
                        </div>
                        <div className="ib-grid">
                          {[
                            {l:"الوزن",       v:`${fmtN(ib.weight)} كج`,              c:"#ec4899"},
                            {l:"دهون الجسم",  v:`${fmtN(ib.bodyFatMass)} كج`,         c:"#f97316"},
                            {l:"نسبة الدهون", v:`${fmtN(ib.percentBodyFat)}%`,         c:"#ef4444"},
                            {l:"الكتلة العضلية",v:`${fmtN(ib.skeletalMuscleMass)} كج`, c:"#10b981"},
                            {l:"BMI",         v:fmtN(ib.bmi),                           c:"#8b5cf6"},
                            {l:"دهون الحشوية",v:`${ib.visceralFatLevel??"—"}`,         c:"#dc2626"},
                            {l:"معدل الأيض",  v:`${ib.basalMetabolicRate??"—"} كالورى`,c:"#0ea5e9"},
                            {l:"الوزن المثالى",v:`${fmtN(ib.idealBodyWeight)} كج`,     c:"#10b981"},
                          ].map(m=>(
                            <div className="ib-metric" key={m.l}>
                              <div className="ib-val" style={{color:m.c}}>{m.v}</div>
                              <div className="ib-lbl">{m.l}</div>
                            </div>
                          ))}
                        </div>
                        {/* Indicators */}
                        <div style={{marginTop:12,display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                          <span style={{fontSize:12,color:"#64748b",marginLeft:4}}>المؤشرات:</span>
                          {ib.indicatorBMI&&<><span style={{fontSize:11,color:"#94a3b8"}}>BMI</span><IndicatorBadge v={ib.indicatorBMI}/></>}
                          {ib.indicatorFatPct&&<><span style={{fontSize:11,color:"#94a3b8"}}>الدهون</span><IndicatorBadge v={ib.indicatorFatPct}/></>}
                          {ib.indicatorVisceralFat&&<><span style={{fontSize:11,color:"#94a3b8"}}>الحشوية</span><IndicatorBadge v={ib.indicatorVisceralFat}/></>}
                          {ib.indicatorMuscleMass&&<><span style={{fontSize:11,color:"#94a3b8"}}>العضلات</span><IndicatorBadge v={ib.indicatorMuscleMass}/></>}
                        </div>
                      </div>
                    ))}
                    <Pagination total={p.inBodyResults.length} page={pg("inbody")} setPage={n=>sp("inbody",n as number)}/>
                  </>
                }
              </div>
            )}
          </div>
        </>}
      </div>
    </>
  );
}