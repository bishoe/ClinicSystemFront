 
// import React, { useState, useCallback, useRef, useEffect } from "react";
// import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
// import { InvoiceFilterInput, InvoiceStatus, PaymentMethod, ServicesByCategoryDto, CreateInvoiceInput, InvoiceListDto, UpdateInvoicePaymentInput } from "./Billing";
// import { ErrorAlert, fmt, LoadingRows, EmptyState, fmtDate, StatusBadge, PaymentMethodBadge, Pagination } from "./Index";
// import { CREATE_INVOICE, UPDATE_INVOICE_PAYMENT, GET_INVOICES, GET_SERVICES_BY_CATEGORY, CANCEL_INVOICE } from "./Operations";
// import { gql } from "@apollo/client";

// // ════════════════════════════════════════════════════════════════
// //  CSS Styles (inject once)
// // ════════════════════════════════════════════════════════════════
// const INVOICES_STYLES = `
//   /* ── Base & Variables ── */
//   :root {
//     --inv-primary:       #4361ee;
//     --inv-primary-dark:  #2d46c7;
//     --inv-primary-light: #eef0fd;
//     --inv-primary-mid:   #c8cefc;
//     --inv-success:       #0ead69;
//     --inv-success-light: #e6f9f1;
//     --inv-danger:        #e63946;
//     --inv-danger-light:  #fde8e9;
//     --inv-warning:       #f4a261;
//     --inv-warning-light: #fef3e8;
//     --inv-text:          #1a1d2e;
//     --inv-text-muted:    #6b7280;
//     --inv-text-light:    #9ca3af;
//     --inv-bg:            #f5f6fa;
//     --inv-surface:       #ffffff;
//     --inv-border:        #e8eaf0;
//     --inv-border-light:  #f0f2f8;
//     --inv-radius-xs:     6px;
//     --inv-radius-sm:     10px;
//     --inv-radius-md:     14px;
//     --inv-radius-lg:     20px;
//     --inv-radius-full:   999px;
//     --inv-shadow-sm:     0 1px 4px rgba(67,97,238,.06);
//     --inv-shadow-md:     0 4px 16px rgba(67,97,238,.1);
//     --inv-shadow-lg:     0 8px 32px rgba(67,97,238,.14);
//   }

//   /* ── Page Wrapper ── */
//   .inv-page { background: var(--inv-bg); min-height: 100vh; font-family: 'Tajawal', 'Cairo', 'Segoe UI', sans-serif; direction: rtl; }

//   /* ── Page Header ── */
//   .inv-page-header {
//     background: linear-gradient(135deg, #2d46c7 0%, var(--inv-primary) 50%, #7b8ef7 100%);
//     border-radius: var(--inv-radius-lg);
//     padding: 1.5rem 2rem;
//     margin-bottom: 1.5rem;
//     position: relative;
//     overflow: hidden;
//     box-shadow: var(--inv-shadow-lg);
//   }
//   .inv-page-header::before {
//     content: '';
//     position: absolute;
//     top: -60px; left: -60px;
//     width: 220px; height: 220px;
//     border-radius: 50%;
//     background: rgba(255,255,255,.07);
//     pointer-events: none;
//   }
//   .inv-page-header::after {
//     content: '';
//     position: absolute;
//     bottom: -40px; right: 80px;
//     width: 160px; height: 160px;
//     border-radius: 50%;
//     background: rgba(255,255,255,.05);
//     pointer-events: none;
//   }
//   .inv-page-header .page-title {
//     font-size: 1.6rem;
//     font-weight: 800;
//     color: #fff;
//     margin: 0 0 .25rem;
//     letter-spacing: -.3px;
//   }
//   .inv-page-header .page-subtitle {
//     font-size: .88rem;
//     color: rgba(255,255,255,.7);
//     margin: 0;
//   }
//   .inv-btn-new {
//     background: rgba(255,255,255,.15) !important;
//     backdrop-filter: blur(8px);
//     border: 1.5px solid rgba(255,255,255,.35) !important;
//     color: #fff !important;
//     font-weight: 700;
//     border-radius: var(--inv-radius-full) !important;
//     padding: .55rem 1.4rem !important;
//     font-size: .9rem;
//     transition: all .2s ease;
//     white-space: nowrap;
//   }
//   .inv-btn-new:hover {
//     background: rgba(255,255,255,.25) !important;
//     transform: translateY(-1px);
//     box-shadow: 0 4px 12px rgba(0,0,0,.15);
//     color: #fff !important;
//   }
//   .inv-btn-new i { margin-left: .4rem; }

//   /* ── Stats Bar ── */
//   .inv-stats-bar {
//     display: grid;
//     grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
//     gap: 1rem;
//     margin-bottom: 1.25rem;
//   }
//   .inv-stat-card {
//     background: var(--inv-surface);
//     border-radius: var(--inv-radius-md);
//     border: 1px solid var(--inv-border);
//     padding: 1rem 1.1rem;
//     box-shadow: var(--inv-shadow-sm);
//     transition: all .2s ease;
//   }
//   .inv-stat-card:hover { box-shadow: var(--inv-shadow-md); transform: translateY(-2px); }
//   .inv-stat-card .stat-label { font-size: .75rem; color: var(--inv-text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: .5px; margin-bottom: .35rem; }
//   .inv-stat-card .stat-value { font-size: 1.4rem; font-weight: 800; color: var(--inv-text); line-height: 1.1; }
//   .inv-stat-card .stat-icon {
//     width: 38px; height: 38px; border-radius: var(--inv-radius-sm);
//     display: flex; align-items: center; justify-content: center; font-size: 1rem;
//     margin-bottom: .6rem;
//   }
//   .stat-icon-primary { background: var(--inv-primary-light); color: var(--inv-primary); }
//   .stat-icon-success { background: var(--inv-success-light); color: var(--inv-success); }
//   .stat-icon-warning { background: var(--inv-warning-light); color: var(--inv-warning); }
//   .stat-icon-danger  { background: var(--inv-danger-light);  color: var(--inv-danger); }

//   /* ── Filter Bar ── */
//   .inv-filter-bar {
//     background: var(--inv-surface);
//     border-radius: var(--inv-radius-md);
//     border: 1px solid var(--inv-border);
//     padding: 1.1rem 1.4rem;
//     margin-bottom: 1.25rem;
//     box-shadow: var(--inv-shadow-sm);
//   }
//   .inv-filter-bar .form-label {
//     font-size: .75rem;
//     font-weight: 700;
//     color: var(--inv-text-muted);
//     text-transform: uppercase;
//     letter-spacing: .4px;
//     margin-bottom: .35rem;
//   }
//   .inv-filter-bar .form-control,
//   .inv-filter-bar .form-select {
//     border-radius: var(--inv-radius-sm) !important;
//     border: 1.5px solid var(--inv-border) !important;
//     font-size: .85rem;
//     background: var(--inv-bg) !important;
//     color: var(--inv-text) !important;
//     transition: border-color .15s;
//   }
//   .inv-filter-bar .form-control:focus,
//   .inv-filter-bar .form-select:focus {
//     border-color: var(--inv-primary) !important;
//     box-shadow: 0 0 0 3px rgba(67,97,238,.1) !important;
//     background: #fff !important;
//   }
//   .inv-filter-bar .input-group-text {
//     background: var(--inv-bg) !important;
//     border: 1.5px solid var(--inv-border) !important;
//     color: var(--inv-primary) !important;
//     border-radius: var(--inv-radius-sm) 0 0 var(--inv-radius-sm) !important;
//   }

//   /* ── Table Card ── */
//   .inv-table-card {
//     background: var(--inv-surface);
//     border-radius: var(--inv-radius-md);
//     border: 1px solid var(--inv-border);
//     box-shadow: var(--inv-shadow-sm);
//     overflow: hidden;
//   }

//   /* ── Table ── */
//   .inv-table { width: 100%; border-collapse: collapse; font-size: .86rem; }
//   .inv-table thead tr {
//     background: var(--inv-bg);
//     border-bottom: 2px solid var(--inv-border);
//   }
//   .inv-table thead th {
//     padding: .85rem 1rem;
//     font-weight: 700;
//     font-size: .72rem;
//     text-transform: uppercase;
//     letter-spacing: .6px;
//     color: var(--inv-text-muted);
//     white-space: nowrap;
//   }
//   .inv-table tbody tr {
//     border-bottom: 1px solid var(--inv-border-light);
//     transition: background .12s;
//   }
//   .inv-table tbody tr:hover { background: #f8f9ff; }
//   .inv-table tbody tr:last-child { border-bottom: none; }
//   .inv-table tbody td { padding: .85rem 1rem; vertical-align: middle; }

//   /* ── Patient Avatar ── */
//   .inv-patient-avatar {
//     width: 34px; height: 34px; border-radius: 50%;
//     background: var(--inv-primary-light);
//     color: var(--inv-primary);
//     display: inline-flex; align-items: center; justify-content: center;
//     font-size: .75rem; font-weight: 800;
//     flex-shrink: 0;
//   }
//   .inv-patient-name { font-weight: 700; font-size: .88rem; color: var(--inv-text); }

//   /* ── Invoice ID Badge ── */
//   .inv-id-badge {
//     display: inline-block;
//     background: var(--inv-primary-light);
//     color: var(--inv-primary-dark);
//     border-radius: var(--inv-radius-xs);
//     padding: .15rem .55rem;
//     font-size: .74rem;
//     font-weight: 800;
//     letter-spacing: .3px;
//   }

//   /* ── Amount Cells ── */
//   .inv-amount-total { font-weight: 800; color: var(--inv-text); }
//   .inv-amount-paid  { font-weight: 700; color: var(--inv-success); }
//   .inv-amount-remaining { font-weight: 700; color: var(--inv-warning); }
//   .inv-amount-zero  { color: var(--inv-success); }

//   /* ── Item Count ── */
//   .inv-items-badge {
//     display: inline-flex; align-items: center; gap: .3rem;
//     background: var(--inv-bg); border: 1px solid var(--inv-border);
//     border-radius: var(--inv-radius-full); padding: .18rem .65rem;
//     font-size: .75rem; font-weight: 700; color: var(--inv-text-muted);
//   }

//   /* ── Action Buttons ── */
//   .inv-action-btn {
//     width: 30px; height: 30px; border-radius: var(--inv-radius-xs) !important;
//     display: inline-flex !important; align-items: center; justify-content: center;
//     font-size: .75rem; padding: 0 !important; border-width: 1.5px !important;
//     transition: all .15s !important;
//   }
//   .inv-action-btn:hover { transform: translateY(-1px); box-shadow: 0 2px 8px rgba(0,0,0,.12); }
//   .inv-action-pay  { background: var(--inv-success) !important; border-color: var(--inv-success) !important; color: #fff !important; }
//   .inv-action-view { background: var(--inv-primary-light) !important; border-color: var(--inv-primary-mid) !important; color: var(--inv-primary) !important; }
//   .inv-action-cancel { background: var(--inv-danger-light) !important; border-color: #f5b3b6 !important; color: var(--inv-danger) !important; }

//   /* ── Row Cancelled ── */
//   .inv-row-cancelled { opacity: .5; }

//   /* ── Pagination Area ── */
//   .inv-pagination-bar {
//     padding: .85rem 1.4rem;
//     border-top: 1px solid var(--inv-border-light);
//     background: var(--inv-bg);
//   }

//   /* ── Modal Overrides ── */
//   .inv-modal .modal-content { border-radius: var(--inv-radius-lg) !important; border: none; overflow: hidden; box-shadow: 0 16px 48px rgba(0,0,0,.18) !important; }
//   .inv-modal-header-primary { background: linear-gradient(135deg, var(--inv-primary-dark) 0%, var(--inv-primary) 100%); color: #fff; padding: 1.2rem 1.5rem; }
//   .inv-modal-header-success  { background: linear-gradient(135deg, #0a8850 0%, var(--inv-success) 100%); color: #fff; padding: 1.2rem 1.5rem; }
//   .inv-modal-header-danger   { background: #fff5f5; border-bottom: 1px solid #f5c0c2; padding: 1.2rem 1.5rem; }
//   .inv-modal-icon {
//     display: inline-flex; align-items: center; justify-content: center;
//     width: 34px; height: 34px; border-radius: var(--inv-radius-sm);
//     background: rgba(255,255,255,.15); margin-left: .6rem;
//     font-size: .95rem;
//   }
//   .inv-modal-title { font-weight: 800; font-size: 1.05rem; margin: 0; }
//   .inv-modal .modal-body { padding: 1.5rem; }
//   .inv-modal .modal-footer { padding: .9rem 1.5rem; border-top: 1px solid var(--inv-border-light); }

//   /* ── Form Section Box ── */
//   .inv-section-box {
//     background: var(--inv-primary-light);
//     border-radius: var(--inv-radius-sm);
//     border: 1px solid var(--inv-primary-mid);
//     padding: 1.1rem 1.25rem;
//     margin-bottom: 1.25rem;
//   }
//   .inv-section-label {
//     font-size: .72rem; font-weight: 800;
//     color: var(--inv-primary); text-transform: uppercase;
//     letter-spacing: .6px; margin-bottom: .9rem;
//     display: flex; align-items: center; gap: .4rem;
//   }
//   .inv-section-label::after {
//     content: ''; flex: 1; height: 1px;
//     background: var(--inv-primary-mid);
//   }

