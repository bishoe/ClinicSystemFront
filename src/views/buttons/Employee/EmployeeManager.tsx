 
import React, { useState } from "react";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
import { Employee } from "./Employee";
import { useAuth } from "../../base/Login/AuthContext";
import { GET_BRANCHES } from "../../base/BranchSelector/BranchesQuery";
import {
  ADD_EMPLOYEE, DELETE_EMPLOYEE, GET_ALL_EMPLOYEES,
  GET_EMPLOYEE_BY_ID, UPDATE_EMPLOYEE,
} from "./employeeQueries";

import { decrypt } from "../../base/Login/utils/encrypt";
interface Branch { branchID: number; branchName: string; }

const EmployeeManager: React.FC = () => {
  const { user } = useAuth();
   const [formState, setFormState] = useState<Partial<Employee>>({});
  const [activeTab, setActiveTab] = useState<"form" | "list">("form");
  const [toast, setToast] = useState<{msg: string; type: "success"|"error"|"info"} | null>(null);
const getPermissions = (): string[] => {
  try {
    const stored = localStorage.getItem('permissions-storage');
    if (stored) return decrypt(stored) || [];
  } catch { }
  return user?.permissions || [];
};
const permissions = getPermissions();

  const showToast = (msg: string, type: "success"|"error"|"info" = "success") => {
    setToast({msg, type});
    setTimeout(() => setToast(null), 3500);
  };

  // fix date: store string to avoid timezone shift
  const getDateValue = (): string => {
    if (!formState.hireDate) return "";
    if (typeof formState.hireDate === "string") return (formState.hireDate as string).split("T")[0];
    return (formState.hireDate as Date).toISOString().split("T")[0];
  };

  const { data: branchesData } = useQuery(GET_BRANCHES);
  const branches: Branch[] = branchesData?.branches || [];

  const { loading, error, data, refetch } = useQuery(GET_ALL_EMPLOYEES, {
    variables: { branchId: user?.branchID },
    skip: !user,
  });

  const [employeeById]   = useLazyQuery(GET_EMPLOYEE_BY_ID);
  const [addEmployee]    = useMutation(ADD_EMPLOYEE);
  const [updateEmployee] = useMutation(UPDATE_EMPLOYEE);
  const [deleteEmployee] = useMutation(DELETE_EMPLOYEE);

  if (!user)   return <div className="d-flex justify-content-center align-items-center" style={{height:"60vh"}}><div className="spinner-border text-primary"/></div>;
  if (loading) return <div className="d-flex justify-content-center align-items-center" style={{height:"60vh"}}><div className="spinner-border text-primary"/></div>;
  if (error)   return <div className="alert alert-danger m-4"><i className="fas fa-exclamation-circle me-2"/>خطأ: {error.message}</div>;

  const employees: Employee[] = Array.isArray(data?.allEmployees)
    ? data.allEmployees
    : data?.allEmployees ? [data.allEmployees] : [];

  // ✅ إصلاح: normalize الـ branchID من null → 0 عند الجلب
  const normalizeBranchID = (val: number | null | undefined): number | undefined => {
    if (val === null) return 0;       // null في الداتابيز = مدير
    if (val === undefined) return undefined;
    return val;
  };

  // ✅ الحصول على اسم الفرع - يدعم null وصفر
  const getBranchLabel = (branchID: number | null | undefined): string => {
    const normalized = normalizeBranchID(branchID);
    if (normalized === 0)         return "مدير عام";
    if (normalized === undefined) return "—";
    return branches.find(b => b.branchID === normalized)?.branchName || `فرع #${normalized}`;
  };

  const handleSetAsManager = () =>
    setFormState(prev => ({ ...prev, branchID: 0 }));

  const handleCreate = async () => {
    if (!user) return;
    if (formState.branchID === undefined || formState.branchID === null) {
      alert("يجب اختيار فرع أو تحديد الموظف كمدير");
      return;
    }
    try {
      await addEmployee({
        variables: {
          fullName:  formState.fullName,
          hireDate:  formState.hireDate,
          phone:     formState.phone,
          email:     formState.email,
          createdBy: user.userID,
          branchId:  formState.branchID,
        },
      });
      refetch();
      setFormState({});
      showToast("تمت إضافة الموظف بنجاح ✓", "success");
    } catch (err) { console.error(err); showToast("خطأ في إضافة الموظف", "error"); }
  };

  const handleUpdate = async () => {
    if (!user || !formState.employeeID) return;
    if (formState.branchID === undefined || formState.branchID === null) {
      alert("يجب اختيار فرع أو تحديد الموظف كمدير");
      return;
    }
    try {
      await updateEmployee({
        variables: {
          employeeId: formState.employeeID,
          fullName:   formState.fullName,
          hireDate:   formState.hireDate,
          phone:      formState.phone,
          email:      formState.email,
          branchId:   formState.branchID,
        },
      });
      refetch();
      setFormState({});
      showToast("تم تعديل بيانات الموظف بنجاح ✓", "success");
    } catch (err) { console.error(err); showToast("خطأ في تعديل الموظف", "error"); }
  };

  const handleDelete = async (employeeID: number) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الموظف؟")) return; showToast("جاري الحذف...", "info");
    try {
      await deleteEmployee({ variables: { employeeID } });
      refetch();
      if (formState.employeeID === employeeID) setFormState({});
      showToast("تم حذف الموظف بنجاح", "success");
    } catch (err) { console.error(err); showToast("خطأ في حذف الموظف", "error"); }
  };

  const handleSelectById = async (employeeID: number) => {
    if (!user) return;
    try {
      const response = await employeeById({
        variables: { employeeId: employeeID, branchId: user.branchID || 0 },
      });
      if (!response.data?.employeeById) { showToast("لم يتم العثور على الموظف", "error"); return; }

      // ✅ الإصلاح: normalize branchID عند تحميل البيانات
      const emp = response.data.employeeById;
      setFormState({ ...emp, branchID: normalizeBranchID(emp.branchID) });
      setActiveTab("form");
    } catch (error: any) { showToast("خطأ في جلب بيانات الموظف: " + error.message, "error"); }
  };

  const isEditing = !!formState.employeeID;

  return (
    <>
      {/* ======= Global Styles ======= */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap');

        .emp-root {
          font-family: 'Cairo', sans-serif;
          direction: rtl;
          background: #f0f4f8;
          min-height: 100vh;
          padding: 2rem 1rem;
        }

        /* ---- Header ---- */
        .emp-header {
          background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%);
          border-radius: 20px;
          padding: 2rem 2.5rem;
          margin-bottom: 2rem;
          color: white;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: 0 8px 32px rgba(37,99,235,0.25);
        }
        .emp-header-icon {
          width: 56px; height: 56px;
          background: rgba(255,255,255,0.15);
          border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.6rem;
          backdrop-filter: blur(4px);
        }
        .emp-header h1 { font-size: 1.6rem; font-weight: 800; margin: 0; letter-spacing: -0.5px; }
        .emp-header p  { font-size: 0.85rem; margin: 0; opacity: 0.75; }

        /* ---- Stats row ---- */
        .emp-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .emp-stat-card {
          background: white;
          border-radius: 16px;
          padding: 1.2rem 1rem;
          text-align: center;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
          border-top: 4px solid var(--accent, #2563eb);
          transition: transform .2s;
        }
        .emp-stat-card:hover { transform: translateY(-3px); }
        .emp-stat-card .stat-num {
          font-size: 2rem; font-weight: 800;
          color: var(--accent, #2563eb); line-height: 1;
        }
        .emp-stat-card .stat-lbl { font-size: .78rem; color: #64748b; margin-top: .3rem; }

        /* ---- Tab Nav ---- */
        .emp-tabs {
          display: flex; gap: .5rem;
          background: white;
          border-radius: 14px;
          padding: .4rem;
          margin-bottom: 1.5rem;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .emp-tab {
          flex: 1; padding: .65rem 1rem;
          border: none; background: transparent;
          border-radius: 10px; font-family: 'Cairo', sans-serif;
          font-weight: 600; font-size: .9rem; color: #64748b;
          cursor: pointer; transition: all .2s;
          display: flex; align-items: center; justify-content: center; gap: .5rem;
        }
        .emp-tab.active {
          background: #2563eb; color: white;
          box-shadow: 0 4px 14px rgba(37,99,235,0.3);
        }

        /* ---- Card ---- */
        .emp-card {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 2px 16px rgba(0,0,0,0.07);
        }

        /* ---- Form ---- */
        .emp-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.2rem;
        }
        @media (max-width: 640px) { .emp-form-grid { grid-template-columns: 1fr; } }
        .emp-form-grid .full-width { grid-column: 1 / -1; }

        .emp-field label {
          display: block; font-weight: 600; font-size: .85rem;
          color: #374151; margin-bottom: .4rem;
        }
        .emp-field label .req { color: #ef4444; margin-right: .2rem; }
        .emp-field .form-control,
        .emp-field .form-select {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          padding: .65rem 1rem;
          font-family: 'Cairo', sans-serif;
          font-size: .9rem;
          transition: border-color .2s, box-shadow .2s;
          width: 100%;
        }
        .emp-field .form-control:focus,
        .emp-field .form-select:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37,99,235,0.1);
          outline: none;
        }
        .emp-field .input-icon-wrap {
          position: relative;
        }
        .emp-field .input-icon-wrap .fi {
          position: absolute; right: .9rem; top: 50%;
          transform: translateY(-50%); color: #9ca3af; font-size: .9rem;
        }
        .emp-field .input-icon-wrap input,
        .emp-field .input-icon-wrap select {
          padding-right: 2.4rem;
        }

        /* Branch selector */
        .branch-row { display: flex; gap: .7rem; align-items: stretch; }
        .branch-row .form-select { flex: 1; }
        .btn-manager {
          padding: .65rem 1rem;
          border: 2px solid #f59e0b;
          background: transparent;
          border-radius: 12px;
          font-family: 'Cairo', sans-serif;
          font-weight: 700; font-size: .85rem;
          color: #92400e; cursor: pointer;
          transition: all .2s; white-space: nowrap;
          display: flex; align-items: center; gap: .4rem;
        }
        .btn-manager.active,
        .btn-manager:hover {
          background: #f59e0b; color: white;
          box-shadow: 0 4px 14px rgba(245,158,11,.35);
        }
        .branch-badge {
          display: inline-flex; align-items: center; gap: .4rem;
          margin-top: .5rem; padding: .3rem .8rem;
          border-radius: 20px; font-size: .78rem; font-weight: 600;
        }
        .branch-badge.manager { background: #fef3c7; color: #92400e; }
        .branch-badge.branch  { background: #d1fae5; color: #065f46; }

        /* ---- Action Buttons ---- */
        .emp-actions {
          display: flex; gap: .7rem; flex-wrap: wrap;
          margin-top: 1.8rem; padding-top: 1.5rem;
          border-top: 1px solid #f1f5f9;
        }
        .emp-btn {
          padding: .7rem 1.5rem;
          border: none; border-radius: 12px;
          font-family: 'Cairo', sans-serif;
          font-weight: 700; font-size: .9rem;
          cursor: pointer; transition: all .2s;
          display: flex; align-items: center; gap: .5rem;
        }
        .emp-btn-primary { background: #2563eb; color: white; }
        .emp-btn-primary:hover { background: #1d4ed8; box-shadow: 0 4px 14px rgba(37,99,235,.35); transform: translateY(-1px); }
        .emp-btn-success { background: #10b981; color: white; }
        .emp-btn-success:hover { background: #059669; box-shadow: 0 4px 14px rgba(16,185,129,.35); transform: translateY(-1px); }
        .emp-btn-danger  { background: #ef4444; color: white; }
        .emp-btn-danger:hover  { background: #dc2626; box-shadow: 0 4px 14px rgba(239,68,68,.35);  transform: translateY(-1px); }
        .emp-btn-ghost { background: #f1f5f9; color: #475569; }
        .emp-btn-ghost:hover { background: #e2e8f0; }

        /* Editing banner */
        .editing-banner {
          background: linear-gradient(90deg,#eff6ff,#dbeafe);
          border: 1.5px solid #bfdbfe;
          border-radius: 12px;
          padding: .7rem 1rem;
          margin-bottom: 1.5rem;
          display: flex; align-items: center; gap: .6rem;
          font-size: .88rem; font-weight: 600; color: #1e40af;
        }

        /* ---- Employee List ---- */
        .emp-list { display: flex; flex-direction: column; gap: .8rem; }

        .emp-row {
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 16px;
          padding: 1rem 1.2rem;
          display: flex; align-items: center; gap: 1rem;
          transition: all .2s;
        }
        .emp-row:hover { background: white; border-color: #93c5fd; box-shadow: 0 4px 16px rgba(37,99,235,.1); }

        .emp-avatar {
          width: 46px; height: 46px; min-width: 46px;
          background: linear-gradient(135deg,#2563eb,#7c3aed);
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.1rem; font-weight: 800; color: white;
        }
        .emp-info { flex: 1; min-width: 0; }
        .emp-name { font-weight: 700; font-size: .95rem; color: #1e293b; }
        .emp-meta {
          display: flex; gap: .8rem; margin-top: .2rem;
          flex-wrap: wrap;
        }
        .emp-meta span { font-size: .78rem; color: #64748b; display: flex; align-items: center; gap: .25rem; }

        .emp-branch-pill {
          display: inline-flex; align-items: center; gap: .3rem;
          padding: .2rem .7rem; border-radius: 20px;
          font-size: .75rem; font-weight: 700;
        }
        .emp-branch-pill.manager { background: #fef9c3; color: #854d0e; }
        .emp-branch-pill.normal  { background: #dcfce7; color: #166534; }

        .emp-row-actions { display: flex; gap: .5rem; }
        .emp-icon-btn {
          width: 36px; height: 36px;
          border: none; border-radius: 10px;
          cursor: pointer; font-size: .85rem;
          display: flex; align-items: center; justify-content: center;
          transition: all .2s;
        }
        .emp-icon-btn.select { background: #eff6ff; color: #2563eb; }
        .emp-icon-btn.select:hover { background: #2563eb; color: white; }
        .emp-icon-btn.del    { background: #fef2f2; color: #ef4444; }
        .emp-icon-btn.del:hover    { background: #ef4444; color: white; }


        /* ---- Toast ---- */
        .emp-toast {
          position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
          z-index: 9999; min-width: 280px; max-width: 420px;
          padding: .9rem 1.4rem;
          border-radius: 14px;
          display: flex; align-items: center; gap: .8rem;
          font-family: 'Cairo', sans-serif; font-weight: 600; font-size: .92rem;
          box-shadow: 0 8px 32px rgba(0,0,0,.18);
          animation: toastIn .3s ease;
        }
        @keyframes toastIn {
          from { opacity:0; transform: translateX(-50%) translateY(20px); }
          to   { opacity:1; transform: translateX(-50%) translateY(0); }
        }
        .emp-toast.success { background:#1e3a2f; color:#4ade80; border:1.5px solid #16a34a; }
        .emp-toast.error   { background:#3a1e1e; color:#f87171; border:1.5px solid #dc2626; }
        .emp-toast.info    { background:#1e2e3a; color:#60a5fa; border:1.5px solid #2563eb; }
        .emp-toast i { font-size:1.1rem; }
        /* Empty state */
        .emp-empty {
          text-align: center; padding: 4rem 2rem;
          color: #94a3b8;
        }
        .emp-empty i { font-size: 3rem; margin-bottom: 1rem; display: block; }

        /* Search bar */
        .emp-search {
          position: relative; margin-bottom: 1.2rem;
        }
        .emp-search input {
          width: 100%; padding: .7rem 1rem .7rem 2.8rem;
          border: 2px solid #e5e7eb; border-radius: 12px;
          font-family: 'Cairo', sans-serif; font-size: .9rem;
          transition: border-color .2s;
        }
        .emp-search input:focus { border-color: #2563eb; outline: none; box-shadow: 0 0 0 4px rgba(37,99,235,.1); }
        .emp-search i { position: absolute; left: .9rem; top: 50%; transform: translateY(-50%); color: #9ca3af; }
      `}</style>

      <div className="emp-root">
        {/* Header */}
        <div className="emp-header">
          <div className="emp-header-icon">
            <i className="fas fa-users"/>
          </div>
          <div>
            <h1>إدارة الموظفين</h1>
            <p>إضافة وتعديل وحذف بيانات الموظفين</p>
          </div>
        </div>

        {/* Stats */}
        <div className="emp-stats">
          <div className="emp-stat-card" style={{"--accent":"#2563eb"} as any}>
            <div className="stat-num">{employees.length}</div>
            <div className="stat-lbl"><i className="fas fa-users me-1"/>إجمالي الموظفين</div>
          </div>
          <div className="emp-stat-card" style={{"--accent":"#10b981"} as any}>
            <div className="stat-num">{employees.filter(e => e.branchID).length}</div>
            <div className="stat-lbl"><i className="fas fa-code-branch me-1"/>موظفو الفروع</div>
          </div>
          <div className="emp-stat-card" style={{"--accent":"#f59e0b"} as any}>
            <div className="stat-num">{employees.filter(e => !e.branchID).length}</div>
            <div className="stat-lbl"><i className="fas fa-crown me-1"/>مديرون</div>
          </div>
          <div className="emp-stat-card" style={{"--accent":"#8b5cf6"} as any}>
            <div className="stat-num">{branches.length}</div>
            <div className="stat-lbl"><i className="fas fa-building me-1"/>الفروع</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="emp-tabs">
          <button className={`emp-tab ${activeTab==="form"?"active":""}`} onClick={()=>setActiveTab("form")}>
            <i className={`fas fa-${isEditing?"edit":"plus-circle"}`}/>
            {isEditing ? "تعديل موظف" : "إضافة موظف"}
          </button>
          {permissions.includes("view_employees") && (
            <button className={`emp-tab ${activeTab==="list"?"active":""}`} onClick={()=>setActiveTab("list")}>
              <i className="fas fa-list"/>
              قائمة الموظفين
              <span style={{
                background: activeTab==="list"?"rgba(255,255,255,0.3)":"#e0e7ff",
                color: activeTab==="list"?"white":"#3730a3",
                borderRadius:"20px", padding:".1rem .5rem",
                fontSize:".75rem", fontWeight:800
              }}>{employees.length}</span>
            </button>
          )}
        </div>

        {/* ===== FORM TAB ===== */}
        {activeTab === "form" && (
          <div className="emp-card">
            {isEditing && (
              <div className="editing-banner">
                <i className="fas fa-pen-to-square"/>
                وضع التعديل — الموظف: <strong>{formState.fullName}</strong>
                <button className="emp-btn emp-btn-ghost" style={{padding:".3rem .8rem",marginRight:"auto",fontSize:".8rem"}}
                  onClick={()=>setFormState({})}>
                  <i className="fas fa-xmark"/> إلغاء
                </button>
              </div>
            )}

            <div className="emp-form-grid">
              {/* الاسم */}
              <div className="emp-field">
                <label><i className="fas fa-user me-1 text-primary"/>الاسم الكامل <span className="req">*</span></label>
                <div className="input-icon-wrap">
                  <i className="fas fa-user fi"/>
                  <input type="text" className="form-control"
                    placeholder="أدخل الاسم الكامل"
                    value={formState.fullName || ""}
                    onChange={e=>setFormState({...formState,fullName:e.target.value})}/>
                </div>
              </div>

              {/* تاريخ التوظيف */}
              <div className="emp-field">
                <label><i className="fas fa-calendar me-1 text-primary"/>تاريخ التوظيف <span className="req">*</span></label>
                <input type="date" className="form-control"
                  value={getDateValue()}
                  onChange={e=>setFormState({...formState,hireDate:e.target.value as any})}/>
              </div>

              {/* الهاتف */}
              <div className="emp-field">
                <label><i className="fas fa-phone me-1 text-primary"/>الهاتف</label>
                <div className="input-icon-wrap">
                  <i className="fas fa-phone fi"/>
                  <input type="text" className="form-control"
                    placeholder="05xxxxxxxx"
                    value={formState.phone || ""}
                    onChange={e=>setFormState({...formState,phone:e.target.value})}/>
                </div>
              </div>

              {/* البريد */}
              <div className="emp-field">
                <label><i className="fas fa-envelope me-1 text-primary"/>البريد الإلكتروني <span className="req">*</span></label>
                <div className="input-icon-wrap">
                  <i className="fas fa-envelope fi"/>
                  <input type="email" className="form-control"
                    placeholder="example@company.com"
                    value={formState.email || ""}
                    onChange={e=>setFormState({...formState,email:e.target.value})}/>
                </div>
              </div>

              {/* الفرع - full width */}
              <div className="emp-field full-width">
                <label>
                  <i className="fas fa-code-branch me-1 text-primary"/>
                  الفرع <span className="req">*</span>
                </label>
                <div className="branch-row">
                  <select className="form-select"
                    value={(formState.branchID !== undefined && formState.branchID !== 0) ? formState.branchID : ""}
                    onChange={e=>setFormState({
                      ...formState,
                      branchID: e.target.value===""?undefined:Number(e.target.value)
                    })}>
                    <option value="">— اختر الفرع —</option>
                    {branches.map(b=>(
                      <option key={b.branchID} value={b.branchID}>{b.branchName}</option>
                    ))}
                  </select>

                  <button type="button"
                    className={`btn-manager ${formState.branchID===0?"active":""}`}
                    onClick={handleSetAsManager}>
                    <i className="fas fa-crown"/>
                    مدير عام
                  </button>
                </div>

                {/* ✅ Badge يظهر الاختيار الحالي */}
                {formState.branchID !== undefined && (
                  <div className={`branch-badge ${formState.branchID===0?"manager":"branch"}`}>
                    <i className={`fas fa-${formState.branchID===0?"crown":"map-marker-alt"}`}/>
                    {getBranchLabel(formState.branchID)}
                  </div>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="emp-actions">
              {permissions.includes("create_employees") && !isEditing && (
                <button className="emp-btn emp-btn-primary" onClick={handleCreate}>
                  <i className="fas fa-plus"/> إضافة موظف
                </button>
              )}
              {permissions.includes("update_employees") && isEditing && (
                <button className="emp-btn emp-btn-success" onClick={handleUpdate}>
                  <i className="fas fa-floppy-disk"/> حفظ التعديلات
                </button>
              )}
              {permissions.includes("delete_employees") && formState.employeeID && (
                <button className="emp-btn emp-btn-danger"
                  onClick={()=>handleDelete(formState.employeeID!)}>
                  <i className="fas fa-trash"/> حذف الموظف
                </button>
              )}
              {isEditing && (
                <button className="emp-btn emp-btn-ghost" onClick={()=>setFormState({})}>
                  <i className="fas fa-xmark"/> إلغاء
                </button>
              )}
            </div>
          </div>
        )}

        {/* ===== LIST TAB ===== */}
        {activeTab === "list" && permissions.includes("view_employees") && (
          <div className="emp-card">
            {employees.length === 0 ? (
              <div className="emp-empty">
                <i className="fas fa-users-slash"/>
                <p>لا يوجد موظفون مسجلون</p>
              </div>
            ) : (
              <div className="emp-list">
                {employees.map((emp: Employee) => {
                  const initials = emp.fullName?.split(" ").map(w=>w[0]).join("").slice(0,2) || "؟";
                  const isManager = !emp.branchID || emp.branchID === 0;

                  return (
                    <div key={emp.employeeID} className="emp-row">
                      <div className="emp-avatar">{initials}</div>

                      <div className="emp-info">
                        <div className="emp-name">{emp.fullName}</div>
                        <div className="emp-meta">
                          <span><i className="fas fa-envelope"/>{emp.email}</span>
                          {emp.phone && <span><i className="fas fa-phone"/>{emp.phone}</span>}

                          {/* ✅ إصلاح عرض اسم الفرع */}
                          <span>
                            <span className={`emp-branch-pill ${isManager?"manager":"normal"}`}>
                              <i className={`fas fa-${isManager?"crown":"map-marker-alt"}`}/>
                              {/* ✅ يعرض branchName لو موجود، وإلا يبحث بالـ ID */}
                              {isManager
                                ? "مدير عام"
                                : emp.branchName || getBranchLabel(emp.branchID)
                              }
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="emp-row-actions">
                        <button className="emp-icon-btn select" title="اختيار للتعديل"
                          onClick={()=>handleSelectById(emp.employeeID)}>
                          <i className="fas fa-pen"/>
                        </button>
                        {permissions.includes("delete_employees") && (
                          <button className="emp-icon-btn del" title="حذف"
                            onClick={()=>handleDelete(emp.employeeID)}>
                            <i className="fas fa-trash"/>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===== TOAST ===== */}
      {toast && (
        <div className={`emp-toast ${toast.type}`}>
          <i className={`fas fa-${toast.type==="success"?"circle-check":toast.type==="error"?"circle-xmark":"circle-info"}`}/>
          {toast.msg}
        </div>
      )}
    </>
  );
};

export default EmployeeManager;