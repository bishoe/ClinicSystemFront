 
// import React, { useState, useMemo } from "react";
// import { useQuery, useMutation } from "@apollo/client";
// import { useAuth } from "../../../base/Login/AuthContext";
// import { GET_ALL_EMPLOYEES } from "../employeeQueries";
// import "./SalaryManager.css";
// import { Employee } from "../Employee";
// import { GET_SALARY_STRUCTURE, GET_MONTHLY_SALARIES, GET_OVERTIME_RECORDS, GET_SALARY_DEDUCTIONS, GET_SALARY_ADVANCES, UPSERT_SALARY_STRUCTURE, GENERATE_MONTHLY_SALARY, UPDATE_MONTHLY_SALARY, APPROVE_SALARY, MARK_SALARY_PAID, ADD_OVERTIME, DELETE_OVERTIME, ADD_DEDUCTION, UPDATE_DEDUCTION, DELETE_DEDUCTION, ADD_ADVANCE, APPROVE_ADVANCE, REJECT_ADVANCE, UPDATE_ADVANCE, DELETE_ADVANCE } from "./Salary.queries";
// import { ActiveTab, SalaryStructure, MonthlySalary, SalaryDeduction, SalaryAdvance, OvertimeRecord, MONTHS, fmtCurrency, fmtDate, STATUS_CONFIG, DEDUCTION_TYPES, ADVANCE_STATUS_CONFIG } from "./Salary.types";
 
 

// // ─── Helpers ──────────────────────────────────────────────────────────────────
// const getInitials = (name: string) =>
//   name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "؟";
// const currentMonth = new Date().getMonth() + 1;
// const currentYear  = new Date().getFullYear();
// const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

// // ─── Toast ────────────────────────────────────────────────────────────────────
// const Toast: React.FC<{ msg: string; type: "success"|"error"|"info" }> = ({ msg, type }) => (
//   <div className={`sm-toast ${type}`}>
//     <i className={`fas fa-${type==="success"?"circle-check":type==="error"?"circle-xmark":"circle-info"}`}/>
//     {msg}
//   </div>
// );

// // ─── Modal ────────────────────────────────────────────────────────────────────
// const Modal: React.FC<{ title: string; icon: string; onClose: () => void; children: React.ReactNode; maxWidth?: number }> =
// ({ title, icon, onClose, children, maxWidth = 560 }) => (
//   <div className="sm-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
//     <div className="sm-modal" style={{ maxWidth }}>
//       <div className="sm-modal-header">
//         <div className="sm-modal-title"><i className={`fas ${icon}`}/>{title}</div>
//         <button className="sm-modal-close" onClick={onClose}><i className="fas fa-xmark"/></button>
//       </div>
//       {children}
//     </div>
//   </div>
// );

// // ─── Main Component ───────────────────────────────────────────────────────────
// const SalaryManager: React.FC = () => {
//   const { user } = useAuth();

//   // ── State ──────────────────────────────────────────────────────────────────
//   const [activeTab,  setActiveTab]  = useState<ActiveTab>("structure");
//   const [toast,      setToast]      = useState<{msg:string;type:"success"|"error"|"info"}|null>(null);
//   const [selMonth,   setSelMonth]   = useState(currentMonth);
//   const [selYear,    setSelYear]    = useState(currentYear);
//   const [searchText, setSearchText] = useState("");

//   // Modals
//   const [modal, setModal] = useState<string|null>(null);  // "structure"|"editSalary"|"overtime"|"deduction"|"editDeduction"|"advance"|"editAdvance"

//   // Edit targets
//   const [editStructure,  setEditStructure]  = useState<SalaryStructure|null>(null);
//   const [editSalary,     setEditSalary]     = useState<MonthlySalary|null>(null);
//   const [editDeduction,  setEditDeduction]  = useState<SalaryDeduction|null>(null);
//   const [editAdvance,    setEditAdvance]    = useState<SalaryAdvance|null>(null);
//   const [deductSalaryId, setDeductSalaryId] = useState<number|null>(null);

//   // Forms
//   const [structForm, setStructForm] = useState({
//     employeeId:0, basicSalary:"", housingAllowance:"", transportAllowance:"",
//     mealAllowance:"", otherAllowances:"", effectiveDate: new Date().toISOString().split("T")[0],
//   });
//   const [salaryForm, setSalaryForm] = useState({
//     overtimePay:"", bonusAmount:"", deductionAbsence:"", deductionLate:"",
//     deductionAdvance:"", deductionOther:"", notes:"",
//   });
//   const [otForm, setOtForm] = useState({
//     employeeId:0, overtimeDate: new Date().toISOString().split("T")[0],
//     hours:"", hourlyRate:"", notes:"",
//   });
//   const [dedForm, setDedForm] = useState({
//     deductionType:"Absence", amount:"", description:"",
//   });
//   const [advForm, setAdvForm] = useState({
//     employeeId:0, amount:"", deductMonths:"1", notes:"",
//   });

//   const showToast = (msg:string, type:"success"|"error"|"info"="success") => {
//     setToast({msg,type}); setTimeout(()=>setToast(null),3500);
//   };
//   const closeModal = () => { setModal(null); setEditStructure(null); setEditSalary(null); setEditDeduction(null); setEditAdvance(null); setDeductSalaryId(null); };

//   // ── Queries ────────────────────────────────────────────────────────────────
//   const { data: empData } = useQuery(GET_ALL_EMPLOYEES, { variables:{ branchId: user?.branchID??0 }, skip:!user });
//   const employees: Employee[] = empData?.allEmployees || [];

//   const { data: structData,  refetch: refetchStruct }    = useQuery(GET_SALARY_STRUCTURE,  { skip:!user });
//   const { data: salaryData,  refetch: refetchSalaries }  = useQuery(GET_MONTHLY_SALARIES,  { variables:{ month:selMonth, year:selYear }, skip:!user });
//   const { data: otData,      refetch: refetchOT }        = useQuery(GET_OVERTIME_RECORDS,  { variables:{ month:selMonth, year:selYear }, skip:!user });
//   const { data: dedData,     refetch: refetchDed }       = useQuery(GET_SALARY_DEDUCTIONS, { variables:{ month:selMonth, year:selYear }, skip:!user });
//   const { data: advData,     refetch: refetchAdv }       = useQuery(GET_SALARY_ADVANCES,   { skip:!user });

//   const structures:  SalaryStructure[]  = structData?.salaryStructure  || [];
//   const salaries:    MonthlySalary[]    = salaryData?.monthlySalaries   || [];
//   const overtimes:   OvertimeRecord[]   = otData?.overtimeRecords       || [];
//   const deductions:  SalaryDeduction[]  = dedData?.salaryDeductions     || [];
//   const advances:    SalaryAdvance[]    = advData?.salaryAdvances        || [];

//   // ── Mutations ──────────────────────────────────────────────────────────────
//   const [upsertStruct]    = useMutation(UPSERT_SALARY_STRUCTURE);
//   const [generateSalary]  = useMutation(GENERATE_MONTHLY_SALARY);
//   const [updateSalary]    = useMutation(UPDATE_MONTHLY_SALARY);
//   const [approveSalary]   = useMutation(APPROVE_SALARY);
//   const [markPaid]        = useMutation(MARK_SALARY_PAID);
//   const [addOvertime]     = useMutation(ADD_OVERTIME);
//   const [deleteOvertime]  = useMutation(DELETE_OVERTIME);
//   const [addDeduction]    = useMutation(ADD_DEDUCTION);
//   const [updateDeduction] = useMutation(UPDATE_DEDUCTION);
//   const [deleteDeduction] = useMutation(DELETE_DEDUCTION);
//   const [addAdvance]      = useMutation(ADD_ADVANCE);
//   const [approveAdvance]  = useMutation(APPROVE_ADVANCE);
//   const [rejectAdvance]   = useMutation(REJECT_ADVANCE);
//   const [updateAdvance]   = useMutation(UPDATE_ADVANCE);
//   const [deleteAdvance]   = useMutation(DELETE_ADVANCE);

//   // ── KPIs ───────────────────────────────────────────────────────────────────
//   const kpis = useMemo(() => ({
//     totalNet:    salaries.reduce((s,r) => s+r.netSalary, 0),
//     totalDeduct: salaries.reduce((s,r) => s+r.totalDeductions, 0),
//     paid:        salaries.filter(r => r.status==="Paid").length,
//     pending:     salaries.filter(r => r.status==="Draft").length,
//     empCount:    structures.length,
//     pendingAdv:  advances.filter(a => a.status==="Pending").length,
//   }), [salaries, structures, advances]);

//   // ── Search filter ──────────────────────────────────────────────────────────
//   const filtered = <T extends { employeeName:string; branchName?:string }>(list: T[]) => {
//     if (!searchText.trim()) return list;
//     const q = searchText.toLowerCase();
//     return list.filter(r => r.employeeName?.toLowerCase().includes(q) || r.branchName?.toLowerCase().includes(q));
//   };

//   // ── Handlers: Structure ────────────────────────────────────────────────────
//   const handleSaveStruct = async () => {
//     if (!structForm.employeeId || !structForm.basicSalary) { showToast("يجب اختيار الموظف والراتب الأساسي","error"); return; }
//     try {
//       await upsertStruct({ variables: {
//         employeeId: structForm.employeeId, basicSalary: parseFloat(structForm.basicSalary),
//         housingAllowance: parseFloat(structForm.housingAllowance||"0"),
//         transportAllowance: parseFloat(structForm.transportAllowance||"0"),
//         mealAllowance: parseFloat(structForm.mealAllowance||"0"),
//         otherAllowances: parseFloat(structForm.otherAllowances||"0"),
//         effectiveDate: new Date(structForm.effectiveDate).toISOString(),
//       }});
//       showToast("✓ تم حفظ هيكل الراتب"); refetchStruct(); closeModal();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   // ── Handlers: Payroll ──────────────────────────────────────────────────────
//   const handleGenerate = async (empId: number) => {
//     try {
//       await generateSalary({ variables:{ employeeId:empId, month:selMonth, year:selYear }});
//       showToast("✓ تم توليد الراتب"); refetchSalaries();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   const handleGenerateAll = async () => {
//     if (!window.confirm(`توليد رواتب ${MONTHS[selMonth-1]} ${selYear} لجميع الموظفين؟`)) return;
//     let count = 0;
//     for (const s of structures) {
//       try { await generateSalary({ variables:{ employeeId:s.employeeID, month:selMonth, year:selYear }}); count++; } catch{}
//     }
//     showToast(`✓ تم توليد ${count} راتب`); refetchSalaries();
//   };