//   /* ── Line Items Table ── */
//   .inv-items-table { width: 100%; border-collapse: collapse; font-size: .85rem; }
//   .inv-items-table thead tr { background: var(--inv-bg); border-radius: var(--inv-radius-sm) var(--inv-radius-sm) 0 0; }
//   .inv-items-table thead th { padding: .6rem .85rem; font-weight: 700; font-size: .72rem; text-transform: uppercase; letter-spacing: .4px; color: var(--inv-text-muted); border-bottom: 1px solid var(--inv-border); }
//   .inv-items-table tbody td { padding: .5rem .85rem; border-bottom: 1px solid var(--inv-border-light); vertical-align: middle; }
//   .inv-items-table tbody tr:last-child td { border-bottom: none; }

//   /* ── Total Box ── */
//   .inv-total-box {
//     background: linear-gradient(135deg, var(--inv-primary-light) 0%, #fff 100%);
//     border-radius: var(--inv-radius-sm);
//     border: 1px solid var(--inv-primary-mid);
//     padding: 1rem 1.25rem;
//     min-width: 240px;
//   }
//   .inv-total-row { display: flex; justify-content: space-between; align-items: center; padding: .35rem 0; font-size: .88rem; }
//   .inv-total-row.net {
//     border-top: 2px solid var(--inv-primary-mid);
//     margin-top: .4rem; padding-top: .65rem;
//     font-size: 1rem; font-weight: 800; color: var(--inv-primary);
//   }

//   /* ── Payment Method Buttons ── */
//   .inv-pay-btn {
//     border-radius: var(--inv-radius-full) !important;
//     font-size: .8rem !important;
//     padding: .35rem 1rem !important;
//     font-weight: 600 !important;
//     border-width: 1.5px !important;
//     transition: all .15s !important;
//   }
//   .inv-pay-btn.active-method {
//     background: var(--inv-primary) !important;
//     border-color: var(--inv-primary) !important;
//     color: #fff !important;
//     box-shadow: 0 2px 8px rgba(67,97,238,.3);
//   }
//   .inv-pay-btn:not(.active-method) {
//     background: #fff !important;
//     border-color: var(--inv-border) !important;
//     color: var(--inv-text-muted) !important;
//   }
//   .inv-pay-btn:hover:not(.active-method) { border-color: var(--inv-primary) !important; color: var(--inv-primary) !important; }

//   /* ── Remaining Amount Pill ── */
//   .inv-remaining-pill {
//     background: var(--inv-success-light);
//     border: 1px solid #9fe5c8;
//     border-radius: var(--inv-radius-sm);
//     padding: .85rem 1.1rem;
//     display: flex; justify-content: space-between; align-items: center;
//     margin-bottom: 1.25rem;
//   }
//   .inv-remaining-label { font-weight: 700; color: var(--inv-success); font-size: .86rem; }
//   .inv-remaining-value { font-size: 1.35rem; font-weight: 800; color: var(--inv-success); }

//   /* ── Patient Search Dropdown ── */
//   .inv-search-dropdown {
//     position: absolute; top: calc(100% + 4px); left: 0; right: 0;
//     z-index: 2000; background: var(--inv-surface);
//     border: 1px solid var(--inv-border);
//     border-radius: var(--inv-radius-sm);
//     box-shadow: var(--inv-shadow-lg);
//     max-height: 280px; overflow-y: auto;
//   }
//   .inv-patient-row {
//     padding: .55rem .9rem; cursor: pointer;
//     border-bottom: 1px solid var(--inv-border-light);
//     transition: background .1s;
//   }
//   .inv-patient-row:hover { background: var(--inv-primary-light); }
//   .inv-patient-row:last-child { border-bottom: none; }
//   .inv-patient-row .pname { font-weight: 700; font-size: .88rem; color: var(--inv-text); }
//   .inv-patient-row .pphone { font-size: .76rem; color: var(--inv-text-muted); direction: ltr; }

//   /* ── Form controls inside modals ── */
//   .inv-modal .form-control,
//   .inv-modal .form-select {
//     border-radius: var(--inv-radius-sm) !important;
//     border: 1.5px solid var(--inv-border) !important;
//     font-size: .88rem;
//     background: var(--inv-bg) !important;
//     transition: border-color .15s, box-shadow .15s;
//   }
//   .inv-modal .form-control:focus,
//   .inv-modal .form-select:focus {
//     border-color: var(--inv-primary) !important;
//     box-shadow: 0 0 0 3px rgba(67,97,238,.1) !important;
//     background: #fff !important;
//   }
//   .inv-modal .form-label {
//     font-size: .78rem; font-weight: 700;
//     color: var(--inv-text-muted); text-transform: uppercase;
//     letter-spacing: .4px; margin-bottom: .3rem;
//   }
//   .inv-modal .input-group-text {
//     background: var(--inv-bg) !important;
//     border: 1.5px solid var(--inv-border) !important;
//     color: var(--inv-primary) !important;
//   }

//   /* ── Amount chip ── */
//   .inv-amount-chip {
//     display: inline-block;
//     background: var(--inv-primary-light);
//     color: var(--inv-primary-dark);
//     border-radius: var(--inv-radius-xs);
//     padding: .2rem .65rem;
//     font-weight: 800; font-size: .86rem;
//   }

//   /* ── Fade in animation ── */
//   @keyframes inv-fadeIn { from { opacity:0; transform: translateY(6px); } to { opacity:1; transform:none; } }
//   .inv-row-anim { animation: inv-fadeIn .25s ease both; }

//   /* ── Reset button ── */
//   .inv-reset-btn {
//     border-radius: var(--inv-radius-sm) !important;
//     border: 1.5px solid var(--inv-border) !important;
//     background: var(--inv-bg) !important;
//     color: var(--inv-text-muted) !important;
//     font-size: .82rem; padding: .42rem .7rem !important;
//     transition: all .15s !important;
//   }
//   .inv-reset-btn:hover { border-color: var(--inv-primary) !important; color: var(--inv-primary) !important; }

//   /* ── Modal footer btns ── */
//   .inv-btn-save {
//     background: var(--inv-primary) !important;
//     border-color: var(--inv-primary) !important;
//     color: #fff !important;
//     border-radius: var(--inv-radius-full) !important;
//     font-weight: 700 !important;
//     padding: .5rem 1.5rem !important;
//     transition: all .2s !important;
//   }
//   .inv-btn-save:hover { background: var(--inv-primary-dark) !important; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(67,97,238,.35) !important; }
//   .inv-btn-confirm-pay {
//     background: var(--inv-success) !important;
//     border-color: var(--inv-success) !important;
//     color: #fff !important;
//     border-radius: var(--inv-radius-full) !important;
//     font-weight: 700 !important;
//     padding: .5rem 1.5rem !important;
//   }
//   .inv-btn-confirm-pay:hover { filter: brightness(1.06); }
//   .inv-btn-confirm-cancel {
//     background: var(--inv-danger) !important;
//     border-color: var(--inv-danger) !important;
//     color: #fff !important;
//     border-radius: var(--inv-radius-full) !important;
//     font-weight: 700 !important;
//     padding: .5rem 1.5rem !important;
//   }
//   .inv-btn-secondary {
//     background: var(--inv-bg) !important;
//     border: 1.5px solid var(--inv-border) !important;
//     color: var(--inv-text-muted) !important;
//     border-radius: var(--inv-radius-full) !important;
//     font-weight: 600 !important;
//     padding: .5rem 1.4rem !important;
//   }
// `;

// function InjectStyles() {
//   useEffect(() => {
//     const id = "inv-page-styles";
//     if (!document.getElementById(id)) {
//       const style = document.createElement("style");
//       style.id = id;
//       style.textContent = INVOICES_STYLES;
//       document.head.appendChild(style);
//     }
//   }, []);
//   return null;
// }

// // ════════════════════════════════════════════════════════════════
// //  Patient Search GraphQL
// // ════════════════════════════════════════════════════════════════
// const SEARCH_PATIENTS = gql`
//   query SearchPatients($filter: PatientSearchFilterInput) {
//     patients(filter: $filter) {
//       patientID
//       fullName
//       phoneNumber
//     }
//   }
// `;

// interface PatientOption {
//   patientID: number;
//   fullName: string;
//   phoneNumber?: string | null;
// }

// // ════════════════════════════════════════════════════════════════
// //  Patient Search Select
// // ════════════════════════════════════════════════════════════════
// function PatientSearchSelect({ value, onChange }: { value: number; onChange: (id: number, name?: string) => void }) {
//   const [inputVal, setInputVal] = useState("");
//   const [open, setOpen] = useState(false);
//   const [selectedLabel, setSelectedLabel] = useState("");
//   const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//   const wrapperRef = useRef<HTMLDivElement>(null);

//   const [searchPatients, { data, loading }] = useLazyQuery<{ patients: PatientOption[] }>(SEARCH_PATIENTS, { fetchPolicy: "network-only" });

//   useEffect(() => {
//     const handler = (e: MouseEvent) => {
//       if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false);
//     };
//     document.addEventListener("mousedown", handler);
//     return () => document.removeEventListener("mousedown", handler);
//   }, []);

//   const handleInput = (val: string) => {
//     setInputVal(val);
//     setSelectedLabel("");
//     setOpen(true);
//     if (debounceRef.current) clearTimeout(debounceRef.current);
//     if (val.trim().length < 2) return;
//     debounceRef.current = setTimeout(() => {
//       searchPatients({ variables: { filter: { searchTerm: val.trim(), page: 1, pageSize: 10, isActive: true } } });
//     }, 400);
//   };

//   const handleSelect = (p: PatientOption) => {
//     setSelectedLabel(`${p.fullName}${p.phoneNumber ? ` — ${p.phoneNumber}` : ""}`);
//     setInputVal("");
//     setOpen(false);
//     onChange(p.patientID, p.fullName);
//   };

//   const displayVal = selectedLabel || (value ? `ID: ${value}` : "");
//   const patients = data?.patients ?? [];

//   return (
//     <div ref={wrapperRef} style={{ position: "relative" }}>
//       <div className="input-group input-group-sm">
//         <span className="input-group-text" style={{ borderRadius: "var(--inv-radius-sm) 0 0 var(--inv-radius-sm)" }}>
//           <i className="fas fa-user-injured" style={{ color: "var(--inv-primary)" }} />
//         </span>
//         <input
//           className="form-control form-control-sm"
//           placeholder="ابحث باسم المريض أو التليفون..."
//           style={{ borderRadius: "0 var(--inv-radius-sm) var(--inv-radius-sm) 0", borderLeft: "none" }}
//           value={open ? inputVal : displayVal}
//           onFocus={() => { setOpen(true); setInputVal(""); }}
//           onChange={e => handleInput(e.target.value)}
//           autoComplete="off"
//         />
//         {value > 0 && (
//           <button
//             className="btn btn-sm"
//             type="button"
//             style={{ position: "absolute", left: 4, top: "50%", transform: "translateY(-50%)", zIndex: 10, padding: ".15rem .4rem", fontSize: ".7rem", background: "var(--inv-danger-light)", color: "var(--inv-danger)", border: "1px solid #f5b3b6", borderRadius: "var(--inv-radius-xs)" }}
//             onClick={() => { setSelectedLabel(""); setInputVal(""); setOpen(false); onChange(0, ""); }}
//           >
//             <i className="fas fa-times" />
//           </button>
//         )}
//       </div>
//       {open && (
//         <div className="inv-search-dropdown">
//           {loading && <div className="p-2 text-center" style={{ fontSize: ".83rem", color: "var(--inv-text-muted)" }}><span className="spinner-border spinner-border-sm me-1" /> جاري البحث...</div>}
//           {!loading && inputVal.trim().length < 2 && <div className="p-2" style={{ fontSize: ".82rem", color: "var(--inv-text-muted)" }}><i className="fas fa-keyboard me-1" />اكتب حرفين أو أكثر للبحث</div>}
//           {!loading && inputVal.trim().length >= 2 && patients.length === 0 && <div className="p-2" style={{ fontSize: ".82rem", color: "var(--inv-text-muted)" }}><i className="fas fa-search-minus me-1" />لا توجد نتائج</div>}
//           {!loading && patients.map(p => (
//             <div key={p.patientID} className="inv-patient-row" onMouseDown={() => handleSelect(p)}>
//               <div className="pname">{p.fullName}</div>
//               {p.phoneNumber && <div className="pphone"><i className="fas fa-phone-alt me-1" style={{ fontSize: ".68rem" }} />{p.phoneNumber}</div>}
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // ════════════════════════════════════════════════════════════════
// //  Modal Wrapper
// // ════════════════════════════════════════════════════════════════
// function Modal({ show, onClose, children }: { show: boolean; onClose: () => void; children: React.ReactNode }) {
//   if (!show) return null;
//   return (
//     <>
//       <div className="modal-backdrop fade show" onClick={onClose} style={{ zIndex: 1040, backdropFilter: "blur(2px)" }} />
//       <div className="modal fade show d-block inv-modal" tabIndex={-1} style={{ zIndex: 1050 }}>
//         {children}
//       </div>
//     </>
//   );
// }

