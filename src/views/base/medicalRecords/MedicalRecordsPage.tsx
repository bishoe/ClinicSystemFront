import React, { useState, useCallback } from "react";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
import { ADD_VITALS_TO_RECORD, AddVitalsInput, CREATE_MEDICAL_RECORD, CreateMedicalRecordInput, DELETE_MEDICAL_RECORD, GET_MEDICAL_RECORD_FULL_DETAIL, GET_MEDICAL_RECORDS_PAGED, MedicalRecordDto, MedicalRecordFullDetailDto, MedicalRecordPagedResult, UPDATE_MEDICAL_RECORD, UpdateMedicalRecordInput } from "./medicalRecords";
 

// ─── Styles ────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap');

  :root {
    --clinic-navy:      #0a1628;
    --clinic-blue:      #1a3a6b;
    --clinic-teal:      #0d7377;
    --clinic-teal-lt:   #14a8ad;
    --clinic-mint:      #d4f5f5;
    --clinic-amber:     #f59e0b;
    --clinic-danger:    #dc2626;
    --clinic-success:   #16a34a;
    --clinic-warn:      #d97706;
    --surface:          #f0f4f8;
    --card-bg:          #ffffff;
    --border:           #dde3ec;
    --text-main:        #1e293b;
    --text-muted:       #64748b;
    --shadow-sm:        0 2px 8px rgba(10,22,40,.08);
    --shadow-md:        0 6px 24px rgba(10,22,40,.13);
    --shadow-lg:        0 16px 48px rgba(10,22,40,.18);
    --radius:           14px;
    --radius-sm:        8px;
    --font:             'Cairo', sans-serif;
    --mono:             'IBM Plex Mono', monospace;
  }

  * { box-sizing: border-box; }

  body { font-family: var(--font); background: var(--surface); color: var(--text-main); direction: rtl; }

  /* ── Page wrapper ───────────────────────────────── */
  .mr-page { min-height: 100vh; padding: 0; }

  /* ── Top header bar ─────────────────────────────── */
  .mr-header {
    background: linear-gradient(135deg, var(--clinic-navy) 0%, var(--clinic-blue) 60%, var(--clinic-teal) 100%);
    padding: 28px 32px 24px;
    display: flex; align-items: center; gap: 20px;
    box-shadow: 0 4px 20px rgba(10,22,40,.25);
    position: relative; overflow: hidden;
  }
  .mr-header::before {
    content: '';
    position: absolute; top: -60px; right: -60px;
    width: 260px; height: 260px;
    border-radius: 50%;
    background: rgba(13,115,119,.25);
    pointer-events: none;
  }
  .mr-header-icon {
    width: 56px; height: 56px; border-radius: 14px;
    background: rgba(255,255,255,.15);
    display: flex; align-items: center; justify-content: center;
    font-size: 24px; color: #fff; flex-shrink: 0;
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,.2);
  }
  .mr-header-title { color: #fff; }
  .mr-header-title h1 { font-size: 1.6rem; font-weight: 800; margin: 0; letter-spacing: -.5px; }
  .mr-header-title p  { font-size: .85rem; margin: 2px 0 0; opacity: .75; }

  /* ── Content area ───────────────────────────────── */
  .mr-content { padding: 28px 32px; }

  /* ── Filter bar ─────────────────────────────────── */
  .filter-bar {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px 24px;
    box-shadow: var(--shadow-sm);
    margin-bottom: 24px;
    display: flex; flex-wrap: wrap; gap: 14px; align-items: flex-end;
  }
  .filter-group { display: flex; flex-direction: column; gap: 5px; flex: 1; min-width: 180px; }
  .filter-group label { font-size: .78rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: .5px; }
  .filter-group input, .filter-group select {
    border: 1.5px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 9px 14px;
    font-family: var(--font);
    font-size: .9rem;
    color: var(--text-main);
    background: var(--surface);
    transition: border-color .2s, box-shadow .2s;
    outline: none;
  }
  .filter-group input:focus, .filter-group select:focus {
    border-color: var(--clinic-teal);
    box-shadow: 0 0 0 3px rgba(13,115,119,.12);
  }

  /* ── Buttons ────────────────────────────────────── */
  .btn-clinic {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 9px 20px; border-radius: var(--radius-sm);
    font-family: var(--font); font-size: .88rem; font-weight: 600;
    cursor: pointer; border: none; transition: all .2s;
    text-decoration: none;
  }
  .btn-primary-clinic {
    background: linear-gradient(135deg, var(--clinic-teal), var(--clinic-teal-lt));
    color: #fff;
    box-shadow: 0 3px 12px rgba(13,115,119,.35);
  }
  .btn-primary-clinic:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(13,115,119,.4);
    color: #fff;
  }
  .btn-outline-clinic {
    background: transparent;
    border: 1.5px solid var(--clinic-teal);
    color: var(--clinic-teal);
  }
  .btn-outline-clinic:hover { background: var(--clinic-mint); }

  .btn-danger-clinic {
    background: var(--clinic-danger);
    color: #fff;
    box-shadow: 0 3px 12px rgba(220,38,38,.3);
  }
  .btn-danger-clinic:hover { background: #b91c1c; transform: translateY(-1px); color: #fff; }

  .btn-icon {
    width: 34px; height: 34px; border-radius: 8px;
    display: inline-flex; align-items: center; justify-content: center;
    font-size: .85rem; cursor: pointer; border: none; transition: all .18s;
  }
  .btn-icon-view   { background: #e0f2fe; color: #0369a1; }
  .btn-icon-edit   { background: #fef9c3; color: #a16207; }
  .btn-icon-delete { background: #fee2e2; color: #b91c1c; }
  .btn-icon:hover  { transform: scale(1.12); }

  /* ── Stats cards ────────────────────────────────── */
  .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px; }
  .stat-card {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 18px 20px;
    display: flex; align-items: center; gap: 14px;
    box-shadow: var(--shadow-sm);
    position: relative; overflow: hidden;
  }
  .stat-card::after {
    content: ''; position: absolute; bottom: 0; right: 0;
    width: 60px; height: 60px; border-radius: 50%;
    opacity: .06; background: var(--stat-color, var(--clinic-teal));
    transform: translate(20px, 20px);
  }
  .stat-icon {
    width: 46px; height: 46px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; flex-shrink: 0;
  }
  .stat-body { flex: 1; }
  .stat-body .val { font-size: 1.5rem; font-weight: 800; line-height: 1; color: var(--text-main); }
  .stat-body .lbl { font-size: .75rem; color: var(--text-muted); margin-top: 3px; }

  /* ── Table ──────────────────────────────────────── */
  .table-card {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
  }
  .table-card-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
    background: linear-gradient(90deg, #f8fafc, #f0f7f7);
  }
  .table-card-header h6 { margin: 0; font-weight: 700; font-size: .95rem; }
  .table-responsive { overflow-x: auto; }

  table.mr-table { width: 100%; border-collapse: collapse; }
  table.mr-table thead tr {
    background: var(--clinic-navy);
    color: #fff;
  }
  table.mr-table thead th {
    padding: 13px 16px;
    font-size: .78rem; font-weight: 600;
    text-transform: uppercase; letter-spacing: .5px;
    white-space: nowrap;
  }
  table.mr-table tbody tr {
    border-bottom: 1px solid #f1f5f9;
    transition: background .15s;
  }
  table.mr-table tbody tr:hover { background: #f0f9f9; }
  table.mr-table tbody td {
    padding: 13px 16px; font-size: .88rem; vertical-align: middle;
  }

  /* ── Badges ─────────────────────────────────────── */
  .badge-status {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 10px; border-radius: 20px;
    font-size: .72rem; font-weight: 700; letter-spacing: .3px;
  }
  .badge-active   { background: #dcfce7; color: #15803d; }
  .badge-inactive { background: #fef9c3; color: #92400e; }
  .badge-deleted  { background: #fee2e2; color: #991b1b; }

  /* ── Patient name chip ──────────────────────────── */
  .patient-chip {
    display: inline-flex; align-items: center; gap: 7px;
    background: var(--clinic-mint);
    color: var(--clinic-teal);
    padding: 4px 10px; border-radius: 20px;
    font-size: .8rem; font-weight: 600;
  }

  /* ── Pagination ─────────────────────────────────── */
  .pagination-bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 20px;
    border-top: 1px solid var(--border);
    font-size: .83rem; color: var(--text-muted);
  }
  .pagination-btns { display: flex; gap: 4px; }
  .page-btn {
    width: 32px; height: 32px; border-radius: 7px;
    border: 1.5px solid var(--border);
    background: var(--card-bg);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: .82rem; font-weight: 600;
    color: var(--text-muted); transition: all .18s;
  }
  .page-btn:hover, .page-btn.active {
    background: var(--clinic-teal); color: #fff; border-color: var(--clinic-teal);
  }
  .page-btn:disabled { opacity: .4; cursor: not-allowed; }

  /* ── Detail panel (offcanvas-style) ─────────────── */
  .detail-overlay {
    position: fixed; inset: 0; z-index: 1050;
    background: rgba(10,22,40,.45);
    backdrop-filter: blur(3px);
    display: flex; justify-content: flex-start;
    animation: fadeIn .2s ease;
  }
  .detail-panel {
    width: 520px; max-width: 95vw;
    background: var(--card-bg);
    height: 100%; overflow-y: auto;
    box-shadow: 6px 0 40px rgba(10,22,40,.25);
    animation: slideInRight .25s ease;
    display: flex; flex-direction: column;
  }
  .detail-panel-header {
    padding: 24px 24px 16px;
    background: linear-gradient(135deg, var(--clinic-navy), var(--clinic-blue));
    color: #fff;
    position: sticky; top: 0; z-index: 2;
  }
  .detail-panel-header h5 { margin: 0; font-weight: 700; font-size: 1.05rem; }
  .detail-panel-header p  { margin: 4px 0 0; opacity: .7; font-size: .82rem; }
  .detail-close {
    position: absolute; top: 16px; left: 16px;
    background: rgba(255,255,255,.15); border: none;
    border-radius: 8px; width: 32px; height: 32px;
    color: #fff; cursor: pointer; font-size: 16px;
    display: flex; align-items: center; justify-content: center;
    transition: background .18s;
  }
  .detail-close:hover { background: rgba(255,255,255,.3); }
  .detail-panel-body { padding: 24px; flex: 1; }

  .info-section { margin-bottom: 24px; }
  .info-section-title {
    font-size: .78rem; font-weight: 700;
    text-transform: uppercase; letter-spacing: .6px;
    color: var(--clinic-teal);
    margin-bottom: 12px;
    display: flex; align-items: center; gap: 7px;
  }
  .info-section-title::after {
    content: ''; flex: 1; height: 1px; background: var(--clinic-mint);
  }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .info-item { background: var(--surface); border-radius: var(--radius-sm); padding: 12px 14px; }
  .info-item .lbl { font-size: .72rem; color: var(--text-muted); font-weight: 600; margin-bottom: 3px; }
  .info-item .val { font-size: .9rem; font-weight: 600; color: var(--text-main); }
  .info-item .val.mono { font-family: var(--mono); }

  .vitals-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .vital-card {
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 10px;
    padding: 12px 10px; text-align: center;
  }
  .vital-card .v-icon { font-size: 1.2rem; margin-bottom: 4px; }
  .vital-card .v-val  { font-size: 1.15rem; font-weight: 800; font-family: var(--mono); }
  .vital-card .v-lbl  { font-size: .68rem; color: var(--text-muted); font-weight: 600; margin-top: 2px; }

  .drug-card {
    background: var(--surface);
    border-right: 3px solid var(--clinic-teal);
    border-radius: var(--radius-sm);
    padding: 12px 14px;
    margin-bottom: 8px;
  }
  .drug-name { font-weight: 700; font-size: .92rem; color: var(--text-main); }
  .drug-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 5px; }
  .drug-tag  {
    background: var(--clinic-mint);
    color: var(--clinic-teal);
    padding: 2px 8px; border-radius: 12px;
    font-size: .72rem; font-weight: 600;
  }

  /* ── Modal ──────────────────────────────────────── */
  .modal-overlay {
    position: fixed; inset: 0; z-index: 1060;
    background: rgba(10,22,40,.5);
    display: flex; align-items: center; justify-content: center;
    animation: fadeIn .18s ease;
  }
  .modal-box {
    background: var(--card-bg);
    border-radius: var(--radius);
    width: 600px; max-width: 96vw;
    box-shadow: var(--shadow-lg);
    animation: scaleIn .2s ease;
    overflow: hidden;
  }
  .modal-header {
    background: linear-gradient(135deg, var(--clinic-navy), var(--clinic-blue));
    color: #fff; padding: 20px 24px;
    display: flex; align-items: center; justify-content: space-between;
  }
  .modal-header h5 { margin: 0; font-weight: 700; }
  .modal-close {
    background: rgba(255,255,255,.15); border: none;
    border-radius: 7px; padding: 5px 9px;
    color: #fff; cursor: pointer; font-size: 16px;
    transition: background .18s;
  }
  .modal-close:hover { background: rgba(255,255,255,.28); }
  .modal-body { padding: 24px; }
  .modal-footer {
    padding: 16px 24px;
    border-top: 1px solid var(--border);
    display: flex; gap: 10px; justify-content: flex-end;
  }

  .form-field { margin-bottom: 18px; }
  .form-field label { display: block; font-size: .8rem; font-weight: 700; color: var(--text-muted); margin-bottom: 5px; }
  .form-control-clinic {
    width: 100%;
    border: 1.5px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 10px 14px;
    font-family: var(--font);
    font-size: .9rem;
    color: var(--text-main);
    background: var(--surface);
    transition: border-color .2s, box-shadow .2s;
    outline: none;
  }
  .form-control-clinic:focus {
    border-color: var(--clinic-teal);
    box-shadow: 0 0 0 3px rgba(13,115,119,.12);
  }
  textarea.form-control-clinic { resize: vertical; min-height: 90px; }

  /* ── Toast ──────────────────────────────────────── */
  .toast-container {
    position: fixed; bottom: 24px; right: 24px; z-index: 9999;
    display: flex; flex-direction: column; gap: 10px;
  }
  .toast-msg {
    background: var(--card-bg);
    border-radius: 10px;
    padding: 14px 18px;
    box-shadow: var(--shadow-md);
    display: flex; align-items: center; gap: 12px;
    min-width: 280px;
    animation: slideInToast .25s ease;
    border-right: 4px solid;
    font-size: .88rem; font-weight: 500;
  }
  .toast-success { border-color: var(--clinic-success); }
  .toast-error   { border-color: var(--clinic-danger);  }

  /* ── Loading / Empty ────────────────────────────── */
  .loading-pulse {
    display: flex; gap: 8px; align-items: center;
    justify-content: center; padding: 48px;
  }
  .pulse-dot {
    width: 10px; height: 10px; border-radius: 50%;
    background: var(--clinic-teal);
    animation: pulse 1.2s ease-in-out infinite;
  }
  .pulse-dot:nth-child(2) { animation-delay: .2s; }
  .pulse-dot:nth-child(3) { animation-delay: .4s; }

  .empty-state { text-align: center; padding: 60px 24px; color: var(--text-muted); }
  .empty-state i { font-size: 3rem; opacity: .25; display: block; margin-bottom: 14px; }

  /* ── Animations ─────────────────────────────────── */
  @keyframes fadeIn       { from { opacity: 0 } to { opacity: 1 } }
  @keyframes slideInRight { from { transform: translateX(-100%) } to { transform: translateX(0) } }
  @keyframes scaleIn      { from { transform: scale(.94); opacity: 0 } to { transform: scale(1); opacity: 1 } }
  @keyframes pulse        { 0%,100% { transform: scale(.8); opacity: .6 } 50% { transform: scale(1.2); opacity: 1 } }
  @keyframes slideInToast { from { transform: translateX(60px); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
`;

// ─── Types ─────────────────────────────────────────────────────────────────

interface Toast { id: number; type: "success" | "error"; message: string; }

// ─── Utility helpers ───────────────────────────────────────────────────────

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });

const CURRENT_USER_ID = 1; // replace with your auth context

// ══════════════════════════════════════════════════════════════════════════
//  COMPONENT
// ══════════════════════════════════════════════════════════════════════════

const MedicalRecordsPage: React.FC = () => {
  // ── state ──────────────────────────────────────────────────────────────
  const [page, setPage]               = useState(1);
  const [search, setSearch]           = useState("");
  const [fromDate, setFromDate]       = useState("");
  const [toDate, setToDate]           = useState("");
  const [patientFilter, setPatientFilter] = useState<number | undefined>();

  const [detailRecord, setDetailRecord] = useState<MedicalRecordFullDetailDto | null>(null);
  const [showDetail, setShowDetail]     = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal,   setShowEditModal]   = useState(false);
  const [showVitalsModal, setShowVitalsModal] = useState(false);
  const [editTarget,      setEditTarget]      = useState<MedicalRecordDto | null>(null);
  const [vitalsTarget,    setVitalsTarget]    = useState<number | null>(null);

  const [toasts, setToasts] = useState<Toast[]>([]);

  // Create form
  const [createForm, setCreateForm] = useState<Partial<CreateMedicalRecordInput>>({});
  const [editForm,   setEditForm]   = useState<Partial<UpdateMedicalRecordInput>>({});
  const [vitalsForm, setVitalsForm] = useState<Partial<AddVitalsInput>>({});

  // ── toast helper ───────────────────────────────────────────────────────
  const addToast = useCallback((type: "success" | "error", message: string) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  // ── queries ────────────────────────────────────────────────────────────
  const { data, loading, refetch } = useQuery<{ medicalRecordsPaged: MedicalRecordPagedResult }>(
    GET_MEDICAL_RECORDS_PAGED,
    {
      variables: {
        pageNumber: page,
        pageSize:   10,
        searchTerm: search || null,
        patientId:  patientFilter || null,
        fromDate:   fromDate || null,
        toDate:     toDate   || null,
      },
      notifyOnNetworkStatusChange: true,
    }
  );

  const [fetchDetail, { loading: detailLoading }] = useLazyQuery<{
    medicalRecordFullDetail: MedicalRecordFullDetailDto;
  }>(GET_MEDICAL_RECORD_FULL_DETAIL, {
    onCompleted: (d) => {
      setDetailRecord(d.medicalRecordFullDetail);
      setShowDetail(true);
    },
  });

  // ── mutations ──────────────────────────────────────────────────────────
  const [createRecord, { loading: creating }] = useMutation(CREATE_MEDICAL_RECORD, {
    onCompleted: ({ createMedicalRecord: r }) => {
      if (r.success) { addToast("success", r.message); setShowCreateModal(false); refetch(); }
      else            addToast("error", r.message);
    },
  });

  const [updateRecord, { loading: updating }] = useMutation(UPDATE_MEDICAL_RECORD, {
    onCompleted: ({ updateMedicalRecord: r }) => {
      if (r.success) { addToast("success", r.message); setShowEditModal(false); refetch(); }
      else            addToast("error", r.message);
    },
  });

  const [deleteRecord] = useMutation(DELETE_MEDICAL_RECORD, {
    onCompleted: ({ deleteMedicalRecord: r }) => {
      if (r.success) { addToast("success", r.message); refetch(); }
      else            addToast("error", r.message);
    },
  });

  const [addVitals, { loading: savingVitals }] = useMutation(ADD_VITALS_TO_RECORD, {
    onCompleted: ({ addVitalsToRecord: r }) => {
      if (r.success) { addToast("success", r.message); setShowVitalsModal(false); if (detailRecord) fetchDetail({ variables: { recordId: detailRecord.recordID } }); }
      else            addToast("error", r.message);
    },
  });

  // ── derived data ───────────────────────────────────────────────────────
  const paged      = data?.medicalRecordsPaged;
  const records    = paged?.items ?? [];
  const totalPages = paged?.totalPages ?? 0;

  // ── handlers ───────────────────────────────────────────────────────────
  const openDetail = (id: number) => fetchDetail({ variables: { recordId: id } });

  const openEdit = (r: MedicalRecordDto) => {
    setEditTarget(r);
    setEditForm({
      recordID:       r.recordID,
      recordDate:     r.recordDate,
      chiefComplaint: r.chiefComplaint,
      diagnosis:      r.diagnosis,
      updatedBy:      CURRENT_USER_ID,
    });
    setShowEditModal(true);
  };

  const confirmDelete = (id: number) => {
    if (window.confirm("هل أنت متأكد من حذف هذا السجل الطبي؟")) {
      deleteRecord({ variables: { recordId: id, deletedBy: CURRENT_USER_ID } });
    }
  };

  const openAddVitals = (recordId: number) => {
    setVitalsTarget(recordId);
    setVitalsForm({ recordID: recordId, createdBy: CURRENT_USER_ID });
    setShowVitalsModal(true);
  };

  const handleCreate = () => {
    if (!createForm.patientID || !createForm.recordDate) {
      addToast("error", "يرجى تعبئة بيانات المريض والتاريخ");
      return;
    }
createRecord({
  variables: {
    input: {
      ...createForm,
      recordDate: createForm.recordDate
        ? new Date(createForm.recordDate as string)
        : null,
      createdBy: CURRENT_USER_ID
    }
  }
});  };

  const handleUpdate = () => {
updateRecord({
  variables: {
    input: {
      ...editForm,
      recordDate: editForm.recordDate
        ? new Date(editForm.recordDate as string)
        : null
    }
  }
});  };

  const handleAddVitals = () => {
    addVitals({ variables: { input: vitalsForm } });
  };

  // ── render ─────────────────────────────────────────────────────────────
  return (
    <>
      <style>{styles}</style>

      <div className="mr-page">
        {/* ── Header ────────────────────────────────────────────────── */}
        <div className="mr-header">
          <div className="mr-header-icon">
            <i className="fas fa-notes-medical" />
          </div>
          <div className="mr-header-title">
            <h1>السجلات الطبية</h1>
            <p>إدارة وعرض السجلات الطبية للمرضى بشكل شامل</p>
          </div>
          <div className="ms-auto">
            <button
              className="btn-clinic btn-primary-clinic"
              onClick={() => { setCreateForm({}); setShowCreateModal(true); }}
            >
              <i className="fas fa-plus" />
              سجل طبي جديد
            </button>
          </div>
        </div>

        <div className="mr-content">
          {/* ── Stats row ─────────────────────────────────────────── */}
          <div className="stats-row">
            {[
              { icon: "fa-file-medical", color: "#0d7377", bg: "#d4f5f5", val: paged?.totalCount ?? "—", lbl: "إجمالي السجلات" },
              { icon: "fa-calendar-day", color: "#1d4ed8", bg: "#dbeafe", val: records.filter(r => new Date(r.recordDate).toDateString() === new Date().toDateString()).length, lbl: "سجلات اليوم" },
              { icon: "fa-heartbeat",    color: "#dc2626", bg: "#fee2e2", val: records.filter(r => r.isActive).length, lbl: "نشطة" },
              { icon: "fa-user-injured", color: "#d97706", bg: "#fef3c7", val: new Set(records.map(r => r.patientID)).size, lbl: "مرضى مختلفون" },
            ].map((s, i) => (
              <div className="stat-card" key={i} style={{ "--stat-color": s.color } as React.CSSProperties}>
                <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                  <i className={`fas ${s.icon}`} />
                </div>
                <div className="stat-body">
                  <div className="val">{s.val}</div>
                  <div className="lbl">{s.lbl}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Filter bar ────────────────────────────────────────── */}
          <div className="filter-bar">
            <div className="filter-group" style={{ flex: 2 }}>
              <label><i className="fas fa-search me-1" />بحث</label>
              <input
                type="text"
                placeholder="ابحث في التشخيص أو الشكوى الرئيسية…"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <div className="filter-group">
              <label><i className="fas fa-calendar-alt me-1" />من تاريخ</label>
              <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
            </div>
            <div className="filter-group">
              <label><i className="fas fa-calendar-alt me-1" />إلى تاريخ</label>
              <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>
            <button
              className="btn-clinic btn-outline-clinic"
              onClick={() => { setSearch(""); setFromDate(""); setToDate(""); setPatientFilter(undefined); setPage(1); }}
            >
              <i className="fas fa-redo-alt" />
              إعادة ضبط
            </button>
          </div>

          {/* ── Table ─────────────────────────────────────────────── */}
          <div className="table-card">
            <div className="table-card-header">
              <h6><i className="fas fa-list-ul me-2" style={{ color: "var(--clinic-teal)" }} />قائمة السجلات الطبية</h6>
              <span style={{ fontSize: ".82rem", color: "var(--text-muted)" }}>
                {paged?.totalCount ?? 0} سجل
              </span>
            </div>

            {loading ? (
              <div className="loading-pulse">
                <div className="pulse-dot" />
                <div className="pulse-dot" />
                <div className="pulse-dot" />
              </div>
            ) : records.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-folder-open" />
                <p style={{ fontWeight: 700 }}>لا توجد سجلات طبية</p>
                <small>جرّب تغيير معايير البحث</small>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="mr-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>المريض</th>
                      <th>تاريخ السجل</th>
                      <th>الشكوى الرئيسية</th>
                      <th>التشخيص</th>
                      <th>الموعد</th>
                      <th>الحالة</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r) => (
                      <tr key={r.recordID}>
                        <td style={{ fontFamily: "var(--mono)", color: "var(--text-muted)", fontSize: ".8rem" }}>
                          #{r.recordID}
                        </td>
                        <td>
                          <span className="patient-chip">
                            <i className="fas fa-user" style={{ fontSize: ".7rem" }} />
                            {r.patientFullName}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontFamily: "var(--mono)", fontSize: ".82rem" }}>
                            {formatDate(r.recordDate)}
                          </span>
                        </td>
                        <td style={{ maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {r.chiefComplaint ?? <span style={{ opacity: .4 }}>—</span>}
                        </td>
                        <td style={{ maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {r.diagnosis ?? <span style={{ opacity: .4 }}>—</span>}
                        </td>
                        <td>
                          {r.appointmentID
                            ? <span style={{ fontFamily: "var(--mono)", fontSize: ".8rem", color: "var(--clinic-teal)" }}>#{r.appointmentID}</span>
                            : <span style={{ opacity: .35 }}>—</span>}
                        </td>
                        <td>
                          <span className={`badge-status ${r.isDeleted ? "badge-deleted" : r.isActive ? "badge-active" : "badge-inactive"}`}>
                            <i className={`fas fa-circle`} style={{ fontSize: ".45rem" }} />
                            {r.isDeleted ? "محذوف" : r.isActive ? "نشط" : "غير نشط"}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <button
                              className="btn-icon btn-icon-view"
                              title="عرض التفاصيل"
                              onClick={() => openDetail(r.recordID)}
                              disabled={detailLoading}
                            >
                              <i className="fas fa-eye" />
                            </button>
                            <button
                              className="btn-icon btn-icon-edit"
                              title="تعديل"
                              onClick={() => openEdit(r)}
                            >
                              <i className="fas fa-pen" />
                            </button>
                            <button
                              className="btn-icon"
                              title="إضافة علامات حيوية"
                              style={{ background: "#fce7f3", color: "#be185d" }}
                              onClick={() => openAddVitals(r.recordID)}
                            >
                              <i className="fas fa-heartbeat" />
                            </button>
                            {!r.isDeleted && (
                              <button
                                className="btn-icon btn-icon-delete"
                                title="حذف"
                                onClick={() => confirmDelete(r.recordID)}
                              >
                                <i className="fas fa-trash-alt" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination-bar">
                <span>الصفحة {page} من {totalPages} — ({paged?.totalCount} سجل)</span>
                <div className="pagination-btns">
                  <button className="page-btn" onClick={() => setPage(1)} disabled={page === 1}>
                    <i className="fas fa-angle-double-right" />
                  </button>
                  <button className="page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                    <i className="fas fa-angle-right" />
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pg = Math.max(1, Math.min(page - 2 + i, totalPages - 4 + i));
                    return (
                      <button key={pg} className={`page-btn ${pg === page ? "active" : ""}`} onClick={() => setPage(pg)}>
                        {pg}
                      </button>
                    );
                  })}
                  <button className="page-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                    <i className="fas fa-angle-left" />
                  </button>
                  <button className="page-btn" onClick={() => setPage(totalPages)} disabled={page === totalPages}>
                    <i className="fas fa-angle-double-left" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          DETAIL PANEL
      ══════════════════════════════════════════════════════════ */}
      {showDetail && detailRecord && (
        <div className="detail-overlay" onClick={() => setShowDetail(false)}>
          <div className="detail-panel" onClick={e => e.stopPropagation()}>
            <div className="detail-panel-header">
              <button className="detail-close" onClick={() => setShowDetail(false)}>
                <i className="fas fa-times" />
              </button>
              <div className="d-flex align-items-center gap-3">
                <div style={{ width: 44, height: 44, borderRadius: 11, background: "rgba(255,255,255,.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                  <i className="fas fa-file-medical-alt" />
                </div>
                <div>
                  <h5>سجل طبي #{detailRecord.recordID}</h5>
                  <p>{detailRecord.patientFullName}</p>
                </div>
              </div>
            </div>

            <div className="detail-panel-body">
              {/* Basic info */}
              <div className="info-section">
                <div className="info-section-title">
                  <i className="fas fa-info-circle" />
                  المعلومات الأساسية
                </div>
                <div className="info-grid">
                  <div className="info-item">
                    <div className="lbl">المريض</div>
                    <div className="val">{detailRecord.patientFullName}</div>
                  </div>
                  <div className="info-item">
                    <div className="lbl">تاريخ السجل</div>
                    <div className="val mono">{formatDate(detailRecord.recordDate)}</div>
                  </div>
                  <div className="info-item" style={{ gridColumn: "1/-1" }}>
                    <div className="lbl">الشكوى الرئيسية</div>
                    <div className="val">{detailRecord.chiefComplaint ?? "—"}</div>
                  </div>
                  <div className="info-item" style={{ gridColumn: "1/-1" }}>
                    <div className="lbl">التشخيص</div>
                    <div className="val">{detailRecord.diagnosis ?? "—"}</div>
                  </div>
                </div>
              </div>

              {/* Vitals */}
              <div className="info-section">
                <div className="info-section-title">
                  <i className="fas fa-heartbeat" />
                  العلامات الحيوية
                  <button
                    className="btn-clinic btn-outline-clinic ms-auto"
                    style={{ padding: "3px 10px", fontSize: ".75rem" }}
                    onClick={() => openAddVitals(detailRecord.recordID)}
                  >
                    <i className="fas fa-plus" />
                    إضافة
                  </button>
                </div>
                {detailRecord.vitals ? (
                  <div className="vitals-grid">
                    {[
                      { icon: "🩸", val: detailRecord.vitals.bloodPressure ?? "—", lbl: "ضغط الدم" },
                      { icon: "💓", val: detailRecord.vitals.heartRate ? `${detailRecord.vitals.heartRate} bpm` : "—", lbl: "معدل النبض" },
                      { icon: "🌡️", val: detailRecord.vitals.temperature ? `${detailRecord.vitals.temperature}°C` : "—", lbl: "الحرارة" },
                      { icon: "🫁", val: detailRecord.vitals.respiratoryRate ? `${detailRecord.vitals.respiratoryRate}/min` : "—", lbl: "معدل التنفس" },
                      { icon: "🩺", val: detailRecord.vitals.oxygenSaturation ? `${detailRecord.vitals.oxygenSaturation}%` : "—", lbl: "تشبع الأكسجين" },
                    ].map((v, i) => (
                      <div className="vital-card" key={i}>
                        <div className="v-icon">{v.icon}</div>
                        <div className="v-val">{v.val}</div>
                        <div className="v-lbl">{v.lbl}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "20px", color: "var(--text-muted)", fontSize: ".85rem" }}>
                    <i className="fas fa-stethoscope" style={{ display: "block", fontSize: "1.4rem", opacity: .3, marginBottom: 8 }} />
                    لم يتم تسجيل علامات حيوية
                  </div>
                )}
              </div>

              {/* Prescriptions */}
              <div className="info-section">
                <div className="info-section-title">
                  <i className="fas fa-prescription-bottle-alt" />
                  الوصفات الطبية ({detailRecord.prescriptions.length})
                </div>
                {detailRecord.prescriptions.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "20px", color: "var(--text-muted)", fontSize: ".85rem" }}>
                    <i className="fas fa-pills" style={{ display: "block", fontSize: "1.4rem", opacity: .3, marginBottom: 8 }} />
                    لا توجد وصفات طبية
                  </div>
                ) : detailRecord.prescriptions.map((pr) => (
                  <div key={pr.prescriptionID} style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span style={{ fontWeight: 700, fontSize: ".88rem" }}>
                        <i className="fas fa-user-md me-2" style={{ color: "var(--clinic-teal)" }} />
                        د. {pr.doctorName}
                      </span>
                      <span style={{ fontFamily: "var(--mono)", fontSize: ".75rem", color: "var(--text-muted)" }}>
                        {formatDate(pr.prescriptionDate)}
                      </span>
                    </div>
                    {pr.items.map((item) => (
                      <div className="drug-card" key={item.prescriptionItemID}>
                        <div className="drug-name">
                          <i className="fas fa-capsules me-2" style={{ color: "var(--clinic-teal)", fontSize: ".8rem" }} />
                          {item.drugName}
                        </div>
                        <div className="drug-meta">
                          <span className="drug-tag"><i className="fas fa-prescription me-1" />{item.dosage}</span>
                          <span className="drug-tag"><i className="fas fa-clock me-1" />{item.frequency}</span>
                          <span className="drug-tag"><i className="fas fa-hourglass-half me-1" />{item.duration}</span>
                          {item.notes && <span className="drug-tag" style={{ background: "#fef9c3", color: "#92400e" }}>{item.notes}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Meta */}
              <div className="info-section">
                <div className="info-section-title"><i className="fas fa-history" />سجل التعديلات</div>
                <div className="info-grid">
                  <div className="info-item">
                    <div className="lbl">أنشئ في</div>
                    <div className="val mono">{formatDate(detailRecord.createdAt)}</div>
                  </div>
                  {detailRecord.updatedAt && (
                    <div className="info-item">
                      <div className="lbl">آخر تعديل</div>
                      <div className="val mono">{formatDate(detailRecord.updatedAt)}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          CREATE MODAL
      ══════════════════════════════════════════════════════════ */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h5><i className="fas fa-plus-circle me-2" />إنشاء سجل طبي جديد</h5>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                <div className="form-field">
                  <label><i className="fas fa-user me-1" />رقم المريض *</label>
                  <input
                    className="form-control-clinic"
                    type="number"
                    placeholder="ID"
                    onChange={e => setCreateForm(f => ({ ...f, patientID: +e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label><i className="fas fa-calendar me-1" />تاريخ السجل *</label>
                  <input
                    className="form-control-clinic"
                    type="date"
onChange={e => setCreateForm(f => ({ 
  ...f, 
  recordDate: new Date(e.target.value).toISOString()
}))}                  />
                </div>
                <div className="form-field">
                  <label><i className="fas fa-calendar-check me-1" />رقم الموعد</label>
                  <input
                    className="form-control-clinic"
                    type="number"
                    placeholder="اختياري"
                    onChange={e => setCreateForm(f => ({ ...f, appointmentID: e.target.value ? +e.target.value : undefined }))}
                  />
                </div>
              </div>
              <div className="form-field">
                <label><i className="fas fa-comment-medical me-1" />الشكوى الرئيسية</label>
                <textarea
                  className="form-control-clinic"
                  placeholder="اكتب الشكوى الرئيسية للمريض…"
                  onChange={e => setCreateForm(f => ({ ...f, chiefComplaint: e.target.value }))}
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label><i className="fas fa-stethoscope me-1" />التشخيص</label>
                <textarea
                  className="form-control-clinic"
                  placeholder="اكتب التشخيص الطبي…"
                  onChange={e => setCreateForm(f => ({ ...f, diagnosis: e.target.value }))}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-clinic btn-outline-clinic" onClick={() => setShowCreateModal(false)}>
                إلغاء
              </button>
              <button className="btn-clinic btn-primary-clinic" onClick={handleCreate} disabled={creating}>
                {creating ? <><i className="fas fa-spinner fa-spin" /> جارٍ الحفظ…</> : <><i className="fas fa-save" /> حفظ السجل</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          EDIT MODAL
      ══════════════════════════════════════════════════════════ */}
      {showEditModal && editTarget && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h5><i className="fas fa-pen me-2" />تعديل السجل الطبي #{editTarget.recordID}</h5>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label><i className="fas fa-calendar me-1" />تاريخ السجل</label>
                <input
                  className="form-control-clinic"
                  type="date"
                  defaultValue={editTarget.recordDate?.split("T")[0]}
onChange={e => setEditForm(f => ({ 
  ...f, 
  recordDate: new Date(e.target.value).toISOString()
}))}                />
              </div>
              <div className="form-field">
                <label><i className="fas fa-comment-medical me-1" />الشكوى الرئيسية</label>
                <textarea
                  className="form-control-clinic"
                  defaultValue={editTarget.chiefComplaint ?? ""}
                  onChange={e => setEditForm(f => ({ ...f, chiefComplaint: e.target.value }))}
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label><i className="fas fa-stethoscope me-1" />التشخيص</label>
                <textarea
                  className="form-control-clinic"
                  defaultValue={editTarget.diagnosis ?? ""}
                  onChange={e => setEditForm(f => ({ ...f, diagnosis: e.target.value }))}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-clinic btn-outline-clinic" onClick={() => setShowEditModal(false)}>
                إلغاء
              </button>
              <button className="btn-clinic btn-primary-clinic" onClick={handleUpdate} disabled={updating}>
                {updating ? <><i className="fas fa-spinner fa-spin" /> جارٍ التحديث…</> : <><i className="fas fa-check" /> تحديث</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          VITALS MODAL
      ══════════════════════════════════════════════════════════ */}
      {showVitalsModal && (
        <div className="modal-overlay" onClick={() => setShowVitalsModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h5><i className="fas fa-heartbeat me-2" />إضافة علامات حيوية</h5>
              <button className="modal-close" onClick={() => setShowVitalsModal(false)}>
                <i className="fas fa-times" />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                {[
                  { key: "bloodPressure",    label: "ضغط الدم",      icon: "fa-tint",            type: "text",   placeholder: "e.g. 120/80" },
                  { key: "heartRate",        label: "معدل النبض",     icon: "fa-heartbeat",       type: "number", placeholder: "bpm" },
                  { key: "temperature",      label: "درجة الحرارة",   icon: "fa-thermometer-half",type: "number", placeholder: "°C" },
                  { key: "respiratoryRate",  label: "معدل التنفس",    icon: "fa-lungs",           type: "number", placeholder: "/min" },
                  { key: "oxygenSaturation", label: "تشبع الأكسجين",  icon: "fa-percent",         type: "number", placeholder: "%" },
                ].map(f => (
                  <div className="form-field" key={f.key}>
                    <label><i className={`fas ${f.icon} me-1`} />{f.label}</label>
                    <input
                      className="form-control-clinic"
                      type={f.type}
                      placeholder={f.placeholder}
                      onChange={e => setVitalsForm(v => ({
                        ...v,
                        [f.key]: f.type === "number" ? (e.target.value ? +e.target.value : undefined) : e.target.value
                      }))}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-clinic btn-outline-clinic" onClick={() => setShowVitalsModal(false)}>
                إلغاء
              </button>
              <button className="btn-clinic btn-primary-clinic" onClick={handleAddVitals} disabled={savingVitals}>
                {savingVitals ? <><i className="fas fa-spinner fa-spin" /> جارٍ الحفظ…</> : <><i className="fas fa-save" /> حفظ العلامات</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TOASTS
      ══════════════════════════════════════════════════════════ */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast-msg toast-${t.type}`}>
            <i className={`fas ${t.type === "success" ? "fa-check-circle" : "fa-exclamation-circle"}`}
               style={{ color: t.type === "success" ? "var(--clinic-success)" : "var(--clinic-danger)", fontSize: "1.1rem" }} />
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
};

export default MedicalRecordsPage;