//   const handleSaveEditSalary = async () => {
//     if (!editSalary) return;
//     try {
//       await updateSalary({ variables: {
//         salaryId: editSalary.salaryID,
//         overtimePay:       salaryForm.overtimePay       ? parseFloat(salaryForm.overtimePay)       : null,
//         bonusAmount:       salaryForm.bonusAmount        ? parseFloat(salaryForm.bonusAmount)        : null,
//         deductionAbsence:  salaryForm.deductionAbsence  ? parseFloat(salaryForm.deductionAbsence)  : null,
//         deductionLate:     salaryForm.deductionLate      ? parseFloat(salaryForm.deductionLate)      : null,
//         deductionAdvance:  salaryForm.deductionAdvance  ? parseFloat(salaryForm.deductionAdvance)  : null,
//         deductionOther:    salaryForm.deductionOther     ? parseFloat(salaryForm.deductionOther)     : null,
//         notes:             salaryForm.notes || null,
//       }});
//       showToast("✓ تم تعديل الراتب"); refetchSalaries(); closeModal();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   const handleApprove = async (salaryId: number) => {
//     try { await approveSalary({variables:{salaryId}}); showToast("✓ تم اعتماد الراتب"); refetchSalaries();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   const handlePaid = async (salaryId: number) => {
//     if (!window.confirm("تأكيد صرف الراتب؟")) return;
//     try { await markPaid({variables:{salaryId}}); showToast("✓ تم صرف الراتب"); refetchSalaries();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   // ── Handlers: Overtime ────────────────────────────────────────────────────
//   const handleSaveOT = async () => {
//     if (!otForm.employeeId||!otForm.hours||!otForm.hourlyRate) { showToast("يجب ملء الحقول المطلوبة","error"); return; }
//     try {
//       await addOvertime({ variables:{
//         employeeId: otForm.employeeId,
//         overtimeDate: new Date(otForm.overtimeDate).toISOString(),
//         hours: parseFloat(otForm.hours), hourlyRate: parseFloat(otForm.hourlyRate),
//         notes: otForm.notes||null,
//       }});
//       showToast("✓ تم تسجيل الأوفرتايم"); refetchOT(); refetchSalaries();
//       setOtForm({employeeId:0, overtimeDate:new Date().toISOString().split("T")[0], hours:"", hourlyRate:"", notes:""});
//       closeModal();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   const handleDeleteOT = async (overtimeId: number) => {
//     if (!window.confirm("حذف سجل الأوفرتايم؟")) return;
//     try { await deleteOvertime({variables:{overtimeId}}); showToast("✓ تم الحذف"); refetchOT(); refetchSalaries();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   // ── Handlers: Deductions ──────────────────────────────────────────────────
//   const handleSaveDed = async () => {
//     if (!dedForm.amount) { showToast("يجب إدخال المبلغ","error"); return; }
//     try {
//       if (editDeduction) {
//         await updateDeduction({ variables:{
//           deductionId: editDeduction.deductionID,
//           deductionType: dedForm.deductionType,
//           amount: parseFloat(dedForm.amount),
//           description: dedForm.description||null,
//         }});
//         showToast("✓ تم تعديل الخصم");
//       } else {
//         if (!deductSalaryId) { showToast("يجب اختيار المرتب","error"); return; }
//         await addDeduction({ variables:{
//           salaryId: deductSalaryId,
//           deductionType: dedForm.deductionType,
//           amount: parseFloat(dedForm.amount),
//           description: dedForm.description||null,
//         }});
//         showToast("✓ تم إضافة الخصم");
//       }
//       refetchDed(); refetchSalaries(); closeModal();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   const handleDeleteDed = async (deductionId: number) => {
//     if (!window.confirm("حذف هذا الخصم؟")) return;
//     try { await deleteDeduction({variables:{deductionId}}); showToast("✓ تم حذف الخصم"); refetchDed(); refetchSalaries();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   // ── Handlers: Advances ────────────────────────────────────────────────────
//   const handleSaveAdv = async () => {
//     if (!advForm.amount) { showToast("يجب إدخال المبلغ","error"); return; }
//     try {
//       if (editAdvance) {
//         await updateAdvance({ variables:{
//           advanceId: editAdvance.advanceID,
//           amount: parseFloat(advForm.amount),
//           deductMonths: parseInt(advForm.deductMonths),
//           notes: advForm.notes||null,
//         }});
//         showToast("✓ تم تعديل السلفة");
//       } else {
//         if (!advForm.employeeId) { showToast("يجب اختيار الموظف","error"); return; }
//         await addAdvance({ variables:{
//           employeeId: advForm.employeeId,
//           amount: parseFloat(advForm.amount),
//           deductMonths: parseInt(advForm.deductMonths),
//           notes: advForm.notes||null,
//         }});
//         showToast("✓ تم تسجيل السلفة");
//       }
//       refetchAdv(); closeModal();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   const handleApproveAdv = async (advanceId: number) => {
//     try { await approveAdvance({variables:{advanceId}}); showToast("✓ تم اعتماد السلفة"); refetchAdv();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   const handleRejectAdv = async (advanceId: number) => {
//     if (!window.confirm("رفض السلفة؟")) return;
//     try { await rejectAdvance({variables:{advanceId}}); showToast("✓ تم رفض السلفة"); refetchAdv();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   const handleDeleteAdv = async (advanceId: number) => {
//     if (!window.confirm("حذف السلفة؟")) return;
//     try { await deleteAdvance({variables:{advanceId}}); showToast("✓ تم حذف السلفة"); refetchAdv();
//     } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
//   };

//   // ── Open Modals helpers ────────────────────────────────────────────────────
//   const openEditStruct = (s: SalaryStructure) => {
//     setEditStructure(s);
//     setStructForm({ employeeId:s.employeeID, basicSalary:String(s.basicSalary),
//       housingAllowance:String(s.housingAllowance), transportAllowance:String(s.transportAllowance),
//       mealAllowance:String(s.mealAllowance), otherAllowances:String(s.otherAllowances),
//       effectiveDate:s.effectiveDate.split("T")[0] });
//     setModal("structure");
//   };

//   const openEditSalary = (s: MonthlySalary) => {
//     setEditSalary(s);
//     setSalaryForm({ overtimePay:String(s.overtimePay), bonusAmount:String(s.bonusAmount),
//       deductionAbsence:String(s.deductionAbsence), deductionLate:String(s.deductionLate),
//       deductionAdvance:String(s.deductionAdvance), deductionOther:String(s.deductionOther),
//       notes:s.notes||"" });
//     setModal("editSalary");
//   };

//   const openAddDeduction = (salaryId: number) => {
//     setDeductSalaryId(salaryId);
//     setEditDeduction(null);
//     setDedForm({ deductionType:"Absence", amount:"", description:"" });
//     setModal("deduction");
//   };

//   const openEditDeduction = (d: SalaryDeduction) => {
//     setEditDeduction(d);
//     setDedForm({ deductionType:d.deductionType, amount:String(d.amount), description:d.description||"" });
//     setModal("deduction");
//   };

//   const openEditAdvance = (a: SalaryAdvance) => {
//     setEditAdvance(a);
//     setAdvForm({ employeeId:a.employeeID, amount:String(a.amount), deductMonths:String(a.deductMonths), notes:a.notes||"" });
//     setModal("advance");
//   };

//   // ── JSX ────────────────────────────────────────────────────────────────────
//   return (
//     <div className="sm-root">
//       <div className="sm-content">

//         {/* Header */}
//         <div className="sm-header">
//           <div className="sm-header-left">
//             <div className="sm-header-icon"><i className="fas fa-money-bill-wave"/></div>
//             <div className="sm-header-title">
//               <h1>إدارة الرواتب</h1>
//               <p>هيكل الرواتب — كشف الرواتب — الأوفرتايم — الخصومات — السلف</p>
//             </div>
//           </div>
//           <div className="sm-period">
//             <i className="fas fa-calendar-alt" style={{color:"var(--primary)",fontSize:".85rem"}}/>
//             <select value={selMonth} onChange={e=>setSelMonth(Number(e.target.value))}>
//               {MONTHS.map((m,i)=><option key={i} value={i+1}>{m}</option>)}
//             </select>
//             <select value={selYear} onChange={e=>setSelYear(Number(e.target.value))}>
//               {years.map(y=><option key={y} value={y}>{y}</option>)}
//             </select>
//           </div>
//         </div>

//         {/* KPIs */}
//         <div className="sm-kpis">
//           {[
//             { color:"var(--primary)",  icon:"fa-users",                val:kpis.empCount,              lbl:"إجمالي الموظفين"     },
//             { color:"var(--emerald)",  icon:"fa-money-bill-trend-up",  val:fmtCurrency(kpis.totalNet), lbl:"صافي الرواتب"        },
//             { color:"var(--rose)",     icon:"fa-arrow-trend-down",     val:fmtCurrency(kpis.totalDeduct), lbl:"إجمالي الخصومات" },
//             { color:"var(--amber)",    icon:"fa-hourglass-half",       val:kpis.pending,               lbl:"بانتظار الاعتماد"    },
//             { color:"var(--violet)",   icon:"fa-hand-holding-dollar",  val:kpis.pendingAdv,            lbl:"سلف معلقة"           },
//           ].map((k,i)=>(
//             <div key={i} className="sm-kpi" style={{"--kpi-color":k.color} as any}>
//               <div className="sm-kpi-icon"><i className={`fas ${k.icon}`}/></div>
//               <div className="sm-kpi-val">{k.val}</div>
//               <div className="sm-kpi-lbl">{k.lbl}</div>
//             </div>
//           ))}
//         </div>

//         {/* Tabs */}
//         <div className="sm-tabs">
//           {[
//             {key:"structure",  label:"هيكل الرواتب",  icon:"fa-table-list"         },
//             {key:"payroll",    label:"كشف الرواتب",   icon:"fa-file-invoice-dollar" },
//             {key:"overtime",   label:"الأوفرتايم",    icon:"fa-clock"              },
//             {key:"deductions", label:"الخصومات",      icon:"fa-circle-minus"       },
//             {key:"advances",   label:"السلف",          icon:"fa-hand-holding-dollar"},
//           ].map(t=>(
//             <button key={t.key} className={`sm-tab ${activeTab===t.key?"active":""}`}
//               onClick={()=>{setActiveTab(t.key as ActiveTab);setSearchText("");}}>
//               <i className={`fas ${t.icon}`}/>{t.label}
//             </button>
//           ))}
//         </div>

//         {/* Search bar — shared */}
//         <div style={{marginBottom:"1rem",position:"relative",maxWidth:300}}>
//           <i className="fas fa-magnifying-glass" style={{position:"absolute",right:".85rem",top:"50%",transform:"translateY(-50%)",color:"var(--slate-400)",fontSize:".8rem",pointerEvents:"none"}}/>
//           <input className="sm-input" style={{paddingRight:"2.2rem"}} placeholder="بحث بالاسم..."
//             value={searchText} onChange={e=>setSearchText(e.target.value)}/>
//         </div>

//         {/* ══ STRUCTURE TAB ══ */}
//         {activeTab==="structure" && (
//           <div className="sm-card">
//             <div className="sm-card-header">
//               <div className="sm-card-title"><i className="fas fa-table-list"/>هيكل رواتب الموظفين</div>
//               <button className="sm-btn sm-btn-primary" onClick={()=>{setEditStructure(null);setStructForm({employeeId:0,basicSalary:"",housingAllowance:"",transportAllowance:"",mealAllowance:"",otherAllowances:"",effectiveDate:new Date().toISOString().split("T")[0]});setModal("structure");}}>
//                 <i className="fas fa-plus"/>إضافة
//               </button>
//             </div>
//             {filtered(structures).length===0 ? (
//               <div className="sm-empty"><i className="fas fa-table-list"/><p>لا توجد بيانات</p></div>
//             ) : (
//               <div className="sm-table-wrap">
//                 <table className="sm-table">
//                   <thead><tr>
//                     <th>الموظف</th><th>الأساسي</th><th>سكن</th><th>مواصلات</th><th>وجبات</th><th>أخرى</th><th>الإجمالي</th><th>تاريخ التطبيق</th><th></th>
//                   </tr></thead>
//                   <tbody>
//                     {filtered(structures).map(s=>(
//                       <tr key={s.salaryStructureID}>
//                         <td><div className="sm-emp-cell"><div className="sm-avatar">{getInitials(s.employeeName)}</div><div><div className="sm-emp-name">{s.employeeName}</div>{s.branchName&&<div className="sm-emp-branch">{s.branchName}</div>}</div></div></td>
//                         <td><span className="sm-amount positive">{fmtCurrency(s.basicSalary)}</span></td>
//                         <td>{fmtCurrency(s.housingAllowance)}</td>
//                         <td>{fmtCurrency(s.transportAllowance)}</td>
//                         <td>{fmtCurrency(s.mealAllowance)}</td>
//                         <td>{fmtCurrency(s.otherAllowances)}</td>
//                         <td><span className="sm-amount neutral">{fmtCurrency(s.totalSalary)}</span></td>
//                         <td>{fmtDate(s.effectiveDate)}</td>
//                         <td><button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" onClick={()=>openEditStruct(s)}><i className="fas fa-pen"/></button></td>
//                       </tr>
//                     ))}
//                   </tbody>
//                   <tfoot><tr>
//                     <td colSpan={6}>الإجمالي ({filtered(structures).length} موظف)</td>
//                     <td colSpan={3}><span className="sm-amount neutral">{fmtCurrency(filtered(structures).reduce((s,r)=>s+r.totalSalary,0))}</span></td>
//                   </tr></tfoot>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}