// // ════════════════════════════════════════════════════════════════
// //  Filter Bar
// // ════════════════════════════════════════════════════════════════
// function FilterBar({ filter, onChange }: { filter: InvoiceFilterInput; onChange: (f: Partial<InvoiceFilterInput>) => void }) {
//   return (
//     <div className="inv-filter-bar">
//       <div className="row g-2 align-items-end">
//         <div className="col-12 col-md-3">
//           <label className="form-label"><i className="fas fa-search me-1" />بحث</label>
//           <div className="input-group input-group-sm">
//             <span className="input-group-text"><i className="fas fa-search" /></span>
//             <input className="form-control" placeholder="اسم أو تليفون..."
//               value={filter.search ?? ""}
//               onChange={e => onChange({ search: e.target.value, page: 1 })} />
//           </div>
//         </div>
//         <div className="col-6 col-md-2">
//           <label className="form-label"><i className="fas fa-calendar-alt me-1" />من</label>
//           <input type="date" className="form-control form-control-sm"
//             value={filter.fromDate?.slice(0, 10) ?? ""}
//             onChange={e => onChange({ fromDate: e.target.value, page: 1 })} />
//         </div>
//         <div className="col-6 col-md-2">
//           <label className="form-label"><i className="fas fa-calendar-alt me-1" />إلى</label>
//           <input type="date" className="form-control form-control-sm"
//             value={filter.toDate?.slice(0, 10) ?? ""}
//             onChange={e => onChange({ toDate: e.target.value, page: 1 })} />
//         </div>
//         <div className="col-6 col-md-2">
//           <label className="form-label"><i className="fas fa-tag me-1" />الحالة</label>
//           <select className="form-select form-select-sm"
//             value={filter.status ?? ""}
//             onChange={e => onChange({ status: e.target.value as InvoiceStatus || undefined, page: 1 })}>
//             <option value="">الكل</option>
//             <option value="Pending">معلقة</option>
//             <option value="Paid">مدفوعة</option>
//             <option value="PartiallyPaid">جزئية</option>
//             <option value="Cancelled">ملغاة</option>
//           </select>
//         </div>
//         <div className="col-6 col-md-2">
//           <label className="form-label"><i className="fas fa-wallet me-1" />طريقة الدفع</label>
//           <select className="form-select form-select-sm"
//             value={filter.paymentMethod ?? ""}
//             onChange={e => onChange({ paymentMethod: e.target.value as PaymentMethod || undefined, page: 1 })}>
//             <option value="">الكل</option>
//             <option value="Cash">كاش</option>
//             <option value="Card">كارت</option>
//             <option value="Transfer">تحويل</option>
//             <option value="Mixed">مختلط</option>
//           </select>
//         </div>
//         <div className="col-12 col-md-1 d-flex align-items-end">
//           <button className="inv-reset-btn btn w-100" title="إعادة تعيين"
//             onClick={() => onChange({ search: undefined, fromDate: undefined, toDate: undefined, status: undefined, paymentMethod: undefined, page: 1 })}>
//             <i className="fas fa-undo" />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ════════════════════════════════════════════════════════════════
// //  Create Invoice Modal
// // ════════════════════════════════════════════════════════════════
// function CreateInvoiceModal({ show, onClose, categories, onCreated }: {
//   show: boolean; onClose: () => void;
//   categories: ServicesByCategoryDto[]; onCreated: () => void;
// }) {
//   const emptyForm: CreateInvoiceInput = {
//     patientID: 0, appointmentID: null, dueDate: null,
//     discountAmount: 0, paymentMethod: "Cash", notes: null,
//     items: [{ serviceID: null, description: "", quantity: 1, unitPrice: 0 }],
//   };
//   const [form, setForm] = useState<CreateInvoiceInput>(emptyForm);
//   const [createInvoice, { loading, error }] = useMutation(CREATE_INVOICE);

//   const updateItem = (i: number, field: string, value: unknown) =>
//     setForm(f => ({ ...f, items: f.items.map((it, idx) => idx === i ? { ...it, [field]: value } : it) }));
//   const addItem = () => setForm(f => ({ ...f, items: [...f.items, { serviceID: null, description: "", quantity: 1, unitPrice: 0 }] }));
//   const removeItem = (i: number) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
//   const total = form.items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);

//   const handleServiceChange = (i: number, sid: number) => {
//     const service = categories.flatMap(c => c.services).find(s => s.serviceID === sid);
//     if (service) {
//       updateItem(i, "serviceID", sid);
//       updateItem(i, "description", service.serviceName);
//       updateItem(i, "unitPrice", service.defaultPrice);
//     }
//   };

//   const submit = async () => {
//     if (!form.patientID) return alert("يجب اختيار مريض");
//     try {
//       await createInvoice({ variables: { input: form } });
//       onCreated();
//       onClose();
//       setForm(emptyForm);
//     } catch { }
//   };

//   const payMethods: PaymentMethod[] = ["Cash", "Card", "Transfer", "Mixed"];
//   const payLabels: Record<PaymentMethod, { label: string; icon: string }> = {
//     Cash: { label: "كاش", icon: "fa-money-bill-wave" },
//     Card: { label: "كارت", icon: "fa-credit-card" },
//     Transfer: { label: "تحويل", icon: "fa-exchange-alt" },
//     Mixed: { label: "مختلط", icon: "fa-layer-group" },
//   };

//   return (
//     <Modal show={show} onClose={onClose}>
//       <div className="modal-dialog modal-xl modal-dialog-scrollable" onClick={e => e.stopPropagation()}>
//         <div className="modal-content">

//           {/* Header */}
//           <div className="inv-modal-header-primary">
//             <div className="d-flex justify-content-between align-items-center">
//               <h5 className="inv-modal-title d-flex align-items-center">
//                 <span className="inv-modal-icon"><i className="fas fa-file-invoice" /></span>
//                 إنشاء فاتورة جديدة
//               </h5>
//               <button type="button" className="btn-close btn-close-white" onClick={onClose} />
//             </div>
//           </div>

//           <div className="modal-body">
//             {error && <ErrorAlert message={error.message} />}

//             {/* Patient & Meta */}
//             <div className="inv-section-box">
//               <div className="inv-section-label">
//                 <i className="fas fa-user-injured" />
//                 بيانات المريض والفاتورة
//               </div>
//               <div className="row g-3">
//                 <div className="col-md-6">
//                   <label className="form-label">المريض *</label>
//                   <PatientSearchSelect value={form.patientID} onChange={(id) => setForm(f => ({ ...f, patientID: id }))} />
//                   {form.patientID > 0 && (
//                     <div style={{ fontSize: ".78rem", color: "var(--inv-success)", fontWeight: 700, marginTop: ".3rem" }}>
//                       <i className="fas fa-check-circle me-1" />تم اختيار المريض (ID: {form.patientID})
//                     </div>
//                   )}
//                 </div>
//                 <div className="col-md-3">
//                   <label className="form-label">خصم (جنيه)</label>
//                   <div className="input-group input-group-sm">
//                     <span className="input-group-text"><i className="fas fa-tag" /></span>
//                     <input type="number" className="form-control form-control-sm" min={0}
//                       value={form.discountAmount}
//                       onChange={e => setForm(f => ({ ...f, discountAmount: +e.target.value }))} />
//                   </div>
//                 </div>
//                 <div className="col-md-3">
//                   <label className="form-label">تاريخ الاستحقاق</label>
//                   <input type="date" className="form-control form-control-sm"
//                     onChange={e => setForm(f => ({ ...f, dueDate: e.target.value ? new Date(e.target.value).toISOString() : null }))} />
//                 </div>
//                 <div className="col-md-5">
//                   <label className="form-label">طريقة الدفع</label>
//                   <div className="d-flex gap-2 flex-wrap">
//                     {payMethods.map(m => (
//                       <button key={m} type="button"
//                         className={`inv-pay-btn btn btn-sm ${form.paymentMethod === m ? "active-method" : ""}`}
//                         onClick={() => setForm(f => ({ ...f, paymentMethod: m }))}>
//                         <i className={`fas ${payLabels[m].icon} me-1`} />{payLabels[m].label}
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//                 <div className="col-md-7">
//                   <label className="form-label">ملاحظات</label>
//                   <input className="form-control form-control-sm" placeholder="ملاحظات اختيارية..."
//                     value={form.notes ?? ""}
//                     onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
//                 </div>
//               </div>
//             </div>

//             {/* Line Items */}
//             <div className="d-flex justify-content-between align-items-center mb-2">
//               <div className="inv-section-label" style={{ flex: 1 }}>
//                 <i className="fas fa-list-alt" />بنود الفاتورة
//               </div>
//               <button className="btn btn-sm inv-btn-save" style={{ marginRight: "1rem", padding: ".35rem 1rem !important" }} onClick={addItem}>
//                 <i className="fas fa-plus me-1" />إضافة بند
//               </button>
//             </div>