//         {/* ══ PAYROLL TAB ══ */}
//         {activeTab==="payroll" && (
//           <div className="sm-card">
//             <div className="sm-card-header">
//               <div className="sm-card-title"><i className="fas fa-file-invoice-dollar"/>كشف رواتب {MONTHS[selMonth-1]} {selYear}</div>
//               <button className="sm-btn sm-btn-primary" onClick={handleGenerateAll}>
//                 <i className="fas fa-wand-magic-sparkles"/>توليد الكل
//               </button>
//             </div>
//             {filtered(salaries).length===0 ? (
//               <div className="sm-empty"><i className="fas fa-file-invoice-dollar"/><p>لا توجد رواتب — اضغط "توليد الكل"</p></div>
//             ) : (
//               <div className="sm-table-wrap">
//                 <table className="sm-table">
//                   <thead><tr>
//                     <th>الموظف</th><th>الأساسي</th><th>البدلات</th><th>أوفرتايم</th><th>مكافآت</th><th>الخصومات</th><th>الإجمالي</th><th>الصافي</th><th>الحالة</th><th>إجراءات</th>
//                   </tr></thead>
//                   <tbody>
//                     {filtered(salaries).map(s=>{
//                       const cfg = STATUS_CONFIG[s.status];
//                       return (
//                         <tr key={s.salaryID}>
//                           <td><div className="sm-emp-cell"><div className="sm-avatar">{getInitials(s.employeeName)}</div><div><div className="sm-emp-name">{s.employeeName}</div>{s.branchName&&<div className="sm-emp-branch">{s.branchName}</div>}</div></div></td>
//                           <td>{fmtCurrency(s.basicSalary)}</td>
//                           <td><span className="sm-amount positive">+{fmtCurrency(s.totalAllowances)}</span></td>
//                           <td><span className="sm-amount positive">+{fmtCurrency(s.overtimePay)}</span></td>
//                           <td><span className="sm-amount positive">+{fmtCurrency(s.bonusAmount)}</span></td>
//                           <td><span className="sm-amount negative">-{fmtCurrency(s.totalDeductions)}</span></td>
//                           <td>{fmtCurrency(s.grossSalary)}</td>
//                           <td><span className="sm-amount neutral" style={{fontSize:".92rem"}}>{fmtCurrency(s.netSalary)}</span></td>
//                           <td><span className={`sm-status ${cfg.cls}`}><i className={`fas ${cfg.icon}`}/>{cfg.label}</span></td>
//                           <td>
//                             <div className="sm-actions">
//                               {s.status==="Draft" && <>
//                                 <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" title="تعديل" onClick={()=>openEditSalary(s)}><i className="fas fa-pen"/></button>
//                                 <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" title="إضافة خصم" onClick={()=>openAddDeduction(s.salaryID)}><i className="fas fa-circle-minus"/></button>
//                                 <button className="sm-btn sm-btn-emerald sm-btn-sm" onClick={()=>handleApprove(s.salaryID)}><i className="fas fa-check"/>اعتماد</button>
//                               </>}
//                               {s.status==="Draft" && <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" title="إعادة توليد" onClick={()=>handleGenerate(s.employeeID)}><i className="fas fa-rotate"/></button>}
//                               {s.status==="Approved" && <button className="sm-btn sm-btn-primary sm-btn-sm" onClick={()=>handlePaid(s.salaryID)}><i className="fas fa-money-bill-wave"/>صرف</button>}
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                   <tfoot><tr>
//                     <td colSpan={5}>الإجمالي ({filtered(salaries).length} موظف)</td>
//                     <td><span className="sm-amount negative">-{fmtCurrency(filtered(salaries).reduce((s,r)=>s+r.totalDeductions,0))}</span></td>
//                     <td>{fmtCurrency(filtered(salaries).reduce((s,r)=>s+r.grossSalary,0))}</td>
//                     <td><span className="sm-amount neutral">{fmtCurrency(filtered(salaries).reduce((s,r)=>s+r.netSalary,0))}</span></td>
//                     <td colSpan={2}/>
//                   </tr></tfoot>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}

//         {/* ══ OVERTIME TAB ══ */}
//         {activeTab==="overtime" && (
//           <div className="sm-card">
//             <div className="sm-card-header">
//               <div className="sm-card-title"><i className="fas fa-clock"/>سجل الأوفرتايم — {MONTHS[selMonth-1]} {selYear}</div>
//               <button className="sm-btn sm-btn-amber" onClick={()=>setModal("overtime")}><i className="fas fa-plus"/>إضافة</button>
//             </div>
//             {filtered(overtimes).length===0 ? (
//               <div className="sm-empty"><i className="fas fa-clock"/><p>لا توجد سجلات أوفرتايم</p></div>
//             ) : (
//               <div className="sm-table-wrap">
//                 <table className="sm-table">
//                   <thead><tr><th>الموظف</th><th>التاريخ</th><th>الساعات</th><th>سعر الساعة</th><th>الإجمالي</th><th>ملاحظات</th><th></th></tr></thead>
//                   <tbody>
//                     {filtered(overtimes).map(o=>(
//                       <tr key={o.overtimeID}>
//                         <td><div className="sm-emp-cell"><div className="sm-avatar" style={{background:"linear-gradient(135deg,var(--amber),#f59e0b)"}}>{getInitials(o.employeeName)}</div><div><div className="sm-emp-name">{o.employeeName}</div>{o.branchName&&<div className="sm-emp-branch">{o.branchName}</div>}</div></div></td>
//                         <td>{fmtDate(o.overtimeDate)}</td>
//                         <td><span style={{fontWeight:700,color:"var(--amber)"}}>{o.hours} س</span></td>
//                         <td>{fmtCurrency(o.hourlyRate)}</td>
//                         <td><span className="sm-amount positive">{fmtCurrency(o.totalAmount)}</span></td>
//                         <td style={{color:"var(--slate-500)",fontSize:".8rem"}}>{o.notes||"—"}</td>
//                         <td>
//                           <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" title="حذف"
//                             style={{background:"#fef2f2",color:"var(--rose)"}}
//                             onClick={()=>handleDeleteOT(o.overtimeID)}>
//                             <i className="fas fa-trash"/>
//                           </button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                   <tfoot><tr>
//                     <td colSpan={4}>الإجمالي</td>
//                     <td><span className="sm-amount positive">{fmtCurrency(filtered(overtimes).reduce((s,r)=>s+r.totalAmount,0))}</span></td>
//                     <td colSpan={2}/>
//                   </tr></tfoot>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}

//         {/* ══ DEDUCTIONS TAB ══ */}
//         {activeTab==="deductions" && (
//           <div className="sm-card">
//             <div className="sm-card-header">
//               <div className="sm-card-title"><i className="fas fa-circle-minus"/>سجل الخصومات — {MONTHS[selMonth-1]} {selYear}</div>
//             </div>
//             {filtered(deductions).length===0 ? (
//               <div className="sm-empty"><i className="fas fa-circle-minus"/><p>لا توجد خصومات لهذا الشهر — أضفها من كشف الرواتب</p></div>
//             ) : (
//               <div className="sm-table-wrap">
//                 <table className="sm-table">
//                   <thead><tr><th>الموظف</th><th>نوع الخصم</th><th>المبلغ</th><th>السبب</th><th>التاريخ</th><th></th></tr></thead>
//                   <tbody>
//                     {filtered(deductions).map(d=>{
//                       const dt = DEDUCTION_TYPES.find(t=>t.value===d.deductionType);
//                       return (
//                         <tr key={d.deductionID}>
//                           <td><div className="sm-emp-cell"><div className="sm-avatar" style={{background:`linear-gradient(135deg,${dt?.color||"#64748b"},${dt?.color||"#94a3b8"})`}}>{getInitials(d.employeeName)}</div><div><div className="sm-emp-name">{d.employeeName}</div>{d.branchName&&<div className="sm-emp-branch">{d.branchName}</div>}</div></div></td>
//                           <td><span className="sm-status" style={{background:`${dt?.color||"#64748b"}18`,color:dt?.color||"#64748b"}}>{dt?.label||d.deductionType}</span></td>
//                           <td><span className="sm-amount negative">{fmtCurrency(d.amount)}</span></td>
//                           <td style={{color:"var(--slate-500)",fontSize:".8rem"}}>{d.description||"—"}</td>
//                           <td>{fmtDate(d.createdAt)}</td>
//                           <td>
//                             <div className="sm-actions">
//                               <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" onClick={()=>openEditDeduction(d)}><i className="fas fa-pen"/></button>
//                               <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" style={{background:"#fef2f2",color:"var(--rose)"}} onClick={()=>handleDeleteDed(d.deductionID)}><i className="fas fa-trash"/></button>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                   <tfoot><tr>
//                     <td colSpan={2}>الإجمالي</td>
//                     <td><span className="sm-amount negative">{fmtCurrency(filtered(deductions).reduce((s,r)=>s+r.amount,0))}</span></td>
//                     <td colSpan={3}/>
//                   </tr></tfoot>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}

//         {/* ══ ADVANCES TAB ══ */}
//         {activeTab==="advances" && (
//           <div className="sm-card">
//             <div className="sm-card-header">
//               <div className="sm-card-title"><i className="fas fa-hand-holding-dollar"/>سجل السلف</div>
//               <button className="sm-btn sm-btn-rose" onClick={()=>{setEditAdvance(null);setAdvForm({employeeId:0,amount:"",deductMonths:"1",notes:""});setModal("advance");}}>
//                 <i className="fas fa-plus"/>إضافة سلفة
//               </button>
//             </div>
//             {filtered(advances).length===0 ? (
//               <div className="sm-empty"><i className="fas fa-hand-holding-dollar"/><p>لا توجد سلف مسجلة</p></div>
//             ) : (
//               <div className="sm-table-wrap">
//                 <table className="sm-table">
//                   <thead><tr><th>الموظف</th><th>المبلغ</th><th>الخصم الشهري</th><th>المتبقي</th><th>التاريخ</th><th>الحالة</th><th>إجراءات</th></tr></thead>
//                   <tbody>
//                     {filtered(advances).map(a=>{
//                       const cfg = ADVANCE_STATUS_CONFIG[a.status];
//                       const pct = a.remainingAmount!=null && a.amount>0 ? Math.round(((a.amount-(a.remainingAmount??a.amount))/a.amount)*100) : 0;
//                       return (
//                         <tr key={a.advanceID}>
//                           <td><div className="sm-emp-cell"><div className="sm-avatar" style={{background:"linear-gradient(135deg,var(--rose),#f43f5e)"}}>{getInitials(a.employeeName)}</div><div><div className="sm-emp-name">{a.employeeName}</div>{a.branchName&&<div className="sm-emp-branch">{a.branchName}</div>}</div></div></td>
//                           <td><span className="sm-amount negative">{fmtCurrency(a.amount)}</span></td>
//                           <td>{fmtCurrency(a.monthlyDeduction)} × {a.deductMonths} ش</td>
//                           <td>
//                             <div>{fmtCurrency(a.remainingAmount??a.amount)}</div>
//                             <div className="sm-progress-wrap" style={{marginTop:".3rem",width:100}}>
//                               <div className="sm-progress-bar" style={{width:`${pct}%`}}/>
//                             </div>
//                           </td>
//                           <td>{fmtDate(a.requestDate)}</td>
//                           <td><span className={`sm-status ${cfg.cls}`}>{cfg.label}</span></td>
//                           <td>
//                             <div className="sm-actions">
//                               {a.status==="Pending" && <>
//                                 <button className="sm-btn sm-btn-emerald sm-btn-sm" onClick={()=>handleApproveAdv(a.advanceID)}><i className="fas fa-check"/>اعتماد</button>
//                                 <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" onClick={()=>openEditAdvance(a)}><i className="fas fa-pen"/></button>
//                                 <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" style={{background:"#fef2f2",color:"var(--rose)"}} onClick={()=>handleRejectAdv(a.advanceID)}><i className="fas fa-ban"/></button>
//                               </>}
//                               {(a.status==="Pending"||a.status==="Rejected") &&
//                                 <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" style={{background:"#fef2f2",color:"var(--rose)"}} onClick={()=>handleDeleteAdv(a.advanceID)}><i className="fas fa-trash"/></button>
//                               }
//                               {a.status==="Approved" && <span style={{fontSize:".75rem",color:"var(--emerald)",fontWeight:700}}><i className="fas fa-rotate me-1"/>جاري الخصم</span>}
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                   <tfoot><tr>
//                     <td>الإجمالي</td>
//                     <td><span className="sm-amount negative">{fmtCurrency(filtered(advances).reduce((s,r)=>s+r.amount,0))}</span></td>
//                     <td colSpan={5}/>
//                   </tr></tfoot>
//                 </table>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* ══════════════ MODALS ══════════════ */}

//       {/* Structure Modal */}
//       {modal==="structure" && (
//         <Modal title={editStructure?"تعديل هيكل الراتب":"إضافة هيكل راتب"} icon="fa-table-list" onClose={closeModal}>
//           <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
//             <div className="sm-field" style={{gridColumn:"1/-1"}}>
//               <label className="sm-label"><i className="fas fa-user"/>الموظف <span className="req">*</span></label>
//               <select className="sm-select" value={structForm.employeeId||""} disabled={!!editStructure}
//                 onChange={e=>setStructForm(f=>({...f,employeeId:Number(e.target.value)}))}>
//                 <option value="">— اختر —</option>
//                 {employees.map((e:Employee)=><option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>)}
//               </select>
//             </div>
//             {[["basicSalary","الراتب الأساسي"],["housingAllowance","بدل سكن"],["transportAllowance","بدل مواصلات"],["mealAllowance","بدل وجبات"],["otherAllowances","بدلات أخرى"]].map(([k,l])=>(
//               <div key={k} className="sm-field">
//                 <label className="sm-label"><i className="fas fa-pound-sign"/>{l}</label>
//                 <input type="number" className="sm-input" placeholder="0" min="0"
//                   value={(structForm as any)[k]} onChange={e=>setStructForm(f=>({...f,[k]:e.target.value}))}/>
//               </div>
//             ))}
//             <div className="sm-field">
//               <label className="sm-label"><i className="fas fa-calendar"/>تاريخ التطبيق</label>
//               <input type="date" className="sm-input" value={structForm.effectiveDate}
//                 onChange={e=>setStructForm(f=>({...f,effectiveDate:e.target.value}))}/>
//             </div>
//             {structForm.basicSalary && (
//               <div style={{gridColumn:"1/-1"}}>
//                 <div className="sm-breakdown-row total">
//                   <span className="sm-breakdown-lbl">الإجمالي</span>
//                   <span className="sm-breakdown-val">{fmtCurrency([structForm.basicSalary,structForm.housingAllowance,structForm.transportAllowance,structForm.mealAllowance,structForm.otherAllowances].reduce((s,v)=>s+parseFloat(v||"0"),0))}</span>
//                 </div>
//               </div>
//             )}
//           </div>
//           <hr className="sm-divider"/>
//           <div className="d-flex gap-2 justify-content-end">
//             <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
//             <button className="sm-btn sm-btn-primary" onClick={handleSaveStruct}><i className="fas fa-floppy-disk"/>حفظ</button>
//           </div>
//         </Modal>
//       )}

//       {/* Edit Salary Modal */}
//       {modal==="editSalary" && editSalary && (
//         <Modal title={`تعديل راتب: ${editSalary.employeeName}`} icon="fa-pen" onClose={closeModal} maxWidth={640}>
//           <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
//             {[
//               ["overtimePay","الأوفرتايم","positive"],["bonusAmount","المكافأة","positive"],
//               ["deductionAbsence","خصم غياب","negative"],["deductionLate","خصم تأخير","negative"],
//               ["deductionAdvance","خصم سلفة","negative"],["deductionOther","خصومات أخرى","negative"],
//             ].map(([k,l,t])=>(
//               <div key={k} className="sm-field">
//                 <label className="sm-label" style={{color:t==="positive"?"var(--emerald)":"var(--rose)"}}><i className={`fas fa-${t==="positive"?"plus":"minus"}`}/>{l}</label>
//                 <input type="number" className="sm-input" placeholder="0" min="0"
//                   value={(salaryForm as any)[k]} onChange={e=>setSalaryForm(f=>({...f,[k]:e.target.value}))}/>
//               </div>
//             ))}
//             <div className="sm-field" style={{gridColumn:"1/-1"}}>
//               <label className="sm-label"><i className="fas fa-comment"/>ملاحظات</label>
//               <input type="text" className="sm-input" placeholder="اختياري..." value={salaryForm.notes} onChange={e=>setSalaryForm(f=>({...f,notes:e.target.value}))}/>
//             </div>
//           </div>
//           <hr className="sm-divider"/>
//           <div className="d-flex gap-2 justify-content-end">
//             <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
//             <button className="sm-btn sm-btn-primary" onClick={handleSaveEditSalary}><i className="fas fa-floppy-disk"/>حفظ</button>
//           </div>
//         </Modal>
//       )}

//       {/* Overtime Modal */}
//       {modal==="overtime" && (
//         <Modal title="إضافة أوفرتايم" icon="fa-clock" onClose={closeModal}>
//           <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
//             <div className="sm-field" style={{gridColumn:"1/-1"}}>
//               <label className="sm-label"><i className="fas fa-user"/>الموظف <span className="req">*</span></label>
//               <select className="sm-select" value={otForm.employeeId||""} onChange={e=>setOtForm(f=>({...f,employeeId:Number(e.target.value)}))}>
//                 <option value="">— اختر —</option>
//                 {employees.map((e:Employee)=><option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>)}
//               </select>
//             </div>
//             <div className="sm-field"><label className="sm-label"><i className="fas fa-calendar"/>التاريخ</label><input type="date" className="sm-input" value={otForm.overtimeDate} onChange={e=>setOtForm(f=>({...f,overtimeDate:e.target.value}))}/></div>
//             <div className="sm-field"><label className="sm-label"><i className="fas fa-hourglass-half"/>الساعات <span className="req">*</span></label><input type="number" className="sm-input" placeholder="0" min="0" step="0.5" value={otForm.hours} onChange={e=>setOtForm(f=>({...f,hours:e.target.value}))}/></div>
//             <div className="sm-field"><label className="sm-label"><i className="fas fa-pound-sign"/>سعر الساعة <span className="req">*</span></label><input type="number" className="sm-input" placeholder="0" min="0" value={otForm.hourlyRate} onChange={e=>setOtForm(f=>({...f,hourlyRate:e.target.value}))}/></div>
//             {otForm.hours&&otForm.hourlyRate&&(
//               <div style={{gridColumn:"1/-1"}}>
//                 <div className="sm-breakdown-row total">
//                   <span className="sm-breakdown-lbl">الإجمالي</span>
//                   <span className="sm-breakdown-val">{fmtCurrency(parseFloat(otForm.hours)*parseFloat(otForm.hourlyRate))}</span>
//                 </div>
//               </div>
//             )}
//             <div className="sm-field" style={{gridColumn:"1/-1"}}><label className="sm-label"><i className="fas fa-comment"/>ملاحظات</label><input type="text" className="sm-input" placeholder="اختياري..." value={otForm.notes} onChange={e=>setOtForm(f=>({...f,notes:e.target.value}))}/></div>
//           </div>
//           <hr className="sm-divider"/>
//           <div className="d-flex gap-2 justify-content-end">
//             <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
//             <button className="sm-btn sm-btn-amber" onClick={handleSaveOT}><i className="fas fa-floppy-disk"/>حفظ</button>
//           </div>
//         </Modal>
//       )}

//       {/* Deduction Modal */}
//       {modal==="deduction" && (
//         <Modal title={editDeduction?"تعديل خصم":"إضافة خصم"} icon="fa-circle-minus" onClose={closeModal}>
//           <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
//             <div className="sm-field" style={{gridColumn:"1/-1"}}>
//               <label className="sm-label"><i className="fas fa-tags"/>نوع الخصم</label>
//               <div style={{display:"flex",gap:".5rem",flexWrap:"wrap"}}>
//                 {DEDUCTION_TYPES.map(t=>(
//                   <button key={t.value} className="sm-btn sm-btn-sm" style={{border:`2px solid ${dedForm.deductionType===t.value?t.color:"var(--border)"}`,background:dedForm.deductionType===t.value?`${t.color}18`:"white",color:dedForm.deductionType===t.value?t.color:"var(--slate-600)",fontFamily:"var(--font-main)"}}
//                     onClick={()=>setDedForm(f=>({...f,deductionType:t.value}))}>
//                     {t.label}
//                   </button>
//                 ))}
//               </div>
//             </div>
//             <div className="sm-field"><label className="sm-label"><i className="fas fa-pound-sign"/>المبلغ <span className="req">*</span></label><input type="number" className="sm-input" placeholder="0" min="0" value={dedForm.amount} onChange={e=>setDedForm(f=>({...f,amount:e.target.value}))}/></div>
//             <div className="sm-field"><label className="sm-label"><i className="fas fa-comment"/>السبب</label><input type="text" className="sm-input" placeholder="اختياري..." value={dedForm.description} onChange={e=>setDedForm(f=>({...f,description:e.target.value}))}/></div>
//           </div>
//           <hr className="sm-divider"/>
//           <div className="d-flex gap-2 justify-content-end">
//             <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
//             <button className="sm-btn sm-btn-rose" onClick={handleSaveDed}><i className="fas fa-floppy-disk"/>حفظ</button>
//           </div>
//         </Modal>
//       )}

//       {/* Advance Modal */}
//       {modal==="advance" && (
//         <Modal title={editAdvance?"تعديل سلفة":"إضافة سلفة"} icon="fa-hand-holding-dollar" onClose={closeModal}>
//           <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
//             {!editAdvance && (
//               <div className="sm-field" style={{gridColumn:"1/-1"}}>
//                 <label className="sm-label"><i className="fas fa-user"/>الموظف <span className="req">*</span></label>
//                 <select className="sm-select" value={advForm.employeeId||""} onChange={e=>setAdvForm(f=>({...f,employeeId:Number(e.target.value)}))}>
//                   <option value="">— اختر —</option>
//                   {employees.map((e:Employee)=><option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>)}
//                 </select>
//               </div>
//             )}
//             <div className="sm-field"><label className="sm-label"><i className="fas fa-pound-sign"/>المبلغ <span className="req">*</span></label><input type="number" className="sm-input" placeholder="0" min="0" value={advForm.amount} onChange={e=>setAdvForm(f=>({...f,amount:e.target.value}))}/></div>
//             <div className="sm-field">
//               <label className="sm-label"><i className="fas fa-calendar-days"/>أشهر الخصم</label>
//               <select className="sm-select" value={advForm.deductMonths} onChange={e=>setAdvForm(f=>({...f,deductMonths:e.target.value}))}>
//                 {[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} {n===1?"شهر":"أشهر"}</option>)}
//               </select>
//             </div>
//             {advForm.amount && (
//               <div style={{gridColumn:"1/-1"}}>
//                 <div className="sm-breakdown-row total">
//                   <span className="sm-breakdown-lbl">الخصم الشهري</span>
//                   <span className="sm-breakdown-val">{fmtCurrency(parseFloat(advForm.amount)/parseInt(advForm.deductMonths))}</span>
//                 </div>
//               </div>
//             )}
//             <div className="sm-field" style={{gridColumn:"1/-1"}}><label className="sm-label"><i className="fas fa-comment"/>ملاحظات</label><input type="text" className="sm-input" placeholder="اختياري..." value={advForm.notes} onChange={e=>setAdvForm(f=>({...f,notes:e.target.value}))}/></div>
//           </div>
//           <hr className="sm-divider"/>
//           <div className="d-flex gap-2 justify-content-end">
//             <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
//             <button className="sm-btn sm-btn-rose" onClick={handleSaveAdv}><i className="fas fa-floppy-disk"/>حفظ</button>
//           </div>
//         </Modal>
//       )}

//       {toast && <Toast msg={toast.msg} type={toast.type}/>}
//     </div>
//   );
// };

// export default SalaryManager;
import React, { useState, useMemo } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "../../../base/Login/AuthContext";
import { GET_ALL_EMPLOYEES } from "../employeeQueries";
import "./SalaryManager.css";
import { ActiveTab, ADVANCE_STATUS_CONFIG, DEDUCTION_TYPES, Employee, fmtCurrency, fmtDate, MonthlySalary, MONTHS, OvertimeRecord, SalaryAdvance, SalaryDeduction, SalaryStructure, STATUS_CONFIG } from "./Salary.types";
import { GET_SALARY_STRUCTURE, GET_MONTHLY_SALARIES, GET_OVERTIME_RECORDS, GET_SALARY_DEDUCTIONS, GET_SALARY_ADVANCES, UPSERT_SALARY_STRUCTURE, GENERATE_MONTHLY_SALARY, UPDATE_MONTHLY_SALARY, APPROVE_SALARY, MARK_SALARY_PAID, ADD_OVERTIME, DELETE_OVERTIME, ADD_DEDUCTION, UPDATE_DEDUCTION, DELETE_DEDUCTION, ADD_ADVANCE, APPROVE_ADVANCE, REJECT_ADVANCE, UPDATE_ADVANCE, DELETE_ADVANCE } from "./Salary.queries";





// ─── Helpers ──────────────────────────────────────────────────────────────────
const getInitials = (name: string) =>
  name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "؟";
const currentMonth = new Date().getMonth() + 1;
const currentYear  = new Date().getFullYear();
const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

// ─── Pagination Hook ──────────────────────────────────────────────────────────
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