//             <div style={{ borderRadius: "var(--inv-radius-sm)", border: "1px solid var(--inv-border)", overflow: "hidden" }}>
//               <table className="inv-items-table">
//                 <thead>
//                   <tr>
//                     <th>الخدمة</th><th>الوصف</th>
//                     <th style={{ width: 90 }}>الكمية</th>
//                     <th style={{ width: 130 }}>السعر</th>
//                     <th style={{ width: 130 }}>الإجمالي</th>
//                     <th style={{ width: 50 }} />
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {form.items.map((item, i) => (
//                     <tr key={i}>
//                       <td>
//                         <select className="form-select form-select-sm"
//                           value={item.serviceID ?? ""}
//                           onChange={e => e.target.value ? handleServiceChange(i, +e.target.value) : updateItem(i, "serviceID", null)}>
//                           <option value="">يدوي</option>
//                           {categories.map(cat => (
//                             <optgroup key={cat.category} label={cat.category}>
//                               {cat.services.map(s => (
//                                 <option key={s.serviceID} value={s.serviceID}>{s.serviceName}</option>
//                               ))}
//                             </optgroup>
//                           ))}
//                         </select>
//                       </td>
//                       <td>
//                         <input className="form-control form-control-sm" placeholder="وصف البند..."
//                           value={item.description}
//                           onChange={e => updateItem(i, "description", e.target.value)} />
//                       </td>
//                       <td>
//                         <input type="number" className="form-control form-control-sm" min={1}
//                           value={item.quantity}
//                           onChange={e => updateItem(i, "quantity", +e.target.value)} />
//                       </td>
//                       <td>
//                         <input type="number" className="form-control form-control-sm" min={0}
//                           value={item.unitPrice}
//                           onChange={e => updateItem(i, "unitPrice", +e.target.value)} />
//                       </td>
//                       <td>
//                         <span className="inv-amount-chip">{fmt(item.quantity * item.unitPrice)}</span>
//                       </td>
//                       <td>
//                         {form.items.length > 1 && (
//                           <button className="btn btn-sm" style={{ padding: ".2rem .5rem", borderRadius: "var(--inv-radius-xs)", background: "var(--inv-danger-light)", color: "var(--inv-danger)", border: "1px solid #f5b3b6" }} onClick={() => removeItem(i)}>
//                             <i className="fas fa-trash" />
//                           </button>
//                         )}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             {/* Summary */}
//             <div className="d-flex justify-content-end mt-3">
//               <div className="inv-total-box">
//                 <div className="inv-total-row">
//                   <span style={{ color: "var(--inv-text-muted)", fontWeight: 600 }}><i className="fas fa-receipt me-2" style={{ color: "var(--inv-primary)" }} />الإجمالي</span>
//                   <strong>{fmt(total)}</strong>
//                 </div>
//                 <div className="inv-total-row">
//                   <span style={{ color: "var(--inv-text-muted)", fontWeight: 600 }}><i className="fas fa-tag me-2" style={{ color: "var(--inv-danger)" }} />الخصم</span>
//                   <strong style={{ color: "var(--inv-danger)" }}>− {fmt(form.discountAmount)}</strong>
//                 </div>
//                 <div className="inv-total-row net">
//                   <span><i className="fas fa-check-circle me-2" />الصافي</span>
//                   <span>{fmt(total - form.discountAmount)}</span>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="modal-footer gap-2">
//             <button className="btn inv-btn-secondary" onClick={onClose}><i className="fas fa-times me-1" />إلغاء</button>
//             <button className="btn inv-btn-save" onClick={submit} disabled={loading}>
//               {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="fas fa-save me-2" />}
//               حفظ الفاتورة
//             </button>
//           </div>
//         </div>
//       </div>
//     </Modal>
//   );
// }

// // ════════════════════════════════════════════════════════════════
// //  Pay Modal
// // ════════════════════════════════════════════════════════════════
// function PayModal({ show, onClose, invoice, onDone }: {
//   show: boolean; onClose: () => void;
//   invoice: InvoiceListDto | null; onDone: () => void;
// }) {
//   const [paid, setPaid] = useState(0);
//   const [method, setMethod] = useState<PaymentMethod>("Cash");
//   const [notes, setNotes] = useState("");
//   const [updatePayment, { loading, error }] = useMutation(UPDATE_INVOICE_PAYMENT);

//   React.useEffect(() => { if (invoice) setPaid(invoice.remainingAmount); }, [invoice]);

//   const submit = async () => {
//     if (!invoice) return;
//     try {
//       await updatePayment({
//         variables: { input: { invoiceID: invoice.invoiceID, paidAmount: paid, paymentMethod: method, notes: notes || null } as UpdateInvoicePaymentInput },
//       });
//       onDone();
//       onClose();
//     } catch { }
//   };

//   const payMethods: PaymentMethod[] = ["Cash", "Card", "Transfer", "Mixed"];
//   const payLabels: Record<PaymentMethod, { label: string; icon: string }> = {
//     Cash: { label: "كاش", icon: "fa-money-bill-wave" },
//     Card: { label: "كارت", icon: "fa-credit-card" },
//     Transfer: { label: "تحويل", icon: "fa-exchange-alt" },
//     Mixed: { label: "مختلط", icon: "fa-layer-group" },
//   };

//   return (
//     <Modal show={show} onClose={onClose}>
//       <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
//         <div className="modal-content">
//           <div className="inv-modal-header-success">
//             <div className="d-flex justify-content-between align-items-center">
//               <h5 className="inv-modal-title d-flex align-items-center">
//                 <span className="inv-modal-icon"><i className="fas fa-money-bill-wave" /></span>
//                 تسجيل دفعة
//               </h5>
//               <button className="btn-close btn-close-white" onClick={onClose} />
//             </div>
//           </div>

//           <div className="modal-body">
//             {error && <ErrorAlert message={error.message} />}
//             {invoice && (
//               <div className="inv-remaining-pill">
//                 <span className="inv-remaining-label"><i className="fas fa-coins me-2" />المبلغ المتبقي</span>
//                 <span className="inv-remaining-value">{fmt(invoice.remainingAmount)}</span>
//               </div>
//             )}
//             <div className="mb-3">
//               <label className="form-label">المبلغ المدفوع</label>
//               <div className="input-group">
//                 <span className="input-group-text"><i className="fas fa-pound-sign" /></span>
//                 <input type="number" className="form-control" min={0} value={paid} onChange={e => setPaid(+e.target.value)} />
//               </div>
//             </div>
//             <div className="mb-3">
//               <label className="form-label">طريقة الدفع</label>
//               <div className="d-flex gap-2 flex-wrap">
//                 {payMethods.map(m => (
//                   <button key={m} type="button"
//                     className={`inv-pay-btn btn btn-sm ${method === m ? "active-method" : ""}`}
//                     onClick={() => setMethod(m)}>
//                     <i className={`fas ${payLabels[m].icon} me-1`} />{payLabels[m].label}
//                   </button>
//                 ))}
//               </div>
//             </div>
//             <div>
//               <label className="form-label">ملاحظات</label>
//               <input className="form-control" placeholder="ملاحظات اختيارية..." value={notes} onChange={e => setNotes(e.target.value)} />
//             </div>
//           </div>

//           <div className="modal-footer gap-2">
//             <button className="btn inv-btn-secondary" onClick={onClose}><i className="fas fa-times me-1" />إلغاء</button>
//             <button className="btn inv-btn-confirm-pay" onClick={submit} disabled={loading}>
//               {loading && <span className="spinner-border spinner-border-sm me-2" />}
//               <i className="fas fa-check me-1" />تأكيد الدفع
//             </button>
//           </div>
//         </div>
//       </div>
//     </Modal>
//   );
// }

// // ════════════════════════════════════════════════════════════════
// //  Confirm Modal
// // ════════════════════════════════════════════════════════════════
// function ConfirmModal({ show, onClose, title, message, onConfirm }: {
//   show: boolean; onClose: () => void;
//   title: string; message: string; onConfirm: () => void;
// }) {
//   return (
//     <Modal show={show} onClose={onClose}>
//       <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 430 }} onClick={e => e.stopPropagation()}>
//         <div className="modal-content">
//           <div className="inv-modal-header-danger">
//             <div className="d-flex justify-content-between align-items-center">
//               <h5 className="inv-modal-title d-flex align-items-center" style={{ color: "var(--inv-danger)" }}>
//                 <span className="inv-modal-icon" style={{ background: "var(--inv-danger-light)" }}>
//                   <i className="fas fa-exclamation-triangle" style={{ color: "var(--inv-danger)" }} />
//                 </span>
//                 {title}
//               </h5>
//               <button className="btn-close" onClick={onClose} />
//             </div>
//           </div>
//           <div className="modal-body" style={{ fontSize: ".92rem", color: "var(--inv-text)", padding: "1.5rem" }}>
//             <p className="mb-0">{message}</p>
//           </div>
//           <div className="modal-footer gap-2">
//             <button className="btn inv-btn-secondary" onClick={onClose}><i className="fas fa-times me-1" />إلغاء</button>
//             <button className="btn inv-btn-confirm-cancel" onClick={() => { onConfirm(); onClose(); }}>
//               <i className="fas fa-trash me-1" />تأكيد الإلغاء
//             </button>
//           </div>
//         </div>
//       </div>
//     </Modal>
//   );
// }

// // ════════════════════════════════════════════════════════════════
// //  InvoicesPage — Main Component
// // ════════════════════════════════════════════════════════════════
// export default function InvoicesPage() {
//   const [filter, setFilter] = useState<InvoiceFilterInput>({ page: 1, pageSize: 15 });
//   const [showCreate, setShowCreate]   = useState(false);
//   const [showPay, setShowPay]         = useState(false);
//   const [showCancel, setShowCancel]   = useState(false);
//   const [selectedInvoice, setSelectedInvoice] = useState<InvoiceListDto | null>(null);
//   const [cancelId, setCancelId]       = useState<number | null>(null);

//   const { data, loading, error, refetch } = useQuery<{
//     invoices: { items: InvoiceListDto[]; totalCount: number; totalPages: number };
//   }>(GET_INVOICES, { variables: { filter } });

//   const { data: catData } = useQuery<{ servicesByCategory: ServicesByCategoryDto[] }>(GET_SERVICES_BY_CATEGORY);
//   const [cancelInvoice] = useMutation(CANCEL_INVOICE);

//   const handleFilter = useCallback((partial: Partial<InvoiceFilterInput>) => setFilter(f => ({ ...f, ...partial })), []);

//   const handleCancel = async () => {
//     if (!cancelId) return;
//     await cancelInvoice({ variables: { input: { invoiceID: cancelId, reason: null } } });
//     refetch();
//   };

//   const invoices = data?.invoices.items ?? [];
//   const totalCount = data?.invoices.totalCount ?? 0;

//   // Quick stats derived from visible data (could also come from a summary query)
//   const paidCount    = invoices.filter(i => i.status === "Paid").length;
//   const pendingCount = invoices.filter(i => i.status === "Pending" || i.status === "PartiallyPaid").length;
//   const cancelCount  = invoices.filter(i => i.status === "Cancelled").length;

//   return (
//     <div className="inv-page container-fluid py-3 px-3 px-md-4">
//       <InjectStyles />

//       {/* ── Page Header ── */}
//       <div className="inv-page-header">
//         <div className="d-flex justify-content-between align-items-center position-relative" style={{ zIndex: 1 }}>
//           <div>
//             <h1 className="page-title">
//               <i className="fas fa-file-invoice-dollar me-2" />
//               الفواتير
//             </h1>
//             <p className="page-subtitle">
//               <i className="fas fa-layer-group me-1" />
//               إجمالي {totalCount} فاتورة في النظام
//             </p>
//           </div>
//           <button className="btn inv-btn-new" onClick={() => setShowCreate(true)}>
//             <i className="fas fa-plus" />
//             فاتورة جديدة
//           </button>
//         </div>
//       </div>

//       {/* ── Stats Bar ── */}
//       <div className="inv-stats-bar">
//         <div className="inv-stat-card">
//           <div className="inv-stat-icon stat-icon-primary"><i className="fas fa-file-invoice" /></div>
//           <div className="stat-label">إجمالي</div>
//           <div className="stat-value">{totalCount}</div>
//         </div>
//         <div className="inv-stat-card">
//           <div className="inv-stat-icon stat-icon-success"><i className="fas fa-check-circle" /></div>
//           <div className="stat-label">مدفوعة</div>
//           <div className="stat-value" style={{ color: "var(--inv-success)" }}>{paidCount}</div>
//         </div>
//         <div className="inv-stat-card">
//           <div className="inv-stat-icon stat-icon-warning"><i className="fas fa-clock" /></div>
//           <div className="stat-label">معلقة / جزئية</div>
//           <div className="stat-value" style={{ color: "var(--inv-warning)" }}>{pendingCount}</div>
//         </div>
//         <div className="inv-stat-card">
//           <div className="inv-stat-icon stat-icon-danger"><i className="fas fa-ban" /></div>
//           <div className="stat-label">ملغاة</div>
//           <div className="stat-value" style={{ color: "var(--inv-danger)" }}>{cancelCount}</div>
//         </div>
//       </div>

//       {/* ── Filter Bar ── */}
//       <FilterBar filter={filter} onChange={handleFilter} />
//       {error && <ErrorAlert message={error.message} />}

//       {/* ── Table Card ── */}
//       <div className="inv-table-card">
//         <div className="table-responsive">
//           <table className="inv-table">
//             <thead>
//               <tr>
//                 <th style={{ width: 70 }}>#</th>
//                 <th>المريض</th>
//                 <th>التليفون</th>
//                 <th>التاريخ</th>
//                 <th>الإجمالي</th>
//                 <th>المدفوع</th>
//                 <th>المتبقي</th>
//                 <th>الحالة</th>
//                 <th>الدفع</th>
//                 <th style={{ width: 70 }}>بنود</th>
//                 <th style={{ width: 115 }}>إجراءات</th>
//               </tr>
//             </thead>
//             <tbody>
//               {loading ? (
//                 <LoadingRows cols={11} />
//               ) : !invoices.length ? (
//                 <tr><td colSpan={11}><EmptyState message="لا توجد فواتير تطابق البحث" icon="fa-file-invoice" /></td></tr>
//               ) : invoices.map((inv, idx) => (
//                 <tr key={inv.invoiceID}
//                   className={`inv-row-anim ${inv.status === "Cancelled" ? "inv-row-cancelled" : ""}`}
//                   style={{ animationDelay: `${idx * 0.03}s` }}>

//                   {/* ID */}
//                   <td><span className="inv-id-badge">#{inv.invoiceID}</span></td>

//                   {/* Patient */}
//                   <td>
//                     <div className="d-flex align-items-center gap-2">
//                       <span className="inv-patient-avatar">{inv.patientName?.charAt(0) ?? "؟"}</span>
//                       <span className="inv-patient-name">{inv.patientName}</span>
//                     </div>
//                   </td>

//                   {/* Phone */}
//                   <td>
//                     {inv.phoneNumber
//                       ? <span style={{ direction: "ltr", display: "inline-block", color: "var(--inv-text-muted)", fontSize: ".83rem" }}>
//                           <i className="fas fa-phone-alt me-1" style={{ fontSize: ".68rem" }} />{inv.phoneNumber}
//                         </span>
//                       : <span style={{ color: "var(--inv-text-light)" }}>—</span>}
//                   </td>

//                   {/* Date */}
//                   <td style={{ fontSize: ".82rem", color: "var(--inv-text-muted)" }}>
//                     <i className="fas fa-calendar-alt me-1" style={{ color: "var(--inv-primary)", fontSize: ".72rem" }} />
//                     {fmtDate(inv.invoiceDate)}
//                   </td>

//                   {/* Amounts */}
//                   <td className="inv-amount-total">{fmt(inv.totalAmount)}</td>
//                   <td className="inv-amount-paid">{fmt(inv.paidAmount)}</td>
//                   <td className={inv.remainingAmount > 0 ? "inv-amount-remaining" : "inv-amount-zero"}>{fmt(inv.remainingAmount)}</td>

//                   {/* Badges */}
//                   <td><StatusBadge status={inv.status} /></td>
//                   <td><PaymentMethodBadge method={inv.paymentMethod} /></td>

//                   {/* Items count */}
//                   <td>
//                     <span className="inv-items-badge">
//                       <i className="fas fa-list" style={{ fontSize: ".65rem" }} />{inv.itemsCount}
//                     </span>
//                   </td>

//                   {/* Actions */}
//                   <td>
//                     <div className="d-flex gap-1" style={{ flexWrap: "nowrap" }}>
//                       {(inv.status === "Pending" || inv.status === "PartiallyPaid") && (
//                         <button className="inv-action-btn btn inv-action-pay" title="تسجيل دفعة"
//                           onClick={() => { setSelectedInvoice(inv); setShowPay(true); }}>
//                           <i className="fas fa-money-bill" />
//                         </button>
//                       )}
//                       <a className="inv-action-btn btn inv-action-view" title="عرض التفاصيل"
//                         href={`/billing/invoices/${inv.invoiceID}`}>
//                         <i className="fas fa-eye" />
//                       </a>
//                       {inv.status !== "Cancelled" && inv.status !== "Paid" && (
//                         <button className="inv-action-btn btn inv-action-cancel" title="إلغاء الفاتورة"
//                           onClick={() => { setCancelId(inv.invoiceID); setShowCancel(true); }}>
//                           <i className="fas fa-times" />
//                         </button>
//                       )}
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>

//         {/* Pagination */}
//         <div className="inv-pagination-bar">
//           <Pagination
//             page={filter.page}
//             totalPages={data?.invoices.totalPages ?? 1}
//             onPage={p => handleFilter({ page: p })}
//           />
//         </div>
//       </div>

//       {/* Modals */}
//       <CreateInvoiceModal
//         show={showCreate}
//         onClose={() => setShowCreate(false)}
//         categories={catData?.servicesByCategory ?? []}
//         onCreated={() => refetch()}
//       />
//       <PayModal
//         show={showPay}
//         onClose={() => setShowPay(false)}
//         invoice={selectedInvoice}
//         onDone={() => refetch()}
//       />
//       <ConfirmModal
//         show={showCancel}
//         onClose={() => setShowCancel(false)}
//         title="إلغاء الفاتورة"
//         message="هل أنت متأكد من إلغاء هذه الفاتورة؟ لا يمكن التراجع عن هذا الإجراء."
//         onConfirm={handleCancel}
//       />
//     </div>
//   );
// }
import React, { useState, useCallback, useRef, useEffect } from "react";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
import { InvoiceFilterInput, InvoiceStatus, PaymentMethod, ServicesByCategoryDto, CreateInvoiceInput, InvoiceListDto, UpdateInvoicePaymentInput, InvoiceDetailDto } from "./Billing";
import { ErrorAlert, fmt, LoadingRows, EmptyState, fmtDate, StatusBadge, PaymentMethodBadge, Pagination } from "./Index";
import { CREATE_INVOICE, UPDATE_INVOICE_PAYMENT, GET_INVOICES, GET_SERVICES_BY_CATEGORY, CANCEL_INVOICE, GET_INVOICE_BY_ID } from "./Operations";
import { gql } from "@apollo/client";

// ════════════════════════════════════════════════════════════════
//  CSS Styles (inject once)
// ════════════════════════════════════════════════════════════════
const INVOICES_STYLES = `
  /* ── Base & Variables ── */
  :root {
    --inv-primary:       #4361ee;
    --inv-primary-dark:  #2d46c7;
    --inv-primary-light: #eef0fd;
    --inv-primary-mid:   #c8cefc;
    --inv-success:       #0ead69;
    --inv-success-light: #e6f9f1;
    --inv-danger:        #e63946;
    --inv-danger-light:  #fde8e9;
    --inv-warning:       #f4a261;
    --inv-warning-light: #fef3e8;
    --inv-text:          #1a1d2e;
    --inv-text-muted:    #6b7280;
    --inv-text-light:    #9ca3af;
    --inv-bg:            #f5f6fa;
    --inv-surface:       #ffffff;
    --inv-border:        #e8eaf0;
    --inv-border-light:  #f0f2f8;
    --inv-radius-xs:     6px;
    --inv-radius-sm:     10px;
    --inv-radius-md:     14px;
    --inv-radius-lg:     20px;
    --inv-radius-full:   999px;
    --inv-shadow-sm:     0 1px 4px rgba(67,97,238,.06);
    --inv-shadow-md:     0 4px 16px rgba(67,97,238,.1);
    --inv-shadow-lg:     0 8px 32px rgba(67,97,238,.14);
  }

  /* ── Page Wrapper ── */
  .inv-page { background: var(--inv-bg); min-height: 100vh; font-family: 'Tajawal', 'Cairo', 'Segoe UI', sans-serif; direction: rtl; }

  /* ── Page Header ── */
  .inv-page-header {
    background: linear-gradient(135deg, #2d46c7 0%, var(--inv-primary) 50%, #7b8ef7 100%);
    border-radius: var(--inv-radius-lg);
    padding: 1.5rem 2rem;
    margin-bottom: 1.5rem;
    position: relative;
    overflow: hidden;
    box-shadow: var(--inv-shadow-lg);
  }
  .inv-page-header::before {
    content: '';
    position: absolute;
    top: -60px; left: -60px;
    width: 220px; height: 220px;
    border-radius: 50%;
    background: rgba(255,255,255,.07);
    pointer-events: none;
  }
  .inv-page-header::after {
    content: '';
    position: absolute;
    bottom: -40px; right: 80px;
    width: 160px; height: 160px;
    border-radius: 50%;
    background: rgba(255,255,255,.05);
    pointer-events: none;
  }
  .inv-page-header .page-title {
    font-size: 1.6rem;
    font-weight: 800;
    color: #fff;
    margin: 0 0 .25rem;
    letter-spacing: -.3px;
  }
  .inv-page-header .page-subtitle {
    font-size: .88rem;
    color: rgba(255,255,255,.7);
    margin: 0;
  }
  .inv-btn-new {
    background: rgba(255,255,255,.15) !important;
    backdrop-filter: blur(8px);
    border: 1.5px solid rgba(255,255,255,.35) !important;
    color: #fff !important;
    font-weight: 700;
    border-radius: var(--inv-radius-full) !important;
    padding: .55rem 1.4rem !important;
    font-size: .9rem;
    transition: all .2s ease;
    white-space: nowrap;
  }
  .inv-btn-new:hover {
    background: rgba(255,255,255,.25) !important;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0,0,0,.15);
    color: #fff !important;
  }
  .inv-btn-new i { margin-left: .4rem; }

  /* ── Stats Bar ── */
  .inv-stats-bar {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 1rem;
    margin-bottom: 1.25rem;
  }
  .inv-stat-card {
    background: var(--inv-surface);
    border-radius: var(--inv-radius-md);
    border: 1px solid var(--inv-border);
    padding: 1rem 1.1rem;
    box-shadow: var(--inv-shadow-sm);
    transition: all .2s ease;
  }
  .inv-stat-card:hover { box-shadow: var(--inv-shadow-md); transform: translateY(-2px); }
  .inv-stat-card .stat-label { font-size: .75rem; color: var(--inv-text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: .5px; margin-bottom: .35rem; }
  .inv-stat-card .stat-value { font-size: 1.4rem; font-weight: 800; color: var(--inv-text); line-height: 1.1; }
  .inv-stat-card .stat-icon {
    width: 38px; height: 38px; border-radius: var(--inv-radius-sm);
    display: flex; align-items: center; justify-content: center; font-size: 1rem;
    margin-bottom: .6rem;
  }
  .stat-icon-primary { background: var(--inv-primary-light); color: var(--inv-primary); }
  .stat-icon-success { background: var(--inv-success-light); color: var(--inv-success); }
  .stat-icon-warning { background: var(--inv-warning-light); color: var(--inv-warning); }
  .stat-icon-danger  { background: var(--inv-danger-light);  color: var(--inv-danger); }

  /* ── Filter Bar ── */
  .inv-filter-bar {
    background: var(--inv-surface);
    border-radius: var(--inv-radius-md);
    border: 1px solid var(--inv-border);
    padding: 1.1rem 1.4rem;
    margin-bottom: 1.25rem;
    box-shadow: var(--inv-shadow-sm);
  }
  .inv-filter-bar .form-label {
    font-size: .75rem;
    font-weight: 700;
    color: var(--inv-text-muted);
    text-transform: uppercase;
    letter-spacing: .4px;
    margin-bottom: .35rem;
  }
  .inv-filter-bar .form-control,
  .inv-filter-bar .form-select {
    border-radius: var(--inv-radius-sm) !important;
    border: 1.5px solid var(--inv-border) !important;
    font-size: .85rem;
    background: var(--inv-bg) !important;
    color: var(--inv-text) !important;
    transition: border-color .15s;
  }
  .inv-filter-bar .form-control:focus,
  .inv-filter-bar .form-select:focus {
    border-color: var(--inv-primary) !important;
    box-shadow: 0 0 0 3px rgba(67,97,238,.1) !important;
    background: #fff !important;
  }
  .inv-filter-bar .input-group-text {
    background: var(--inv-bg) !important;
    border: 1.5px solid var(--inv-border) !important;
    color: var(--inv-primary) !important;
    border-radius: var(--inv-radius-sm) 0 0 var(--inv-radius-sm) !important;
  }

  /* ── Table Card ── */
  .inv-table-card {
    background: var(--inv-surface);
    border-radius: var(--inv-radius-md);
    border: 1px solid var(--inv-border);
    box-shadow: var(--inv-shadow-sm);
    overflow: hidden;
  }

  /* ── Table ── */
  .inv-table { width: 100%; border-collapse: collapse; font-size: .86rem; }
  .inv-table thead tr {
    background: var(--inv-bg);
    border-bottom: 2px solid var(--inv-border);
  }
  .inv-table thead th {
    padding: .85rem 1rem;
    font-weight: 700;
    font-size: .72rem;
    text-transform: uppercase;
    letter-spacing: .6px;
    color: var(--inv-text-muted);
    white-space: nowrap;
  }
  .inv-table tbody tr {
    border-bottom: 1px solid var(--inv-border-light);
    transition: background .12s;
  }
  .inv-table tbody tr:hover { background: #f8f9ff; }
  .inv-table tbody tr:last-child { border-bottom: none; }
  .inv-table tbody td { padding: .85rem 1rem; vertical-align: middle; }

  /* ── Patient Avatar ── */
  .inv-patient-avatar {
    width: 34px; height: 34px; border-radius: 50%;
    background: var(--inv-primary-light);
    color: var(--inv-primary);
    display: inline-flex; align-items: center; justify-content: center;
    font-size: .75rem; font-weight: 800;
    flex-shrink: 0;
  }
  .inv-patient-name { font-weight: 700; font-size: .88rem; color: var(--inv-text); }

  /* ── Invoice ID Badge ── */
  .inv-id-badge {
    display: inline-block;
    background: var(--inv-primary-light);
    color: var(--inv-primary-dark);
    border-radius: var(--inv-radius-xs);
    padding: .15rem .55rem;
    font-size: .74rem;
    font-weight: 800;
    letter-spacing: .3px;
  }

  /* ── Amount Cells ── */
  .inv-amount-total { font-weight: 800; color: var(--inv-text); }
  .inv-amount-paid  { font-weight: 700; color: var(--inv-success); }
  .inv-amount-remaining { font-weight: 700; color: var(--inv-warning); }
  .inv-amount-zero  { color: var(--inv-success); }

  /* ── Item Count ── */
  .inv-items-badge {
    display: inline-flex; align-items: center; gap: .3rem;
    background: var(--inv-bg); border: 1px solid var(--inv-border);
    border-radius: var(--inv-radius-full); padding: .18rem .65rem;
    font-size: .75rem; font-weight: 700; color: var(--inv-text-muted);
  }

  /* ── Action Buttons ── */
  .inv-action-btn {
    width: 30px; height: 30px; border-radius: var(--inv-radius-xs) !important;
    display: inline-flex !important; align-items: center; justify-content: center;
    font-size: .75rem; padding: 0 !important; border-width: 1.5px !important;
    transition: all .15s !important;
  }
  .inv-action-btn:hover { transform: translateY(-1px); box-shadow: 0 2px 8px rgba(0,0,0,.12); }
  .inv-action-pay  { background: var(--inv-success) !important; border-color: var(--inv-success) !important; color: #fff !important; }
  .inv-action-view { background: var(--inv-primary-light) !important; border-color: var(--inv-primary-mid) !important; color: var(--inv-primary) !important; }
  .inv-action-cancel { background: var(--inv-danger-light) !important; border-color: #f5b3b6 !important; color: var(--inv-danger) !important; }

  /* ── Row Cancelled ── */
  .inv-row-cancelled { opacity: .5; }

  /* ── Pagination Area ── */
  .inv-pagination-bar {
    padding: .85rem 1.4rem;
    border-top: 1px solid var(--inv-border-light);
    background: var(--inv-bg);
  }

  /* ── Modal Overrides ── */
  .inv-modal .modal-content { border-radius: var(--inv-radius-lg) !important; border: none; overflow: hidden; box-shadow: 0 16px 48px rgba(0,0,0,.18) !important; }
  .inv-modal-header-primary { background: linear-gradient(135deg, var(--inv-primary-dark) 0%, var(--inv-primary) 100%); color: #fff; padding: 1.2rem 1.5rem; }
  .inv-modal-header-success  { background: linear-gradient(135deg, #0a8850 0%, var(--inv-success) 100%); color: #fff; padding: 1.2rem 1.5rem; }
  .inv-modal-header-danger   { background: #fff5f5; border-bottom: 1px solid #f5c0c2; padding: 1.2rem 1.5rem; }
  .inv-modal-icon {
    display: inline-flex; align-items: center; justify-content: center;
    width: 34px; height: 34px; border-radius: var(--inv-radius-sm);
    background: rgba(255,255,255,.15); margin-left: .6rem;
    font-size: .95rem;
  }
  .inv-modal-title { font-weight: 800; font-size: 1.05rem; margin: 0; }
  .inv-modal .modal-body { padding: 1.5rem; }
  .inv-modal .modal-footer { padding: .9rem 1.5rem; border-top: 1px solid var(--inv-border-light); }

  /* ── Form Section Box ── */
  .inv-section-box {
    background: var(--inv-primary-light);
    border-radius: var(--inv-radius-sm);
    border: 1px solid var(--inv-primary-mid);
    padding: 1.1rem 1.25rem;
    margin-bottom: 1.25rem;
  }
  .inv-section-label {
    font-size: .72rem; font-weight: 800;
    color: var(--inv-primary); text-transform: uppercase;
    letter-spacing: .6px; margin-bottom: .9rem;
    display: flex; align-items: center; gap: .4rem;
  }
  .inv-section-label::after {
    content: ''; flex: 1; height: 1px;
    background: var(--inv-primary-mid);
  }

  /* ── Line Items Table ── */
  .inv-items-table { width: 100%; border-collapse: collapse; font-size: .85rem; }
  .inv-items-table thead tr { background: var(--inv-bg); border-radius: var(--inv-radius-sm) var(--inv-radius-sm) 0 0; }
  .inv-items-table thead th { padding: .6rem .85rem; font-weight: 700; font-size: .72rem; text-transform: uppercase; letter-spacing: .4px; color: var(--inv-text-muted); border-bottom: 1px solid var(--inv-border); }
  .inv-items-table tbody td { padding: .5rem .85rem; border-bottom: 1px solid var(--inv-border-light); vertical-align: middle; }
  .inv-items-table tbody tr:last-child td { border-bottom: none; }

  /* ── Total Box ── */
  .inv-total-box {
    background: linear-gradient(135deg, var(--inv-primary-light) 0%, #fff 100%);
    border-radius: var(--inv-radius-sm);
    border: 1px solid var(--inv-primary-mid);
    padding: 1rem 1.25rem;
    min-width: 240px;
  }
  .inv-total-row { display: flex; justify-content: space-between; align-items: center; padding: .35rem 0; font-size: .88rem; }
  .inv-total-row.net {
    border-top: 2px solid var(--inv-primary-mid);
    margin-top: .4rem; padding-top: .65rem;
    font-size: 1rem; font-weight: 800; color: var(--inv-primary);
  }

  /* ── Payment Method Buttons ── */
  .inv-pay-btn {
    border-radius: var(--inv-radius-full) !important;
    font-size: .8rem !important;
    padding: .35rem 1rem !important;
    font-weight: 600 !important;
    border-width: 1.5px !important;
    transition: all .15s !important;
  }
  .inv-pay-btn.active-method {
    background: var(--inv-primary) !important;
    border-color: var(--inv-primary) !important;
    color: #fff !important;
    box-shadow: 0 2px 8px rgba(67,97,238,.3);
  }
  .inv-pay-btn:not(.active-method) {
    background: #fff !important;
    border-color: var(--inv-border) !important;
    color: var(--inv-text-muted) !important;
  }
  .inv-pay-btn:hover:not(.active-method) { border-color: var(--inv-primary) !important; color: var(--inv-primary) !important; }

  /* ── Remaining Amount Pill ── */
  .inv-remaining-pill {
    background: var(--inv-success-light);
    border: 1px solid #9fe5c8;
    border-radius: var(--inv-radius-sm);
    padding: .85rem 1.1rem;
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 1.25rem;
  }
  .inv-remaining-label { font-weight: 700; color: var(--inv-success); font-size: .86rem; }
  .inv-remaining-value { font-size: 1.35rem; font-weight: 800; color: var(--inv-success); }

  /* ── Patient Search Dropdown ── */
  .inv-search-dropdown {
    position: absolute; top: calc(100% + 4px); left: 0; right: 0;
    z-index: 2000; background: var(--inv-surface);
    border: 1px solid var(--inv-border);
    border-radius: var(--inv-radius-sm);
    box-shadow: var(--inv-shadow-lg);
    max-height: 280px; overflow-y: auto;
  }
  .inv-patient-row {
    padding: .55rem .9rem; cursor: pointer;
    border-bottom: 1px solid var(--inv-border-light);
    transition: background .1s;
  }
  .inv-patient-row:hover { background: var(--inv-primary-light); }
  .inv-patient-row:last-child { border-bottom: none; }
  .inv-patient-row .pname { font-weight: 700; font-size: .88rem; color: var(--inv-text); }
  .inv-patient-row .pphone { font-size: .76rem; color: var(--inv-text-muted); direction: ltr; }

  /* ── Form controls inside modals ── */
  .inv-modal .form-control,
  .inv-modal .form-select {
    border-radius: var(--inv-radius-sm) !important;
    border: 1.5px solid var(--inv-border) !important;
    font-size: .88rem;
    background: var(--inv-bg) !important;
    transition: border-color .15s, box-shadow .15s;
  }
  .inv-modal .form-control:focus,
  .inv-modal .form-select:focus {
    border-color: var(--inv-primary) !important;
    box-shadow: 0 0 0 3px rgba(67,97,238,.1) !important;
    background: #fff !important;
  }
  .inv-modal .form-label {
    font-size: .78rem; font-weight: 700;
    color: var(--inv-text-muted); text-transform: uppercase;
    letter-spacing: .4px; margin-bottom: .3rem;
  }
  .inv-modal .input-group-text {
    background: var(--inv-bg) !important;
    border: 1.5px solid var(--inv-border) !important;
    color: var(--inv-primary) !important;
  }

  /* ── Amount chip ── */
  .inv-amount-chip {
    display: inline-block;
    background: var(--inv-primary-light);
    color: var(--inv-primary-dark);
    border-radius: var(--inv-radius-xs);
    padding: .2rem .65rem;
    font-weight: 800; font-size: .86rem;
  }

  /* ── Fade in animation ── */
  @keyframes inv-fadeIn { from { opacity:0; transform: translateY(6px); } to { opacity:1; transform:none; } }
  .inv-row-anim { animation: inv-fadeIn .25s ease both; }

  /* ── Reset button ── */
  .inv-reset-btn {
    border-radius: var(--inv-radius-sm) !important;
    border: 1.5px solid var(--inv-border) !important;
    background: var(--inv-bg) !important;
    color: var(--inv-text-muted) !important;
    font-size: .82rem; padding: .42rem .7rem !important;
    transition: all .15s !important;
  }
  .inv-reset-btn:hover { border-color: var(--inv-primary) !important; color: var(--inv-primary) !important; }

  /* ── Modal footer btns ── */
  .inv-btn-save {
    background: var(--inv-primary) !important;
    border-color: var(--inv-primary) !important;
    color: #fff !important;
    border-radius: var(--inv-radius-full) !important;
    font-weight: 700 !important;
    padding: .5rem 1.5rem !important;
    transition: all .2s !important;
  }
  .inv-btn-save:hover { background: var(--inv-primary-dark) !important; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(67,97,238,.35) !important; }
  .inv-btn-confirm-pay {
    background: var(--inv-success) !important;
    border-color: var(--inv-success) !important;
    color: #fff !important;
    border-radius: var(--inv-radius-full) !important;
    font-weight: 700 !important;
    padding: .5rem 1.5rem !important;
  }
  .inv-btn-confirm-pay:hover { filter: brightness(1.06); }
  .inv-btn-confirm-cancel {
    background: var(--inv-danger) !important;
    border-color: var(--inv-danger) !important;
    color: #fff !important;
    border-radius: var(--inv-radius-full) !important;
    font-weight: 700 !important;
    padding: .5rem 1.5rem !important;
  }
  .inv-btn-secondary {
    background: var(--inv-bg) !important;
    border: 1.5px solid var(--inv-border) !important;
    color: var(--inv-text-muted) !important;
    border-radius: var(--inv-radius-full) !important;
    font-weight: 600 !important;
    padding: .5rem 1.4rem !important;
  }
`;

function InjectStyles() {
  useEffect(() => {
    const id = "inv-page-styles";
    if (!document.getElementById(id)) {
      const style = document.createElement("style");
      style.id = id;
      style.textContent = INVOICES_STYLES;
      document.head.appendChild(style);
    }
  }, []);
  return null;
}

// ════════════════════════════════════════════════════════════════
//  Patient Search GraphQL
// ════════════════════════════════════════════════════════════════
const SEARCH_PATIENTS = gql`
  query SearchPatients($filter: PatientSearchFilterInput) {
    patients(filter: $filter) {
      patientID
      fullName
      phoneNumber
    }
  }
`;

interface PatientOption {
  patientID: number;
  fullName: string;
  phoneNumber?: string | null;
}

// ════════════════════════════════════════════════════════════════
//  Patient Search Select
// ════════════════════════════════════════════════════════════════
function PatientSearchSelect({ value, onChange }: { value: number; onChange: (id: number, name?: string) => void }) {
  const [inputVal, setInputVal] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [searchPatients, { data, loading }] = useLazyQuery<{ patients: PatientOption[] }>(SEARCH_PATIENTS, { fetchPolicy: "network-only" });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleInput = (val: string) => {
    setInputVal(val);
    setSelectedLabel("");
    setOpen(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length < 2) return;
    debounceRef.current = setTimeout(() => {
      searchPatients({ variables: { filter: { searchTerm: val.trim(), page: 1, pageSize: 10, isActive: true } } });
    }, 400);
  };

  const handleSelect = (p: PatientOption) => {
    setSelectedLabel(`${p.fullName}${p.phoneNumber ? ` — ${p.phoneNumber}` : ""}`);
    setInputVal("");
    setOpen(false);
    onChange(p.patientID, p.fullName);
  };

  const displayVal = selectedLabel || (value ? `ID: ${value}` : "");
  const patients = data?.patients ?? [];

  return (
    <div ref={wrapperRef} style={{ position: "relative" }}>
      <div className="input-group input-group-sm">
        <span className="input-group-text" style={{ borderRadius: "var(--inv-radius-sm) 0 0 var(--inv-radius-sm)" }}>
          <i className="fas fa-user-injured" style={{ color: "var(--inv-primary)" }} />
        </span>
        <input
          className="form-control form-control-sm"
          placeholder="ابحث باسم المريض أو التليفون..."
          style={{ borderRadius: "0 var(--inv-radius-sm) var(--inv-radius-sm) 0", borderLeft: "none" }}
          value={open ? inputVal : displayVal}
          onFocus={() => { setOpen(true); setInputVal(""); }}
          onChange={e => handleInput(e.target.value)}
          autoComplete="off"
        />
        {value > 0 && (
          <button
            className="btn btn-sm"
            type="button"
            style={{ position: "absolute", left: 4, top: "50%", transform: "translateY(-50%)", zIndex: 10, padding: ".15rem .4rem", fontSize: ".7rem", background: "var(--inv-danger-light)", color: "var(--inv-danger)", border: "1px solid #f5b3b6", borderRadius: "var(--inv-radius-xs)" }}
            onClick={() => { setSelectedLabel(""); setInputVal(""); setOpen(false); onChange(0, ""); }}
          >
            <i className="fas fa-times" />
          </button>
        )}
      </div>
      {open && (
        <div className="inv-search-dropdown">
          {loading && <div className="p-2 text-center" style={{ fontSize: ".83rem", color: "var(--inv-text-muted)" }}><span className="spinner-border spinner-border-sm me-1" /> جاري البحث...</div>}
          {!loading && inputVal.trim().length < 2 && <div className="p-2" style={{ fontSize: ".82rem", color: "var(--inv-text-muted)" }}><i className="fas fa-keyboard me-1" />اكتب حرفين أو أكثر للبحث</div>}
          {!loading && inputVal.trim().length >= 2 && patients.length === 0 && <div className="p-2" style={{ fontSize: ".82rem", color: "var(--inv-text-muted)" }}><i className="fas fa-search-minus me-1" />لا توجد نتائج</div>}
          {!loading && patients.map(p => (
            <div key={p.patientID} className="inv-patient-row" onMouseDown={() => handleSelect(p)}>
              <div className="pname">{p.fullName}</div>
              {p.phoneNumber && <div className="pphone"><i className="fas fa-phone-alt me-1" style={{ fontSize: ".68rem" }} />{p.phoneNumber}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  Modal Wrapper
// ════════════════════════════════════════════════════════════════
function Modal({ show, onClose, children }: { show: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!show) return null;
  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} style={{ zIndex: 1040, backdropFilter: "blur(2px)" }} />
      <div className="modal fade show d-block inv-modal" tabIndex={-1} style={{ zIndex: 1050 }}>
        {children}
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════
//  Filter Bar
// ════════════════════════════════════════════════════════════════
function FilterBar({ filter, onChange }: { filter: InvoiceFilterInput; onChange: (f: Partial<InvoiceFilterInput>) => void }) {
  return (
    <div className="inv-filter-bar">
      <div className="row g-2 align-items-end">
        <div className="col-12 col-md-3">
          <label className="form-label"><i className="fas fa-search me-1" />بحث</label>
          <div className="input-group input-group-sm">
            <span className="input-group-text"><i className="fas fa-search" /></span>
            <input className="form-control" placeholder="اسم أو تليفون..."
              value={filter.search ?? ""}
              onChange={e => onChange({ search: e.target.value, page: 1 })} />
          </div>
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label"><i className="fas fa-calendar-alt me-1" />من</label>
          <input type="date" className="form-control form-control-sm"
            value={filter.fromDate?.slice(0, 10) ?? ""}
            onChange={e => onChange({ fromDate: e.target.value, page: 1 })} />
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label"><i className="fas fa-calendar-alt me-1" />إلى</label>
          <input type="date" className="form-control form-control-sm"
            value={filter.toDate?.slice(0, 10) ?? ""}
            onChange={e => onChange({ toDate: e.target.value, page: 1 })} />
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label"><i className="fas fa-tag me-1" />الحالة</label>
          <select className="form-select form-select-sm"
            value={filter.status ?? ""}
            onChange={e => onChange({ status: e.target.value as InvoiceStatus || undefined, page: 1 })}>
            <option value="">الكل</option>
            <option value="Pending">معلقة</option>
            <option value="Paid">مدفوعة</option>
            <option value="PartiallyPaid">جزئية</option>
            <option value="Cancelled">ملغاة</option>
          </select>
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label"><i className="fas fa-wallet me-1" />طريقة الدفع</label>
          <select className="form-select form-select-sm"
            value={filter.paymentMethod ?? ""}
            onChange={e => onChange({ paymentMethod: e.target.value as PaymentMethod || undefined, page: 1 })}>
            <option value="">الكل</option>
            <option value="Cash">كاش</option>
            <option value="Card">كارت</option>
            <option value="Transfer">تحويل</option>
            <option value="Mixed">مختلط</option>
          </select>
        </div>
        <div className="col-12 col-md-1 d-flex align-items-end">
          <button className="inv-reset-btn btn w-100" title="إعادة تعيين"
            onClick={() => onChange({ search: undefined, fromDate: undefined, toDate: undefined, status: undefined, paymentMethod: undefined, page: 1 })}>
            <i className="fas fa-undo" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  Create Invoice Modal
// ════════════════════════════════════════════════════════════════
function CreateInvoiceModal({ show, onClose, categories, onCreated }: {
  show: boolean; onClose: () => void;
  categories: ServicesByCategoryDto[]; onCreated: () => void;
}) {
  const emptyForm: CreateInvoiceInput = {
    patientID: 0, appointmentID: null, dueDate: null,
    discountAmount: 0, paymentMethod: "Cash", notes: null,
    items: [{ serviceID: null, description: "", quantity: 1, unitPrice: 0 }],
  };
  const [form, setForm] = useState<CreateInvoiceInput>(emptyForm);
  const [createInvoice, { loading, error }] = useMutation(CREATE_INVOICE);

  const updateItem = (i: number, field: string, value: unknown) =>
    setForm(f => ({ ...f, items: f.items.map((it, idx) => idx === i ? { ...it, [field]: value } : it) }));
  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { serviceID: null, description: "", quantity: 1, unitPrice: 0 }] }));
  const removeItem = (i: number) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  const total = form.items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);

  const handleServiceChange = (i: number, sid: number) => {
    const service = categories.flatMap(c => c.services).find(s => s.serviceID === sid);
    if (service) {
      updateItem(i, "serviceID", sid);
      updateItem(i, "description", service.serviceName);
      updateItem(i, "unitPrice", service.defaultPrice);
    }
  };

  const submit = async () => {
    if (!form.patientID) return alert("يجب اختيار مريض");
    try {
      await createInvoice({ variables: { input: form } });
      onCreated();
      onClose();
      setForm(emptyForm);
    } catch { }
  };

  const payMethods: PaymentMethod[] = ["Cash", "Card", "Transfer", "Mixed"];
  const payLabels: Record<PaymentMethod, { label: string; icon: string }> = {
    Cash: { label: "كاش", icon: "fa-money-bill-wave" },
    Card: { label: "كارت", icon: "fa-credit-card" },
    Transfer: { label: "تحويل", icon: "fa-exchange-alt" },
    Mixed: { label: "مختلط", icon: "fa-layer-group" },
  };

  return (
    <Modal show={show} onClose={onClose}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable" onClick={e => e.stopPropagation()}>
        <div className="modal-content">

          {/* Header */}
          <div className="inv-modal-header-primary">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="inv-modal-title d-flex align-items-center">
                <span className="inv-modal-icon"><i className="fas fa-file-invoice" /></span>
                إنشاء فاتورة جديدة
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={onClose} />
            </div>
          </div>

          <div className="modal-body">
            {error && <ErrorAlert message={error.message} />}

            {/* Patient & Meta */}
            <div className="inv-section-box">
              <div className="inv-section-label">
                <i className="fas fa-user-injured" />
                بيانات المريض والفاتورة
              </div>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">المريض *</label>
                  <PatientSearchSelect value={form.patientID} onChange={(id) => setForm(f => ({ ...f, patientID: id }))} />
                  {form.patientID > 0 && (
                    <div style={{ fontSize: ".78rem", color: "var(--inv-success)", fontWeight: 700, marginTop: ".3rem" }}>
                      <i className="fas fa-check-circle me-1" />تم اختيار المريض (ID: {form.patientID})
                    </div>
                  )}
                </div>
                <div className="col-md-3">
                  <label className="form-label">خصم (جنيه)</label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text"><i className="fas fa-tag" /></span>
                    <input type="number" className="form-control form-control-sm" min={0}
                      value={form.discountAmount}
                      onChange={e => setForm(f => ({ ...f, discountAmount: +e.target.value }))} />
                  </div>
                </div>
                <div className="col-md-3">
                  <label className="form-label">تاريخ الاستحقاق</label>
                  <input type="date" className="form-control form-control-sm"
                    onChange={e => setForm(f => ({ ...f, dueDate: e.target.value ? new Date(e.target.value).toISOString() : null }))} />
                </div>
                <div className="col-md-5">
                  <label className="form-label">طريقة الدفع</label>
                  <div className="d-flex gap-2 flex-wrap">
                    {payMethods.map(m => (
                      <button key={m} type="button"
                        className={`inv-pay-btn btn btn-sm ${form.paymentMethod === m ? "active-method" : ""}`}
                        onClick={() => setForm(f => ({ ...f, paymentMethod: m }))}>
                        <i className={`fas ${payLabels[m].icon} me-1`} />{payLabels[m].label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="col-md-7">
                  <label className="form-label">ملاحظات</label>
                  <input className="form-control form-control-sm" placeholder="ملاحظات اختيارية..."
                    value={form.notes ?? ""}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div className="inv-section-label" style={{ flex: 1 }}>
                <i className="fas fa-list-alt" />بنود الفاتورة
              </div>
              <button className="btn btn-sm inv-btn-save" style={{ marginRight: "1rem", padding: ".35rem 1rem !important" }} onClick={addItem}>
                <i className="fas fa-plus me-1" />إضافة بند
              </button>
            </div>

            <div style={{ borderRadius: "var(--inv-radius-sm)", border: "1px solid var(--inv-border)", overflow: "hidden" }}>
              <table className="inv-items-table">
                <thead>
                  <tr>
                    <th>الخدمة</th><th>الوصف</th>
                    <th style={{ width: 90 }}>الكمية</th>
                    <th style={{ width: 130 }}>السعر</th>
                    <th style={{ width: 130 }}>الإجمالي</th>
                    <th style={{ width: 50 }} />
                  </tr>
                </thead>
                <tbody>
                  {form.items.map((item, i) => (
                    <tr key={i}>
                      <td>
                        <select className="form-select form-select-sm"
                          value={item.serviceID ?? ""}
                          onChange={e => e.target.value ? handleServiceChange(i, +e.target.value) : updateItem(i, "serviceID", null)}>
                          <option value="">يدوي</option>
                          {categories.map(cat => (
                            <optgroup key={cat.category} label={cat.category}>
                              {cat.services.map(s => (
                                <option key={s.serviceID} value={s.serviceID}>{s.serviceName}</option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input className="form-control form-control-sm" placeholder="وصف البند..."
                          value={item.description}
                          onChange={e => updateItem(i, "description", e.target.value)} />
                      </td>
                      <td>
                        <input type="number" className="form-control form-control-sm" min={1}
                          value={item.quantity}
                          onChange={e => updateItem(i, "quantity", +e.target.value)} />
                      </td>
                      <td>
                        <input type="number" className="form-control form-control-sm" min={0}
                          value={item.unitPrice}
                          onChange={e => updateItem(i, "unitPrice", +e.target.value)} />
                      </td>
                      <td>
                        <span className="inv-amount-chip">{fmt(item.quantity * item.unitPrice)}</span>
                      </td>
                      <td>
                        {form.items.length > 1 && (
                          <button className="btn btn-sm" style={{ padding: ".2rem .5rem", borderRadius: "var(--inv-radius-xs)", background: "var(--inv-danger-light)", color: "var(--inv-danger)", border: "1px solid #f5b3b6" }} onClick={() => removeItem(i)}>
                            <i className="fas fa-trash" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary */}
            <div className="d-flex justify-content-end mt-3">
              <div className="inv-total-box">
                <div className="inv-total-row">
                  <span style={{ color: "var(--inv-text-muted)", fontWeight: 600 }}><i className="fas fa-receipt me-2" style={{ color: "var(--inv-primary)" }} />الإجمالي</span>
                  <strong>{fmt(total)}</strong>
                </div>
                <div className="inv-total-row">
                  <span style={{ color: "var(--inv-text-muted)", fontWeight: 600 }}><i className="fas fa-tag me-2" style={{ color: "var(--inv-danger)" }} />الخصم</span>
                  <strong style={{ color: "var(--inv-danger)" }}>− {fmt(form.discountAmount)}</strong>
                </div>
                <div className="inv-total-row net">
                  <span><i className="fas fa-check-circle me-2" />الصافي</span>
                  <span>{fmt(total - form.discountAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer gap-2">
            <button className="btn inv-btn-secondary" onClick={onClose}><i className="fas fa-times me-1" />إلغاء</button>
            <button className="btn inv-btn-save" onClick={submit} disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="fas fa-save me-2" />}
              حفظ الفاتورة
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════
//  Pay Modal
// ════════════════════════════════════════════════════════════════
function PayModal({ show, onClose, invoice, onDone }: {
  show: boolean; onClose: () => void;
  invoice: InvoiceListDto | null; onDone: () => void;
}) {
  const [paid, setPaid] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("Cash");
  const [notes, setNotes] = useState("");
  const [updatePayment, { loading, error }] = useMutation(UPDATE_INVOICE_PAYMENT);

  React.useEffect(() => { if (invoice) setPaid(invoice.remainingAmount); }, [invoice]);

  const submit = async () => {
    if (!invoice) return;
    try {
      await updatePayment({
        variables: { input: { invoiceID: invoice.invoiceID, paidAmount: paid, paymentMethod: method, notes: notes || null } as UpdateInvoicePaymentInput },
      });
      onDone();
      onClose();
    } catch { }
  };

  const payMethods: PaymentMethod[] = ["Cash", "Card", "Transfer", "Mixed"];
  const payLabels: Record<PaymentMethod, { label: string; icon: string }> = {
    Cash: { label: "كاش", icon: "fa-money-bill-wave" },
    Card: { label: "كارت", icon: "fa-credit-card" },
    Transfer: { label: "تحويل", icon: "fa-exchange-alt" },
    Mixed: { label: "مختلط", icon: "fa-layer-group" },
  };

  return (
    <Modal show={show} onClose={onClose}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
        <div className="modal-content">
          <div className="inv-modal-header-success">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="inv-modal-title d-flex align-items-center">
                <span className="inv-modal-icon"><i className="fas fa-money-bill-wave" /></span>
                تسجيل دفعة
              </h5>
              <button className="btn-close btn-close-white" onClick={onClose} />
            </div>
          </div>

          <div className="modal-body">
            {error && <ErrorAlert message={error.message} />}
            {invoice && (
              <div className="inv-remaining-pill">
                <span className="inv-remaining-label"><i className="fas fa-coins me-2" />المبلغ المتبقي</span>
                <span className="inv-remaining-value">{fmt(invoice.remainingAmount)}</span>
              </div>
            )}
            <div className="mb-3">
              <label className="form-label">المبلغ المدفوع</label>
              <div className="input-group">
                <span className="input-group-text"><i className="fas fa-pound-sign" /></span>
                <input type="number" className="form-control" min={0} value={paid} onChange={e => setPaid(+e.target.value)} />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label">طريقة الدفع</label>
              <div className="d-flex gap-2 flex-wrap">
                {payMethods.map(m => (
                  <button key={m} type="button"
                    className={`inv-pay-btn btn btn-sm ${method === m ? "active-method" : ""}`}
                    onClick={() => setMethod(m)}>
                    <i className={`fas ${payLabels[m].icon} me-1`} />{payLabels[m].label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="form-label">ملاحظات</label>
              <input className="form-control" placeholder="ملاحظات اختيارية..." value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
          </div>

          <div className="modal-footer gap-2">
            <button className="btn inv-btn-secondary" onClick={onClose}><i className="fas fa-times me-1" />إلغاء</button>
            <button className="btn inv-btn-confirm-pay" onClick={submit} disabled={loading}>
              {loading && <span className="spinner-border spinner-border-sm me-2" />}
              <i className="fas fa-check me-1" />تأكيد الدفع
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════
//  Confirm Modal
// ════════════════════════════════════════════════════════════════
function ConfirmModal({ show, onClose, title, message, onConfirm }: {
  show: boolean; onClose: () => void;
  title: string; message: string; onConfirm: () => void;
}) {
  return (
    <Modal show={show} onClose={onClose}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 430 }} onClick={e => e.stopPropagation()}>
        <div className="modal-content">
          <div className="inv-modal-header-danger">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="inv-modal-title d-flex align-items-center" style={{ color: "var(--inv-danger)" }}>
                <span className="inv-modal-icon" style={{ background: "var(--inv-danger-light)" }}>
                  <i className="fas fa-exclamation-triangle" style={{ color: "var(--inv-danger)" }} />
                </span>
                {title}
              </h5>
              <button className="btn-close" onClick={onClose} />
            </div>
          </div>
          <div className="modal-body" style={{ fontSize: ".92rem", color: "var(--inv-text)", padding: "1.5rem" }}>
            <p className="mb-0">{message}</p>
          </div>
          <div className="modal-footer gap-2">
            <button className="btn inv-btn-secondary" onClick={onClose}><i className="fas fa-times me-1" />إلغاء</button>
            <button className="btn inv-btn-confirm-cancel" onClick={() => { onConfirm(); onClose(); }}>
              <i className="fas fa-trash me-1" />تأكيد الإلغاء
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════
//  Invoice Detail Modal
// ════════════════════════════════════════════════════════════════
function InvoiceDetailModal({ show, onClose, invoiceId }: {
  show: boolean; onClose: () => void; invoiceId: number | null;
}) {
  const [fetchInvoice, { data, loading, error }] = useLazyQuery<{ invoiceById: InvoiceDetailDto }>(
    GET_INVOICE_BY_ID,
    { fetchPolicy: "network-only" }
  );

  React.useEffect(() => {
    if (show && invoiceId) {
      fetchInvoice({ variables: { invoiceId } });
    }
  }, [show, invoiceId]);

  const inv = data?.invoiceById ?? null;

  const statusColors: Record<string, string> = {
    Paid: "var(--inv-success)", Pending: "var(--inv-warning)",
    PartiallyPaid: "var(--inv-warning)", Cancelled: "var(--inv-danger)",
  };

  return (
    <Modal show={show} onClose={onClose}>
      <div className="modal-dialog modal-dialog-centered modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-content">

          {/* Header */}
          <div className="inv-modal-header-primary">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="inv-modal-title d-flex align-items-center">
                <span className="inv-modal-icon"><i className="fas fa-file-invoice" /></span>
                تفاصيل الفاتورة {inv ? `#${inv.invoiceID}` : ""}
              </h5>
              <button className="btn-close btn-close-white" onClick={onClose} />
            </div>
          </div>

          <div className="modal-body" style={{ padding: "1.5rem" }}>
            {loading && (
              <div className="text-center py-5">
                <span className="spinner-border" style={{ color: "var(--inv-primary)" }} />
                <p className="mt-3 text-muted">جاري تحميل تفاصيل الفاتورة...</p>
              </div>
            )}
            {error && <ErrorAlert message={error.message} />}
            {inv && (
              <>
                {/* Patient & Status Row */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <div className="inv-section-box" style={{ marginBottom: 0 }}>
                      <div className="inv-section-label"><i className="fas fa-user" />بيانات المريض</div>
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <span className="inv-patient-avatar" style={{ width: 42, height: 42, fontSize: ".9rem" }}>
                          {inv.patientName?.charAt(0) ?? "؟"}
                        </span>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: ".95rem", color: "var(--inv-text)" }}>{inv.patientName}</div>
                          {inv.phoneNumber && (
                            <div style={{ fontSize: ".8rem", color: "var(--inv-text-muted)", direction: "ltr" }}>
                              <i className="fas fa-phone-alt me-1" style={{ fontSize: ".7rem" }} />{inv.phoneNumber}
                            </div>
                          )}
                          {inv.address && (
                            <div style={{ fontSize: ".8rem", color: "var(--inv-text-muted)" }}>
                              <i className="fas fa-map-marker-alt me-1" style={{ fontSize: ".7rem" }} />{inv.address}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="inv-section-box" style={{ marginBottom: 0 }}>
                      <div className="inv-section-label"><i className="fas fa-info-circle" />حالة الفاتورة</div>
                      <div className="d-flex flex-wrap gap-2 align-items-center">
                        <StatusBadge status={inv.status} />
                        {inv.paymentMethod && <PaymentMethodBadge method={inv.paymentMethod} />}
                      </div>
                      <div className="mt-2" style={{ fontSize: ".8rem", color: "var(--inv-text-muted)" }}>
                        <i className="fas fa-calendar-alt me-1" style={{ color: "var(--inv-primary)", fontSize: ".72rem" }} />
                        تاريخ الفاتورة: <strong>{fmtDate(inv.invoiceDate)}</strong>
                        &nbsp;·&nbsp;
                        <i className="fas fa-calendar-check me-1" style={{ color: "var(--inv-success)", fontSize: ".72rem" }} />
                        الاستحقاق: <strong>{fmtDate(inv.dueDate)}</strong>
                      </div>
                      {inv.appointmentID && (
                        <div className="mt-1" style={{ fontSize: ".8rem", color: "var(--inv-text-muted)" }}>
                          <i className="fas fa-stethoscope me-1" />موعد #<strong>{inv.appointmentID}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Line Items */}
                <div className="inv-section-box">
                  <div className="inv-section-label"><i className="fas fa-list-ul" />بنود الفاتورة</div>
                  <div style={{ overflowX: "auto" }}>
                    <table className="inv-items-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>الوصف</th>
                          <th style={{ textAlign: "center" }}>الكمية</th>
                          <th style={{ textAlign: "left" }}>سعر الوحدة</th>
                          <th style={{ textAlign: "left" }}>الإجمالي</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inv.items.map((item, idx) => (
                          <tr key={item.invoiceItemID}>
                            <td style={{ color: "var(--inv-text-muted)", fontSize: ".78rem" }}>{idx + 1}</td>
                            <td style={{ fontWeight: 600 }}>{item.description}</td>
                            <td style={{ textAlign: "center" }}>{item.quantity}</td>
                            <td style={{ textAlign: "left" }}>{fmt(item.unitPrice)}</td>
                            <td style={{ textAlign: "left" }}>
                              <span className="inv-amount-chip">{fmt(item.lineTotal)}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Totals */}
                <div className="d-flex justify-content-end">
                  <div className="inv-total-box">
                    <div className="inv-total-row">
                      <span style={{ color: "var(--inv-text-muted)", fontWeight: 600 }}>
                        <i className="fas fa-receipt me-2" style={{ color: "var(--inv-primary)" }} />الإجمالي
                      </span>
                      <strong>{fmt(inv.totalAmount)}</strong>
                    </div>
                    {inv.discountAmount > 0 && (
                      <div className="inv-total-row">
                        <span style={{ color: "var(--inv-text-muted)", fontWeight: 600 }}>
                          <i className="fas fa-tag me-2" style={{ color: "var(--inv-danger)" }} />الخصم
                        </span>
                        <strong style={{ color: "var(--inv-danger)" }}>− {fmt(inv.discountAmount)}</strong>
                      </div>
                    )}
                    <div className="inv-total-row">
                      <span style={{ color: "var(--inv-text-muted)", fontWeight: 600 }}>
                        <i className="fas fa-check-circle me-2" style={{ color: "var(--inv-success)" }} />المدفوع
                      </span>
                      <strong style={{ color: "var(--inv-success)" }}>{fmt(inv.paidAmount)}</strong>
                    </div>
                    {inv.remainingAmount > 0 && (
                      <div className="inv-total-row net" style={{ color: "var(--inv-warning)" }}>
                        <span><i className="fas fa-hourglass-half me-2" />المتبقي</span>
                        <span>{fmt(inv.remainingAmount)}</span>
                      </div>
                    )}
                    {inv.remainingAmount === 0 && (
                      <div className="inv-total-row net" style={{ color: "var(--inv-success)" }}>
                        <span><i className="fas fa-check-double me-2" />مسدد بالكامل</span>
                        <span>{fmt(inv.totalAmount - inv.discountAmount)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {inv.notes && (
                  <div className="mt-3" style={{ background: "var(--inv-bg)", borderRadius: "var(--inv-radius-sm)", padding: ".9rem 1.1rem", border: "1px solid var(--inv-border)", fontSize: ".87rem" }}>
                    <i className="fas fa-sticky-note me-2" style={{ color: "var(--inv-primary)" }} />
                    <strong>ملاحظات: </strong>{inv.notes}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="modal-footer gap-2">
            <button className="btn inv-btn-secondary" onClick={onClose}>
              <i className="fas fa-times me-1" />إغلاق
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════
//  InvoicesPage — Main Component
// ════════════════════════════════════════════════════════════════
export default function InvoicesPage() {
  const [filter, setFilter] = useState<InvoiceFilterInput>({ page: 1, pageSize: 15 });
  const [showCreate, setShowCreate]   = useState(false);
  const [showPay, setShowPay]         = useState(false);
  const [showCancel, setShowCancel]   = useState(false);
  const [showDetail, setShowDetail]   = useState(false);
  const [detailInvoiceId, setDetailInvoiceId] = useState<number | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceListDto | null>(null);
  const [cancelId, setCancelId]       = useState<number | null>(null);

  const { data, loading, error, refetch } = useQuery<{
    invoices: { items: InvoiceListDto[]; totalCount: number; totalPages: number };
  }>(GET_INVOICES, { variables: { filter } });

  const { data: catData } = useQuery<{ servicesByCategory: ServicesByCategoryDto[] }>(GET_SERVICES_BY_CATEGORY);
  const [cancelInvoice] = useMutation(CANCEL_INVOICE);

  const handleFilter = useCallback((partial: Partial<InvoiceFilterInput>) => setFilter(f => ({ ...f, ...partial })), []);

  const handleCancel = async () => {
    if (!cancelId) return;
    await cancelInvoice({ variables: { input: { invoiceID: cancelId, reason: null } } });
    refetch();
  };

  const invoices = data?.invoices.items ?? [];
  const totalCount = data?.invoices.totalCount ?? 0;

  // Quick stats derived from visible data (could also come from a summary query)
  const paidCount    = invoices.filter(i => i.status === "Paid").length;
  const pendingCount = invoices.filter(i => i.status === "Pending" || i.status === "PartiallyPaid").length;
  const cancelCount  = invoices.filter(i => i.status === "Cancelled").length;

  return (
    <div className="inv-page container-fluid py-3 px-3 px-md-4">
      <InjectStyles />

      {/* ── Page Header ── */}
      <div className="inv-page-header">
        <div className="d-flex justify-content-between align-items-center position-relative" style={{ zIndex: 1 }}>
          <div>
            <h1 className="page-title">
              <i className="fas fa-file-invoice-dollar me-2" />
              الفواتير
            </h1>
            <p className="page-subtitle">
              <i className="fas fa-layer-group me-1" />
              إجمالي {totalCount} فاتورة في النظام
            </p>
          </div>
          <button className="btn inv-btn-new" onClick={() => setShowCreate(true)}>
            <i className="fas fa-plus" />
            فاتورة جديدة
          </button>
        </div>
      </div>

      {/* ── Stats Bar ── */}
      <div className="inv-stats-bar">
        <div className="inv-stat-card">
          <div className="inv-stat-icon stat-icon-primary"><i className="fas fa-file-invoice" /></div>
          <div className="stat-label">إجمالي</div>
          <div className="stat-value">{totalCount}</div>
        </div>
        <div className="inv-stat-card">
          <div className="inv-stat-icon stat-icon-success"><i className="fas fa-check-circle" /></div>
          <div className="stat-label">مدفوعة</div>
          <div className="stat-value" style={{ color: "var(--inv-success)" }}>{paidCount}</div>
        </div>
        <div className="inv-stat-card">
          <div className="inv-stat-icon stat-icon-warning"><i className="fas fa-clock" /></div>
          <div className="stat-label">معلقة / جزئية</div>
          <div className="stat-value" style={{ color: "var(--inv-warning)" }}>{pendingCount}</div>
        </div>
        <div className="inv-stat-card">
          <div className="inv-stat-icon stat-icon-danger"><i className="fas fa-ban" /></div>
          <div className="stat-label">ملغاة</div>
          <div className="stat-value" style={{ color: "var(--inv-danger)" }}>{cancelCount}</div>
        </div>
      </div>

      {/* ── Filter Bar ── */}
      <FilterBar filter={filter} onChange={handleFilter} />
      {error && <ErrorAlert message={error.message} />}

      {/* ── Table Card ── */}
      <div className="inv-table-card">
        <div className="table-responsive">
          <table className="inv-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>#</th>
                <th>المريض</th>
                <th>التليفون</th>
                <th>التاريخ</th>
                <th>الإجمالي</th>
                <th>المدفوع</th>
                <th>المتبقي</th>
                <th>الحالة</th>
                <th>الدفع</th>
                <th style={{ width: 70 }}>بنود</th>
                <th style={{ width: 115 }}>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <LoadingRows cols={11} />
              ) : !invoices.length ? (
                <tr><td colSpan={11}><EmptyState message="لا توجد فواتير تطابق البحث" icon="fa-file-invoice" /></td></tr>
              ) : invoices.map((inv, idx) => (
                <tr key={inv.invoiceID}
                  className={`inv-row-anim ${inv.status === "Cancelled" ? "inv-row-cancelled" : ""}`}
                  style={{ animationDelay: `${idx * 0.03}s` }}>

                  {/* ID */}
                  <td><span className="inv-id-badge">#{inv.invoiceID}</span></td>

                  {/* Patient */}
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <span className="inv-patient-avatar">{inv.patientName?.charAt(0) ?? "؟"}</span>
                      <span className="inv-patient-name">{inv.patientName}</span>
                    </div>
                  </td>

                  {/* Phone */}
                  <td>
                    {inv.phoneNumber
                      ? <span style={{ direction: "ltr", display: "inline-block", color: "var(--inv-text-muted)", fontSize: ".83rem" }}>
                          <i className="fas fa-phone-alt me-1" style={{ fontSize: ".68rem" }} />{inv.phoneNumber}
                        </span>
                      : <span style={{ color: "var(--inv-text-light)" }}>—</span>}
                  </td>

                  {/* Date */}
                  <td style={{ fontSize: ".82rem", color: "var(--inv-text-muted)" }}>
                    <i className="fas fa-calendar-alt me-1" style={{ color: "var(--inv-primary)", fontSize: ".72rem" }} />
                    {fmtDate(inv.invoiceDate)}
                  </td>

                  {/* Amounts */}
                  <td className="inv-amount-total">{fmt(inv.totalAmount)}</td>
                  <td className="inv-amount-paid">{fmt(inv.paidAmount)}</td>
                  <td className={inv.remainingAmount > 0 ? "inv-amount-remaining" : "inv-amount-zero"}>{fmt(inv.remainingAmount)}</td>

                  {/* Badges */}
                  <td><StatusBadge status={inv.status} /></td>
                  <td><PaymentMethodBadge method={inv.paymentMethod} /></td>

                  {/* Items count */}
                  <td>
                    <span className="inv-items-badge">
                      <i className="fas fa-list" style={{ fontSize: ".65rem" }} />{inv.itemsCount}
                    </span>
                  </td>

                  {/* Actions */}
                  <td>
                    <div className="d-flex gap-1" style={{ flexWrap: "nowrap" }}>
                      {(inv.status === "Pending" || inv.status === "PartiallyPaid") && (
                        <button className="inv-action-btn btn inv-action-pay" title="تسجيل دفعة"
                          onClick={() => { setSelectedInvoice(inv); setShowPay(true); }}>
                          <i className="fas fa-money-bill" />
                        </button>
                      )}
                      <button className="inv-action-btn btn inv-action-view" title="عرض التفاصيل"
                        onClick={() => { setDetailInvoiceId(inv.invoiceID); setShowDetail(true); }}>
                        <i className="fas fa-eye" />
                      </button>
                      {inv.status !== "Cancelled" && inv.status !== "Paid" && (
                        <button className="inv-action-btn btn inv-action-cancel" title="إلغاء الفاتورة"
                          onClick={() => { setCancelId(inv.invoiceID); setShowCancel(true); }}>
                          <i className="fas fa-times" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="inv-pagination-bar">
          <Pagination
            page={filter.page}
            totalPages={data?.invoices.totalPages ?? 1}
            onPage={p => handleFilter({ page: p })}
          />
        </div>
      </div>

      {/* Modals */}
      <CreateInvoiceModal
        show={showCreate}
        onClose={() => setShowCreate(false)}
        categories={catData?.servicesByCategory ?? []}
        onCreated={() => refetch()}
      />
      <PayModal
        show={showPay}
        onClose={() => setShowPay(false)}
        invoice={selectedInvoice}
        onDone={() => refetch()}
      />
      <InvoiceDetailModal
        show={showDetail}
        onClose={() => setShowDetail(false)}
        invoiceId={detailInvoiceId}
      />
      <ConfirmModal
        show={showCancel}
        onClose={() => setShowCancel(false)}
        title="إلغاء الفاتورة"
        message="هل أنت متأكد من إلغاء هذه الفاتورة؟ لا يمكن التراجع عن هذا الإجراء."
        onConfirm={handleCancel}
      />
    </div>
  );
}