function usePagination<T>(items: T[], resetKey?: any) {
  const [page,     setPage]     = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // reset to page 1 whenever search/filter changes
  React.useEffect(() => { setPage(1); }, [resetKey, pageSize]);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage   = Math.min(page, totalPages);
  const paged      = items.slice((safePage - 1) * pageSize, safePage * pageSize);

  return { paged, page: safePage, setPage, pageSize, setPageSize, totalPages, total: items.length };
}

// ─── Pagination Bar Component ─────────────────────────────────────────────────
const PaginationBar: React.FC<{
  page: number; totalPages: number; total: number;
  pageSize: number; onPage: (p:number)=>void; onSize: (s:number)=>void;
}> = ({ page, totalPages, total, pageSize, onPage, onSize }) => {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to   = Math.min(page * pageSize, total);

  const pages: (number|"…")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("…");
    for (let i = Math.max(2, page-1); i <= Math.min(totalPages-1, page+1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push("…");
    pages.push(totalPages);
  }

  return (
    <div className="sm-pagination">
      <div className="sm-pagination-info">
        عرض {from}–{to} من {total} سجل
      </div>
      <div className="sm-pagination-controls">
        <button className="sm-page-btn" disabled={page===1} onClick={()=>onPage(1)} title="الأول">
          <i className="fas fa-angles-right"/>
        </button>
        <button className="sm-page-btn" disabled={page===1} onClick={()=>onPage(page-1)} title="السابق">
          <i className="fas fa-angle-right"/>
        </button>
        {pages.map((p,i) =>
          p === "…"
            ? <span key={`ellipsis-${i}`} className="sm-page-ellipsis">…</span>
            : <button key={p} className={`sm-page-btn ${page===p?"active":""}`} onClick={()=>onPage(p as number)}>{p}</button>
        )}
        <button className="sm-page-btn" disabled={page===totalPages} onClick={()=>onPage(page+1)} title="التالي">
          <i className="fas fa-angle-left"/>
        </button>
        <button className="sm-page-btn" disabled={page===totalPages} onClick={()=>onPage(totalPages)} title="الأخير">
          <i className="fas fa-angles-left"/>
        </button>
      </div>
      <div className="sm-pagination-size">
        <span>السجلات في الصفحة:</span>
        <select value={pageSize} onChange={e=>onSize(Number(e.target.value))}>
          {PAGE_SIZE_OPTIONS.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
};

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast: React.FC<{ msg: string; type: "success"|"error"|"info" }> = ({ msg, type }) => (
  <div className={`sm-toast ${type}`}>
    <i className={`fas fa-${type==="success"?"circle-check":type==="error"?"circle-xmark":"circle-info"}`}/>
    {msg}
  </div>
);

// ─── Modal ────────────────────────────────────────────────────────────────────
const Modal: React.FC<{ title: string; icon: string; onClose: () => void; children: React.ReactNode; maxWidth?: number }> =
({ title, icon, onClose, children, maxWidth = 560 }) => (
  <div className="sm-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="sm-modal" style={{ maxWidth }}>
      <div className="sm-modal-header">
        <div className="sm-modal-title"><i className={`fas ${icon}`}/>{title}</div>
        <button className="sm-modal-close" onClick={onClose}><i className="fas fa-xmark"/></button>
      </div>
      {children}
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const SalaryManager: React.FC = () => {
  const { user } = useAuth();

  // ── State ──────────────────────────────────────────────────────────────────
  const [activeTab,  setActiveTab]  = useState<ActiveTab>("structure");
  const [toast,      setToast]      = useState<{msg:string;type:"success"|"error"|"info"}|null>(null);
  const [selMonth,   setSelMonth]   = useState(currentMonth);
  const [selYear,    setSelYear]    = useState(currentYear);
  const [searchText, setSearchText] = useState("");
  const [searchDate, setSearchDate] = useState("");

  // Modals
  const [modal, setModal] = useState<string|null>(null);  // "structure"|"editSalary"|"overtime"|"deduction"|"editDeduction"|"advance"|"editAdvance"

  // Edit targets
  const [editStructure,  setEditStructure]  = useState<SalaryStructure|null>(null);
  const [editSalary,     setEditSalary]     = useState<MonthlySalary|null>(null);
  const [editDeduction,  setEditDeduction]  = useState<SalaryDeduction|null>(null);
  const [editAdvance,    setEditAdvance]    = useState<SalaryAdvance|null>(null);
  const [deductSalaryId, setDeductSalaryId] = useState<number|null>(null);

  // Forms
  const [structForm, setStructForm] = useState({
    employeeId:0, basicSalary:"", housingAllowance:"", transportAllowance:"",
    mealAllowance:"", otherAllowances:"", effectiveDate: new Date().toISOString().split("T")[0],
  });
  const [salaryForm, setSalaryForm] = useState({
    overtimePay:"", bonusAmount:"", deductionAbsence:"", deductionLate:"",
    deductionAdvance:"", deductionOther:"", notes:"",
  });
  const [otForm, setOtForm] = useState({
    employeeId:0, overtimeDate: new Date().toISOString().split("T")[0],
    hours:"", hourlyRate:"", notes:"",
  });
  const [dedForm, setDedForm] = useState({
    deductionType:"Absence", amount:"", description:"",
  });
  const [advForm, setAdvForm] = useState({
    employeeId:0, amount:"", deductMonths:"1", notes:"",
  });

  const showToast = (msg:string, type:"success"|"error"|"info"="success") => {
    setToast({msg,type}); setTimeout(()=>setToast(null),3500);
  };
  const closeModal = () => { setModal(null); setEditStructure(null); setEditSalary(null); setEditDeduction(null); setEditAdvance(null); setDeductSalaryId(null); };

  // ── Queries ────────────────────────────────────────────────────────────────
  const { data: empData } = useQuery(GET_ALL_EMPLOYEES, { variables:{ branchId: user?.branchID??0 }, skip:!user });
  const employees: Employee[] = empData?.allEmployees || [];

  const { data: structData,  refetch: refetchStruct }    = useQuery(GET_SALARY_STRUCTURE,  { skip:!user });
  const { data: salaryData,  refetch: refetchSalaries }  = useQuery(GET_MONTHLY_SALARIES,  { variables:{ month:selMonth, year:selYear }, skip:!user });
  const { data: otData,      refetch: refetchOT }        = useQuery(GET_OVERTIME_RECORDS,  { variables:{ month:selMonth, year:selYear }, skip:!user });
  const { data: dedData,     refetch: refetchDed }       = useQuery(GET_SALARY_DEDUCTIONS, { variables:{ month:selMonth, year:selYear }, skip:!user });
  const { data: advData,     refetch: refetchAdv }       = useQuery(GET_SALARY_ADVANCES,   { skip:!user });

  const structures:  SalaryStructure[]  = structData?.salaryStructure  || [];
  const salaries:    MonthlySalary[]    = salaryData?.monthlySalaries   || [];
  const overtimes:   OvertimeRecord[]   = otData?.overtimeRecords       || [];
  const deductions:  SalaryDeduction[]  = dedData?.salaryDeductions     || [];
  const advances:    SalaryAdvance[]    = advData?.salaryAdvances        || [];

  // ── Mutations ──────────────────────────────────────────────────────────────
  const [upsertStruct]    = useMutation(UPSERT_SALARY_STRUCTURE);
  const [generateSalary]  = useMutation(GENERATE_MONTHLY_SALARY);
  const [updateSalary]    = useMutation(UPDATE_MONTHLY_SALARY);
  const [approveSalary]   = useMutation(APPROVE_SALARY);
  const [markPaid]        = useMutation(MARK_SALARY_PAID);
  const [addOvertime]     = useMutation(ADD_OVERTIME);
  const [deleteOvertime]  = useMutation(DELETE_OVERTIME);
  const [addDeduction]    = useMutation(ADD_DEDUCTION);
  const [updateDeduction] = useMutation(UPDATE_DEDUCTION);
  const [deleteDeduction] = useMutation(DELETE_DEDUCTION);
  const [addAdvance]      = useMutation(ADD_ADVANCE);
  const [approveAdvance]  = useMutation(APPROVE_ADVANCE);
  const [rejectAdvance]   = useMutation(REJECT_ADVANCE);
  const [updateAdvance]   = useMutation(UPDATE_ADVANCE);
  const [deleteAdvance]   = useMutation(DELETE_ADVANCE);

  // ── KPIs ───────────────────────────────────────────────────────────────────
  const kpis = useMemo(() => ({
    totalNet:    salaries.reduce((s,r) => s+r.netSalary, 0),
    totalDeduct: salaries.reduce((s,r) => s+r.totalDeductions, 0),
    paid:        salaries.filter(r => r.status==="Paid").length,
    pending:     salaries.filter(r => r.status==="Draft").length,
    empCount:    structures.length,
    pendingAdv:  advances.filter(a => a.status==="Pending").length,
  }), [salaries, structures, advances]);

  // ── Search filter ──────────────────────────────────────────────────────────
  const filtered = <T extends { employeeName:string; branchName?:string }>(list: T[]) => {
    if (!searchText.trim()) return list;
    const q = searchText.toLowerCase();
    return list.filter(r => r.employeeName?.toLowerCase().includes(q) || r.branchName?.toLowerCase().includes(q));
  };

  // Date filter — applies only to records with overtimeDate / requestDate / createdAt
  const filteredWithDate = <T extends { employeeName:string; branchName?:string } & Record<string,any>>(
    list: T[], dateField: string
  ) => {
    const base = filtered(list);
    if (!searchDate) return base;
    return base.filter(r => {
      const d = r[dateField];
      return d && d.toString().startsWith(searchDate);
    });
  };

  // ── Paginations (one per tab) ──────────────────────────────────────────────
  const resetKey = searchText + searchDate + selMonth + selYear;
  const pgStruct = usePagination(filtered(structures),       resetKey);
  const pgSalary = usePagination(filtered(salaries),         resetKey);
  const pgOT     = usePagination(filteredWithDate(overtimes, "overtimeDate"), resetKey);
  const pgDed    = usePagination(filteredWithDate(deductions,"createdAt"),    resetKey);
  const pgAdv    = usePagination(filteredWithDate(advances,  "requestDate"),  resetKey);

  // ── Handlers: Structure ────────────────────────────────────────────────────
  const handleSaveStruct = async () => {
    if (!structForm.employeeId || !structForm.basicSalary) { showToast("يجب اختيار الموظف والراتب الأساسي","error"); return; }
    try {
      await upsertStruct({ variables: {
        employeeId: structForm.employeeId, basicSalary: parseFloat(structForm.basicSalary),
        housingAllowance: parseFloat(structForm.housingAllowance||"0"),
        transportAllowance: parseFloat(structForm.transportAllowance||"0"),
        mealAllowance: parseFloat(structForm.mealAllowance||"0"),
        otherAllowances: parseFloat(structForm.otherAllowances||"0"),
        effectiveDate: new Date(structForm.effectiveDate).toISOString(),
      }});
      showToast("✓ تم حفظ هيكل الراتب"); refetchStruct(); closeModal();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  // ── Handlers: Payroll ──────────────────────────────────────────────────────
  const handleGenerate = async (empId: number) => {
    try {
      await generateSalary({ variables:{ employeeId:empId, month:selMonth, year:selYear }});
      showToast("✓ تم توليد الراتب"); refetchSalaries();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  const handleGenerateAll = async () => {
    if (!window.confirm(`توليد رواتب ${MONTHS[selMonth-1]} ${selYear} لجميع الموظفين؟`)) return;
    let count = 0;
    for (const s of structures) {
      try { await generateSalary({ variables:{ employeeId:s.employeeID, month:selMonth, year:selYear }}); count++; } catch{}
    }
    showToast(`✓ تم توليد ${count} راتب`); refetchSalaries();
  };

  const handleSaveEditSalary = async () => {
    if (!editSalary) return;
    try {
      await updateSalary({ variables: {
        salaryId: editSalary.salaryID,
        overtimePay:       salaryForm.overtimePay       ? parseFloat(salaryForm.overtimePay)       : null,
        bonusAmount:       salaryForm.bonusAmount        ? parseFloat(salaryForm.bonusAmount)        : null,
        deductionAbsence:  salaryForm.deductionAbsence  ? parseFloat(salaryForm.deductionAbsence)  : null,
        deductionLate:     salaryForm.deductionLate      ? parseFloat(salaryForm.deductionLate)      : null,
        deductionAdvance:  salaryForm.deductionAdvance  ? parseFloat(salaryForm.deductionAdvance)  : null,
        deductionOther:    salaryForm.deductionOther     ? parseFloat(salaryForm.deductionOther)     : null,
        notes:             salaryForm.notes || null,
      }});
      showToast("✓ تم تعديل الراتب"); refetchSalaries(); closeModal();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  const handleApprove = async (salaryId: number) => {
    try { await approveSalary({variables:{salaryId}}); showToast("✓ تم اعتماد الراتب"); refetchSalaries();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  const handlePaid = async (salaryId: number) => {
    if (!window.confirm("تأكيد صرف الراتب؟")) return;
    try { await markPaid({variables:{salaryId}}); showToast("✓ تم صرف الراتب"); refetchSalaries();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  // ── Handlers: Overtime ────────────────────────────────────────────────────
  const handleSaveOT = async () => {
    if (!otForm.employeeId||!otForm.hours||!otForm.hourlyRate) { showToast("يجب ملء الحقول المطلوبة","error"); return; }
    try {
      await addOvertime({ variables:{
        employeeId: otForm.employeeId,
        overtimeDate: new Date(otForm.overtimeDate).toISOString(),
        hours: parseFloat(otForm.hours), hourlyRate: parseFloat(otForm.hourlyRate),
        notes: otForm.notes||null,
      }});
      showToast("✓ تم تسجيل الأوفرتايم"); refetchOT(); refetchSalaries();
      setOtForm({employeeId:0, overtimeDate:new Date().toISOString().split("T")[0], hours:"", hourlyRate:"", notes:""});
      closeModal();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  const handleDeleteOT = async (overtimeId: number) => {
    if (!window.confirm("حذف سجل الأوفرتايم؟")) return;
    try { await deleteOvertime({variables:{overtimeId}}); showToast("✓ تم الحذف"); refetchOT(); refetchSalaries();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  // ── Handlers: Deductions ──────────────────────────────────────────────────
  const handleSaveDed = async () => {
    if (!dedForm.amount) { showToast("يجب إدخال المبلغ","error"); return; }
    try {
      if (editDeduction) {
        await updateDeduction({ variables:{
          deductionId: editDeduction.deductionID,
          deductionType: dedForm.deductionType,
          amount: parseFloat(dedForm.amount),
          description: dedForm.description||null,
        }});
        showToast("✓ تم تعديل الخصم");
      } else {
        if (!deductSalaryId) { showToast("يجب اختيار المرتب","error"); return; }
        await addDeduction({ variables:{
          salaryId: deductSalaryId,
          deductionType: dedForm.deductionType,
          amount: parseFloat(dedForm.amount),
          description: dedForm.description||null,
        }});
        showToast("✓ تم إضافة الخصم");
      }
      refetchDed(); refetchSalaries(); closeModal();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  const handleDeleteDed = async (deductionId: number) => {
    if (!window.confirm("حذف هذا الخصم؟")) return;
    try { await deleteDeduction({variables:{deductionId}}); showToast("✓ تم حذف الخصم"); refetchDed(); refetchSalaries();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  // ── Handlers: Advances ────────────────────────────────────────────────────
  const handleSaveAdv = async () => {
    if (!advForm.amount) { showToast("يجب إدخال المبلغ","error"); return; }
    try {
      if (editAdvance) {
        await updateAdvance({ variables:{
          advanceId: editAdvance.advanceID,
          amount: parseFloat(advForm.amount),
          deductMonths: parseInt(advForm.deductMonths),
          notes: advForm.notes||null,
        }});
        showToast("✓ تم تعديل السلفة");
      } else {
        if (!advForm.employeeId) { showToast("يجب اختيار الموظف","error"); return; }
        await addAdvance({ variables:{
          employeeId: advForm.employeeId,
          amount: parseFloat(advForm.amount),
          deductMonths: parseInt(advForm.deductMonths),
          notes: advForm.notes||null,
        }});
        showToast("✓ تم تسجيل السلفة");
      }
      refetchAdv(); closeModal();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  const handleApproveAdv = async (advanceId: number) => {
    try { await approveAdvance({variables:{advanceId}}); showToast("✓ تم اعتماد السلفة"); refetchAdv();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  const handleRejectAdv = async (advanceId: number) => {
    if (!window.confirm("رفض السلفة؟")) return;
    try { await rejectAdvance({variables:{advanceId}}); showToast("✓ تم رفض السلفة"); refetchAdv();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  const handleDeleteAdv = async (advanceId: number) => {
    if (!window.confirm("حذف السلفة؟")) return;
    try { await deleteAdvance({variables:{advanceId}}); showToast("✓ تم حذف السلفة"); refetchAdv();
    } catch(e:any) { showToast("خطأ: "+e.message,"error"); }
  };

  // ── Open Modals helpers ────────────────────────────────────────────────────
  const openEditStruct = (s: SalaryStructure) => {
    setEditStructure(s);
    setStructForm({ employeeId:s.employeeID, basicSalary:String(s.basicSalary),
      housingAllowance:String(s.housingAllowance), transportAllowance:String(s.transportAllowance),
      mealAllowance:String(s.mealAllowance), otherAllowances:String(s.otherAllowances),
      effectiveDate:s.effectiveDate.split("T")[0] });
    setModal("structure");
  };

  const openEditSalary = (s: MonthlySalary) => {
    setEditSalary(s);
    setSalaryForm({ overtimePay:String(s.overtimePay), bonusAmount:String(s.bonusAmount),
      deductionAbsence:String(s.deductionAbsence), deductionLate:String(s.deductionLate),
      deductionAdvance:String(s.deductionAdvance), deductionOther:String(s.deductionOther),
      notes:s.notes||"" });
    setModal("editSalary");
  };

  const openAddDeduction = (salaryId: number) => {
    setDeductSalaryId(salaryId);
    setEditDeduction(null);
    setDedForm({ deductionType:"Absence", amount:"", description:"" });
    setModal("deduction");
  };

  const openEditDeduction = (d: SalaryDeduction) => {
    setEditDeduction(d);
    setDedForm({ deductionType:d.deductionType, amount:String(d.amount), description:d.description||"" });
    setModal("deduction");
  };

  const openEditAdvance = (a: SalaryAdvance) => {
    setEditAdvance(a);
    setAdvForm({ employeeId:a.employeeID, amount:String(a.amount), deductMonths:String(a.deductMonths), notes:a.notes||"" });
    setModal("advance");
  };

  // ── JSX ────────────────────────────────────────────────────────────────────
  return (
    <div className="sm-root">
      <div className="sm-content">

        {/* Header */}
        <div className="sm-header">
          <div className="sm-header-left">
            <div className="sm-header-icon"><i className="fas fa-money-bill-wave"/></div>
            <div className="sm-header-title">
              <h1>إدارة الرواتب</h1>
              <p>هيكل الرواتب — كشف الرواتب — الأوفرتايم — الخصومات — السلف</p>
            </div>
          </div>
          <div className="sm-period">
            <i className="fas fa-calendar-alt" style={{color:"var(--primary)",fontSize:".85rem"}}/>
            <select value={selMonth} onChange={e=>setSelMonth(Number(e.target.value))}>
              {MONTHS.map((m,i)=><option key={i} value={i+1}>{m}</option>)}
            </select>
            <select value={selYear} onChange={e=>setSelYear(Number(e.target.value))}>
              {years.map(y=><option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        {/* KPIs */}
        <div className="sm-kpis">
          {[
            { color:"var(--primary)",  icon:"fa-users",                val:kpis.empCount,              lbl:"إجمالي الموظفين"     },
            { color:"var(--emerald)",  icon:"fa-money-bill-trend-up",  val:fmtCurrency(kpis.totalNet), lbl:"صافي الرواتب"        },
            { color:"var(--rose)",     icon:"fa-arrow-trend-down",     val:fmtCurrency(kpis.totalDeduct), lbl:"إجمالي الخصومات" },
            { color:"var(--amber)",    icon:"fa-hourglass-half",       val:kpis.pending,               lbl:"بانتظار الاعتماد"    },
            { color:"var(--violet)",   icon:"fa-hand-holding-dollar",  val:kpis.pendingAdv,            lbl:"سلف معلقة"           },
          ].map((k,i)=>(
            <div key={i} className="sm-kpi" style={{"--kpi-color":k.color} as any}>
              <div className="sm-kpi-icon"><i className={`fas ${k.icon}`}/></div>
              <div className="sm-kpi-val">{k.val}</div>
              <div className="sm-kpi-lbl">{k.lbl}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="sm-tabs">
          {[
            {key:"structure",  label:"هيكل الرواتب",  icon:"fa-table-list"         },
            {key:"payroll",    label:"كشف الرواتب",   icon:"fa-file-invoice-dollar" },
            {key:"overtime",   label:"الأوفرتايم",    icon:"fa-clock"              },
            {key:"deductions", label:"الخصومات",      icon:"fa-circle-minus"       },
            {key:"advances",   label:"السلف",          icon:"fa-hand-holding-dollar"},
          ].map(t=>(
            <button key={t.key} className={`sm-tab ${activeTab===t.key?"active":""}`}
              onClick={()=>{setActiveTab(t.key as ActiveTab);setSearchText("");setSearchDate("");}}>
              <i className={`fas ${t.icon}`}/>{t.label}
            </button>
          ))}
        </div>

        {/* Search bar — shared */}
        <div style={{display:"flex",gap:".75rem",alignItems:"center",marginBottom:"1rem",flexWrap:"wrap"}}>
          <div style={{position:"relative",flex:"1",minWidth:200,maxWidth:320}}>
            <i className="fas fa-magnifying-glass" style={{position:"absolute",right:".85rem",top:"50%",transform:"translateY(-50%)",color:"var(--slate-400)",fontSize:".8rem",pointerEvents:"none"}}/>
            <input className="sm-input" style={{paddingRight:"2.2rem"}} placeholder="بحث بالاسم أو الفرع..."
              value={searchText} onChange={e=>setSearchText(e.target.value)}/>
          </div>
          {(activeTab==="overtime"||activeTab==="deductions"||activeTab==="advances") && (
            <div style={{position:"relative"}}>
              <i className="fas fa-calendar" style={{position:"absolute",right:".85rem",top:"50%",transform:"translateY(-50%)",color:"var(--slate-400)",fontSize:".8rem",pointerEvents:"none"}}/>
              <input type="date" className="sm-input" style={{paddingRight:"2.2rem",minWidth:160}}
                value={searchDate} onChange={e=>setSearchDate(e.target.value)}/>
            </div>
          )}
          {(searchText||searchDate) && (
            <button className="sm-btn sm-btn-ghost sm-btn-sm" onClick={()=>{setSearchText("");setSearchDate("");}}>
              <i className="fas fa-xmark"/>مسح البحث
            </button>
          )}
        </div>

        {/* ══ STRUCTURE TAB ══ */}
        {activeTab==="structure" && (
          <div className="sm-card">
            <div className="sm-card-header">
              <div className="sm-card-title"><i className="fas fa-table-list"/>هيكل رواتب الموظفين</div>
              <button className="sm-btn sm-btn-primary" onClick={()=>{setEditStructure(null);setStructForm({employeeId:0,basicSalary:"",housingAllowance:"",transportAllowance:"",mealAllowance:"",otherAllowances:"",effectiveDate:new Date().toISOString().split("T")[0]});setModal("structure");}}>
                <i className="fas fa-plus"/>إضافة
              </button>
            </div>
            {filtered(structures).length===0 ? (
              <div className="sm-empty"><i className="fas fa-table-list"/><p>لا توجد بيانات</p></div>
            ) : (
              <div className="sm-table-wrap">
                <table className="sm-table">
                  <thead><tr>
                    <th>الموظف</th><th>الأساسي</th><th>سكن</th><th>مواصلات</th><th>وجبات</th><th>أخرى</th><th>الإجمالي</th><th>تاريخ التطبيق</th><th></th>
                  </tr></thead>
                  <tbody>
                    {pgStruct.paged.map(s=>(
                      <tr key={s.salaryStructureID}>
                        <td><div className="sm-emp-cell"><div className="sm-avatar">{getInitials(s.employeeName)}</div><div><div className="sm-emp-name">{s.employeeName}</div>{s.branchName&&<div className="sm-emp-branch">{s.branchName}</div>}</div></div></td>
                        <td><span className="sm-amount positive">{fmtCurrency(s.basicSalary)}</span></td>
                        <td>{fmtCurrency(s.housingAllowance)}</td>
                        <td>{fmtCurrency(s.transportAllowance)}</td>
                        <td>{fmtCurrency(s.mealAllowance)}</td>
                        <td>{fmtCurrency(s.otherAllowances)}</td>
                        <td><span className="sm-amount neutral">{fmtCurrency(s.totalSalary)}</span></td>
                        <td>{fmtDate(s.effectiveDate)}</td>
                        <td><button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" onClick={()=>openEditStruct(s)}><i className="fas fa-pen"/></button></td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot><tr>
                    <td colSpan={6}>الإجمالي ({filtered(structures).length} موظف)</td>
                    <td colSpan={3}><span className="sm-amount neutral">{fmtCurrency(filtered(structures).reduce((s,r)=>s+r.totalSalary,0))}</span></td>
                  </tr></tfoot>
                </table>
                <PaginationBar page={pgStruct.page} totalPages={pgStruct.totalPages} total={pgStruct.total}
                  pageSize={pgStruct.pageSize} onPage={pgStruct.setPage} onSize={pgStruct.setPageSize}/>
              </div>
            )}
          </div>
        )}

        {/* ══ PAYROLL TAB ══ */}
        {activeTab==="payroll" && (
          <div className="sm-card">
            <div className="sm-card-header">
              <div className="sm-card-title"><i className="fas fa-file-invoice-dollar"/>كشف رواتب {MONTHS[selMonth-1]} {selYear}</div>
              <button className="sm-btn sm-btn-primary" onClick={handleGenerateAll}>
                <i className="fas fa-wand-magic-sparkles"/>توليد الكل
              </button>
            </div>
            {filtered(salaries).length===0 ? (
              <div className="sm-empty"><i className="fas fa-file-invoice-dollar"/><p>لا توجد رواتب — اضغط "توليد الكل"</p></div>
            ) : (
              <div className="sm-table-wrap">
                <table className="sm-table">
                  <thead><tr>
                    <th>الموظف</th><th>الأساسي</th><th>البدلات</th><th>أوفرتايم</th><th>مكافآت</th><th>الخصومات</th><th>الإجمالي</th><th>الصافي</th><th>الحالة</th><th>إجراءات</th>
                  </tr></thead>
                  <tbody>
                    {pgSalary.paged.map(s=>{
                      const cfg = STATUS_CONFIG[s.status];
                      return (
                        <tr key={s.salaryID}>
                          <td><div className="sm-emp-cell"><div className="sm-avatar">{getInitials(s.employeeName)}</div><div><div className="sm-emp-name">{s.employeeName}</div>{s.branchName&&<div className="sm-emp-branch">{s.branchName}</div>}</div></div></td>
                          <td>{fmtCurrency(s.basicSalary)}</td>
                          <td><span className="sm-amount positive">+{fmtCurrency(s.totalAllowances)}</span></td>
                          <td><span className="sm-amount positive">+{fmtCurrency(s.overtimePay)}</span></td>
                          <td><span className="sm-amount positive">+{fmtCurrency(s.bonusAmount)}</span></td>
                          <td><span className="sm-amount negative">-{fmtCurrency(s.totalDeductions)}</span></td>
                          <td>{fmtCurrency(s.grossSalary)}</td>
                          <td><span className="sm-amount neutral" style={{fontSize:".92rem"}}>{fmtCurrency(s.netSalary)}</span></td>
                          <td><span className={`sm-status ${cfg.cls}`}><i className={`fas ${cfg.icon}`}/>{cfg.label}</span></td>
                          <td>
                            <div className="sm-actions">
                              {s.status==="Draft" && <>
                                <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" title="تعديل" onClick={()=>openEditSalary(s)}><i className="fas fa-pen"/></button>
                                <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" title="إضافة خصم" onClick={()=>openAddDeduction(s.salaryID)}><i className="fas fa-circle-minus"/></button>
                                <button className="sm-btn sm-btn-emerald sm-btn-sm" onClick={()=>handleApprove(s.salaryID)}><i className="fas fa-check"/>اعتماد</button>
                              </>}
                              {s.status==="Draft" && <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" title="إعادة توليد" onClick={()=>handleGenerate(s.employeeID)}><i className="fas fa-rotate"/></button>}
                              {s.status==="Approved" && <button className="sm-btn sm-btn-primary sm-btn-sm" onClick={()=>handlePaid(s.salaryID)}><i className="fas fa-money-bill-wave"/>صرف</button>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot><tr>
                    <td colSpan={5}>الإجمالي ({filtered(salaries).length} موظف)</td>
                    <td><span className="sm-amount negative">-{fmtCurrency(filtered(salaries).reduce((s,r)=>s+r.totalDeductions,0))}</span></td>
                    <td>{fmtCurrency(filtered(salaries).reduce((s,r)=>s+r.grossSalary,0))}</td>
                    <td><span className="sm-amount neutral">{fmtCurrency(filtered(salaries).reduce((s,r)=>s+r.netSalary,0))}</span></td>
                    <td colSpan={2}/>
                  </tr></tfoot>
                </table>
                <PaginationBar page={pgSalary.page} totalPages={pgSalary.totalPages} total={pgSalary.total}
                  pageSize={pgSalary.pageSize} onPage={pgSalary.setPage} onSize={pgSalary.setPageSize}/>
              </div>
            )}
          </div>
        )}

        {/* ══ OVERTIME TAB ══ */}
        {activeTab==="overtime" && (
          <div className="sm-card">
            <div className="sm-card-header">
              <div className="sm-card-title"><i className="fas fa-clock"/>سجل الأوفرتايم — {MONTHS[selMonth-1]} {selYear}</div>
              <button className="sm-btn sm-btn-amber" onClick={()=>setModal("overtime")}><i className="fas fa-plus"/>إضافة</button>
            </div>
            {filtered(overtimes).length===0 ? (
              <div className="sm-empty"><i className="fas fa-clock"/><p>لا توجد سجلات أوفرتايم</p></div>
            ) : (
              <div className="sm-table-wrap">
                <table className="sm-table">
                  <thead><tr><th>الموظف</th><th>التاريخ</th><th>الساعات</th><th>سعر الساعة</th><th>الإجمالي</th><th>ملاحظات</th><th></th></tr></thead>
                  <tbody>
                    {pgOT.paged.map(o=>(
                      <tr key={o.overtimeID}>
                        <td><div className="sm-emp-cell"><div className="sm-avatar" style={{background:"linear-gradient(135deg,var(--amber),#f59e0b)"}}>{getInitials(o.employeeName)}</div><div><div className="sm-emp-name">{o.employeeName}</div>{o.branchName&&<div className="sm-emp-branch">{o.branchName}</div>}</div></div></td>
                        <td>{fmtDate(o.overtimeDate)}</td>
                        <td><span style={{fontWeight:700,color:"var(--amber)"}}>{o.hours} س</span></td>
                        <td>{fmtCurrency(o.hourlyRate)}</td>
                        <td><span className="sm-amount positive">{fmtCurrency(o.totalAmount)}</span></td>
                        <td style={{color:"var(--slate-500)",fontSize:".8rem"}}>{o.notes||"—"}</td>
                        <td>
                          <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" title="حذف"
                            style={{background:"#fef2f2",color:"var(--rose)"}}
                            onClick={()=>handleDeleteOT(o.overtimeID)}>
                            <i className="fas fa-trash"/>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot><tr>
                    <td colSpan={4}>الإجمالي</td>
                    <td><span className="sm-amount positive">{fmtCurrency(filtered(overtimes).reduce((s,r)=>s+r.totalAmount,0))}</span></td>
                    <td colSpan={2}/>
                  </tr></tfoot>
                </table>
                <PaginationBar page={pgOT.page} totalPages={pgOT.totalPages} total={pgOT.total}
                  pageSize={pgOT.pageSize} onPage={pgOT.setPage} onSize={pgOT.setPageSize}/>
              </div>
            )}
          </div>
        )}

        {/* ══ DEDUCTIONS TAB ══ */}
        {activeTab==="deductions" && (
          <div className="sm-card">
            <div className="sm-card-header">
              <div className="sm-card-title"><i className="fas fa-circle-minus"/>سجل الخصومات — {MONTHS[selMonth-1]} {selYear}</div>
            </div>
            {filtered(deductions).length===0 ? (
              <div className="sm-empty"><i className="fas fa-circle-minus"/><p>لا توجد خصومات لهذا الشهر — أضفها من كشف الرواتب</p></div>
            ) : (
              <div className="sm-table-wrap">
                <table className="sm-table">
                  <thead><tr><th>الموظف</th><th>نوع الخصم</th><th>المبلغ</th><th>السبب</th><th>التاريخ</th><th></th></tr></thead>
                  <tbody>
                    {pgDed.paged.map(d=>{
                      const dt = DEDUCTION_TYPES.find(t=>t.value===d.deductionType);
                      return (
                        <tr key={d.deductionID}>
                          <td><div className="sm-emp-cell"><div className="sm-avatar" style={{background:`linear-gradient(135deg,${dt?.color||"#64748b"},${dt?.color||"#94a3b8"})`}}>{getInitials(d.employeeName)}</div><div><div className="sm-emp-name">{d.employeeName}</div>{d.branchName&&<div className="sm-emp-branch">{d.branchName}</div>}</div></div></td>
                          <td><span className="sm-status" style={{background:`${dt?.color||"#64748b"}18`,color:dt?.color||"#64748b"}}>{dt?.label||d.deductionType}</span></td>
                          <td><span className="sm-amount negative">{fmtCurrency(d.amount)}</span></td>
                          <td style={{color:"var(--slate-500)",fontSize:".8rem"}}>{d.description||"—"}</td>
                          <td>{fmtDate(d.createdAt)}</td>
                          <td>
                            <div className="sm-actions">
                              <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" onClick={()=>openEditDeduction(d)}><i className="fas fa-pen"/></button>
                              <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" style={{background:"#fef2f2",color:"var(--rose)"}} onClick={()=>handleDeleteDed(d.deductionID)}><i className="fas fa-trash"/></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot><tr>
                    <td colSpan={2}>الإجمالي</td>
                    <td><span className="sm-amount negative">{fmtCurrency(filtered(deductions).reduce((s,r)=>s+r.amount,0))}</span></td>
                    <td colSpan={3}/>
                  </tr></tfoot>
                </table>
                <PaginationBar page={pgDed.page} totalPages={pgDed.totalPages} total={pgDed.total}
                  pageSize={pgDed.pageSize} onPage={pgDed.setPage} onSize={pgDed.setPageSize}/>
              </div>
            )}
          </div>
        )}

        {/* ══ ADVANCES TAB ══ */}
        {activeTab==="advances" && (
          <div className="sm-card">
            <div className="sm-card-header">
              <div className="sm-card-title"><i className="fas fa-hand-holding-dollar"/>سجل السلف</div>
              <button className="sm-btn sm-btn-rose" onClick={()=>{setEditAdvance(null);setAdvForm({employeeId:0,amount:"",deductMonths:"1",notes:""});setModal("advance");}}>
                <i className="fas fa-plus"/>إضافة سلفة
              </button>
            </div>
            {filtered(advances).length===0 ? (
              <div className="sm-empty"><i className="fas fa-hand-holding-dollar"/><p>لا توجد سلف مسجلة</p></div>
            ) : (
              <div className="sm-table-wrap">
                <table className="sm-table">
                  <thead><tr><th>الموظف</th><th>المبلغ</th><th>الخصم الشهري</th><th>المتبقي</th><th>التاريخ</th><th>الحالة</th><th>إجراءات</th></tr></thead>
                  <tbody>
                    {pgAdv.paged.map(a=>{
                      const cfg = ADVANCE_STATUS_CONFIG[a.status];
                      const pct = a.remainingAmount!=null && a.amount>0 ? Math.round(((a.amount-(a.remainingAmount??a.amount))/a.amount)*100) : 0;
                      return (
                        <tr key={a.advanceID}>
                          <td><div className="sm-emp-cell"><div className="sm-avatar" style={{background:"linear-gradient(135deg,var(--rose),#f43f5e)"}}>{getInitials(a.employeeName)}</div><div><div className="sm-emp-name">{a.employeeName}</div>{a.branchName&&<div className="sm-emp-branch">{a.branchName}</div>}</div></div></td>
                          <td><span className="sm-amount negative">{fmtCurrency(a.amount)}</span></td>
                          <td>{fmtCurrency(a.monthlyDeduction)} × {a.deductMonths} ش</td>
                          <td>
                            <div>{fmtCurrency(a.remainingAmount??a.amount)}</div>
                            <div className="sm-progress-wrap" style={{marginTop:".3rem",width:100}}>
                              <div className="sm-progress-bar" style={{width:`${pct}%`}}/>
                            </div>
                          </td>
                          <td>{fmtDate(a.requestDate)}</td>
                          <td><span className={`sm-status ${cfg.cls}`}>{cfg.label}</span></td>
                          <td>
                            <div className="sm-actions">
                              {a.status==="Pending" && <>
                                <button className="sm-btn sm-btn-emerald sm-btn-sm" onClick={()=>handleApproveAdv(a.advanceID)}><i className="fas fa-check"/>اعتماد</button>
                                <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" onClick={()=>openEditAdvance(a)}><i className="fas fa-pen"/></button>
                                <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" style={{background:"#fef2f2",color:"var(--rose)"}} onClick={()=>handleRejectAdv(a.advanceID)}><i className="fas fa-ban"/></button>
                              </>}
                              {(a.status==="Pending"||a.status==="Rejected") &&
                                <button className="sm-btn sm-btn-ghost sm-btn-icon sm-btn-sm" style={{background:"#fef2f2",color:"var(--rose)"}} onClick={()=>handleDeleteAdv(a.advanceID)}><i className="fas fa-trash"/></button>
                              }
                              {a.status==="Approved" && <span style={{fontSize:".75rem",color:"var(--emerald)",fontWeight:700}}><i className="fas fa-rotate me-1"/>جاري الخصم</span>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot><tr>
                    <td>الإجمالي</td>
                    <td><span className="sm-amount negative">{fmtCurrency(filtered(advances).reduce((s,r)=>s+r.amount,0))}</span></td>
                    <td colSpan={5}/>
                  </tr></tfoot>
                </table>
                <PaginationBar page={pgAdv.page} totalPages={pgAdv.totalPages} total={pgAdv.total}
                  pageSize={pgAdv.pageSize} onPage={pgAdv.setPage} onSize={pgAdv.setPageSize}/>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ══════════════ MODALS ══════════════ */}

      {/* Structure Modal */}
      {modal==="structure" && (
        <Modal title={editStructure?"تعديل هيكل الراتب":"إضافة هيكل راتب"} icon="fa-table-list" onClose={closeModal}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
            <div className="sm-field" style={{gridColumn:"1/-1"}}>
              <label className="sm-label"><i className="fas fa-user"/>الموظف <span className="req">*</span></label>
              <select className="sm-select" value={structForm.employeeId||""} disabled={!!editStructure}
                onChange={e=>setStructForm(f=>({...f,employeeId:Number(e.target.value)}))}>
                <option value="">— اختر —</option>
                {employees.map((e:Employee)=><option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>)}
              </select>
            </div>
            {[["basicSalary","الراتب الأساسي"],["housingAllowance","بدل سكن"],["transportAllowance","بدل مواصلات"],["mealAllowance","بدل وجبات"],["otherAllowances","بدلات أخرى"]].map(([k,l])=>(
              <div key={k} className="sm-field">
                <label className="sm-label"><i className="fas fa-pound-sign"/>{l}</label>
                <input type="number" className="sm-input" placeholder="0" min="0"
                  value={(structForm as any)[k]} onChange={e=>setStructForm(f=>({...f,[k]:e.target.value}))}/>
              </div>
            ))}
            <div className="sm-field">
              <label className="sm-label"><i className="fas fa-calendar"/>تاريخ التطبيق</label>
              <input type="date" className="sm-input" value={structForm.effectiveDate}
                onChange={e=>setStructForm(f=>({...f,effectiveDate:e.target.value}))}/>
            </div>
            {structForm.basicSalary && (
              <div style={{gridColumn:"1/-1"}}>
                <div className="sm-breakdown-row total">
                  <span className="sm-breakdown-lbl">الإجمالي</span>
                  <span className="sm-breakdown-val">{fmtCurrency([structForm.basicSalary,structForm.housingAllowance,structForm.transportAllowance,structForm.mealAllowance,structForm.otherAllowances].reduce((s,v)=>s+parseFloat(v||"0"),0))}</span>
                </div>
              </div>
            )}
          </div>
          <hr className="sm-divider"/>
          <div className="d-flex gap-2 justify-content-end">
            <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
            <button className="sm-btn sm-btn-primary" onClick={handleSaveStruct}><i className="fas fa-floppy-disk"/>حفظ</button>
          </div>
        </Modal>
      )}

      {/* Edit Salary Modal */}
      {modal==="editSalary" && editSalary && (
        <Modal title={`تعديل راتب: ${editSalary.employeeName}`} icon="fa-pen" onClose={closeModal} maxWidth={640}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
            {[
              ["overtimePay","الأوفرتايم","positive"],["bonusAmount","المكافأة","positive"],
              ["deductionAbsence","خصم غياب","negative"],["deductionLate","خصم تأخير","negative"],
              ["deductionAdvance","خصم سلفة","negative"],["deductionOther","خصومات أخرى","negative"],
            ].map(([k,l,t])=>(
              <div key={k} className="sm-field">
                <label className="sm-label" style={{color:t==="positive"?"var(--emerald)":"var(--rose)"}}><i className={`fas fa-${t==="positive"?"plus":"minus"}`}/>{l}</label>
                <input type="number" className="sm-input" placeholder="0" min="0"
                  value={(salaryForm as any)[k]} onChange={e=>setSalaryForm(f=>({...f,[k]:e.target.value}))}/>
              </div>
            ))}
            <div className="sm-field" style={{gridColumn:"1/-1"}}>
              <label className="sm-label"><i className="fas fa-comment"/>ملاحظات</label>
              <input type="text" className="sm-input" placeholder="اختياري..." value={salaryForm.notes} onChange={e=>setSalaryForm(f=>({...f,notes:e.target.value}))}/>
            </div>
          </div>
          <hr className="sm-divider"/>
          <div className="d-flex gap-2 justify-content-end">
            <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
            <button className="sm-btn sm-btn-primary" onClick={handleSaveEditSalary}><i className="fas fa-floppy-disk"/>حفظ</button>
          </div>
        </Modal>
      )}

      {/* Overtime Modal */}
      {modal==="overtime" && (
        <Modal title="إضافة أوفرتايم" icon="fa-clock" onClose={closeModal}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
            <div className="sm-field" style={{gridColumn:"1/-1"}}>
              <label className="sm-label"><i className="fas fa-user"/>الموظف <span className="req">*</span></label>
              <select className="sm-select" value={otForm.employeeId||""} onChange={e=>setOtForm(f=>({...f,employeeId:Number(e.target.value)}))}>
                <option value="">— اختر —</option>
                {employees.map((e:Employee)=><option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>)}
              </select>
            </div>
            <div className="sm-field"><label className="sm-label"><i className="fas fa-calendar"/>التاريخ</label><input type="date" className="sm-input" value={otForm.overtimeDate} onChange={e=>setOtForm(f=>({...f,overtimeDate:e.target.value}))}/></div>
            <div className="sm-field"><label className="sm-label"><i className="fas fa-hourglass-half"/>الساعات <span className="req">*</span></label><input type="number" className="sm-input" placeholder="0" min="0" step="0.5" value={otForm.hours} onChange={e=>setOtForm(f=>({...f,hours:e.target.value}))}/></div>
            <div className="sm-field"><label className="sm-label"><i className="fas fa-pound-sign"/>سعر الساعة <span className="req">*</span></label><input type="number" className="sm-input" placeholder="0" min="0" value={otForm.hourlyRate} onChange={e=>setOtForm(f=>({...f,hourlyRate:e.target.value}))}/></div>
            {otForm.hours&&otForm.hourlyRate&&(
              <div style={{gridColumn:"1/-1"}}>
                <div className="sm-breakdown-row total">
                  <span className="sm-breakdown-lbl">الإجمالي</span>
                  <span className="sm-breakdown-val">{fmtCurrency(parseFloat(otForm.hours)*parseFloat(otForm.hourlyRate))}</span>
                </div>
              </div>
            )}
            <div className="sm-field" style={{gridColumn:"1/-1"}}><label className="sm-label"><i className="fas fa-comment"/>ملاحظات</label><input type="text" className="sm-input" placeholder="اختياري..." value={otForm.notes} onChange={e=>setOtForm(f=>({...f,notes:e.target.value}))}/></div>
          </div>
          <hr className="sm-divider"/>
          <div className="d-flex gap-2 justify-content-end">
            <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
            <button className="sm-btn sm-btn-amber" onClick={handleSaveOT}><i className="fas fa-floppy-disk"/>حفظ</button>
          </div>
        </Modal>
      )}

      {/* Deduction Modal */}
      {modal==="deduction" && (
        <Modal title={editDeduction?"تعديل خصم":"إضافة خصم"} icon="fa-circle-minus" onClose={closeModal}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
            <div className="sm-field" style={{gridColumn:"1/-1"}}>
              <label className="sm-label"><i className="fas fa-tags"/>نوع الخصم</label>
              <div style={{display:"flex",gap:".5rem",flexWrap:"wrap"}}>
                {DEDUCTION_TYPES.map(t=>(
                  <button key={t.value} className="sm-btn sm-btn-sm" style={{border:`2px solid ${dedForm.deductionType===t.value?t.color:"var(--border)"}`,background:dedForm.deductionType===t.value?`${t.color}18`:"white",color:dedForm.deductionType===t.value?t.color:"var(--slate-600)",fontFamily:"var(--font-main)"}}
                    onClick={()=>setDedForm(f=>({...f,deductionType:t.value}))}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm-field"><label className="sm-label"><i className="fas fa-pound-sign"/>المبلغ <span className="req">*</span></label><input type="number" className="sm-input" placeholder="0" min="0" value={dedForm.amount} onChange={e=>setDedForm(f=>({...f,amount:e.target.value}))}/></div>
            <div className="sm-field"><label className="sm-label"><i className="fas fa-comment"/>السبب</label><input type="text" className="sm-input" placeholder="اختياري..." value={dedForm.description} onChange={e=>setDedForm(f=>({...f,description:e.target.value}))}/></div>
          </div>
          <hr className="sm-divider"/>
          <div className="d-flex gap-2 justify-content-end">
            <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
            <button className="sm-btn sm-btn-rose" onClick={handleSaveDed}><i className="fas fa-floppy-disk"/>حفظ</button>
          </div>
        </Modal>
      )}

      {/* Advance Modal */}
      {modal==="advance" && (
        <Modal title={editAdvance?"تعديل سلفة":"إضافة سلفة"} icon="fa-hand-holding-dollar" onClose={closeModal}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
            {!editAdvance && (
              <div className="sm-field" style={{gridColumn:"1/-1"}}>
                <label className="sm-label"><i className="fas fa-user"/>الموظف <span className="req">*</span></label>
                <select className="sm-select" value={advForm.employeeId||""} onChange={e=>setAdvForm(f=>({...f,employeeId:Number(e.target.value)}))}>
                  <option value="">— اختر —</option>
                  {employees.map((e:Employee)=><option key={e.employeeID} value={e.employeeID}>{e.fullName}</option>)}
                </select>
              </div>
            )}
            <div className="sm-field"><label className="sm-label"><i className="fas fa-pound-sign"/>المبلغ <span className="req">*</span></label><input type="number" className="sm-input" placeholder="0" min="0" value={advForm.amount} onChange={e=>setAdvForm(f=>({...f,amount:e.target.value}))}/></div>
            <div className="sm-field">
              <label className="sm-label"><i className="fas fa-calendar-days"/>أشهر الخصم</label>
              <select className="sm-select" value={advForm.deductMonths} onChange={e=>setAdvForm(f=>({...f,deductMonths:e.target.value}))}>
                {[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} {n===1?"شهر":"أشهر"}</option>)}
              </select>
            </div>
            {advForm.amount && (
              <div style={{gridColumn:"1/-1"}}>
                <div className="sm-breakdown-row total">
                  <span className="sm-breakdown-lbl">الخصم الشهري</span>
                  <span className="sm-breakdown-val">{fmtCurrency(parseFloat(advForm.amount)/parseInt(advForm.deductMonths))}</span>
                </div>
              </div>
            )}
            <div className="sm-field" style={{gridColumn:"1/-1"}}><label className="sm-label"><i className="fas fa-comment"/>ملاحظات</label><input type="text" className="sm-input" placeholder="اختياري..." value={advForm.notes} onChange={e=>setAdvForm(f=>({...f,notes:e.target.value}))}/></div>
          </div>
          <hr className="sm-divider"/>
          <div className="d-flex gap-2 justify-content-end">
            <button className="sm-btn sm-btn-ghost" onClick={closeModal}>إلغاء</button>
            <button className="sm-btn sm-btn-rose" onClick={handleSaveAdv}><i className="fas fa-floppy-disk"/>حفظ</button>
          </div>
        </Modal>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type}/>}
    </div>
  );
};

export default SalaryManager;