import React, { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation } from "@apollo/client";
 
import "./ExpensesPage.css";
import { CATEGORY_META, CreateExpenseInput, CreateExpenseTypeInput, ExpenseDto, ExpenseSummaryDto, ExpenseType } from "./Expense";
 import { CREATE_EXPENSE, CREATE_EXPENSE_TYPE,   DELETE_EXPENSE,   DELETE_EXPENSE_TYPE,   GET_EXPENSE_SUMMARY,   GET_EXPENSE_TYPES,   GET_EXPENSES,   UPDATE_EXPENSE,   UPDATE_EXPENSE_TYPE } from "./Expenseoperations";

import { getUserBranchId, isAdminUser } from "..//../../base/Login/utils/utils"; // عدّل المسار
 import { GET_ALL_BRANCHES } from "../../branch/branchQueries"; // عدّل المسار حسب مكان ملفك

interface Branch { branchID: number; branchName: string; }
interface BranchesData { allBranchesList: Branch[]; }

const CURRENT_USER_ID = 1;

const fmt = (n: number) =>
  n.toLocaleString("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => new Date().toISOString().slice(0, 10);
const firstOfMonth = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
};
const toISO = (d: string, endOfDay = false) =>
  endOfDay ? `${d}T23:59:59.000Z` : `${d}T00:00:00.000Z`;
// ── Toast ─────────────────────────────────────────────────────────
interface ToastProps { msg: string; type: "success" | "error"; onClose: () => void }
const Toast: React.FC<ToastProps> = ({ msg, type, onClose }) => (
  <div className={`exp-toast exp-toast--${type}`}>
    <i className={`fas ${type === "success" ? "fa-check-circle" : "fa-exclamation-circle"} me-2`} />
    {msg}
    <button className="exp-toast__close" onClick={onClose}><i className="fas fa-times" /></button>
  </div>
);
 

// ── Summary Cards ─────────────────────────────────────────────────
const SummaryCards: React.FC<{ summary?: ExpenseSummaryDto; loading: boolean }> = ({ summary, loading }) => {
  const topCats = summary?.byCategory.slice(0, 3) ?? [];
  return (
    <div className="exp-summary-grid mb-4">
      <div className={`exp-card exp-card--main${loading ? " exp-card--skeleton" : ""}`}>
        {loading ? <div className="skel-block" /> : <>
          <div className="exp-card__icon-wrap exp-card__icon-wrap--purple">
            <i className="fas fa-wallet" />
          </div>
          <div className="exp-card__info">
            <span className="exp-card__label">إجمالي المصروفات</span>
            <span className="exp-card__value">{fmt(summary?.totalAmount ?? 0)} <small>ج.م</small></span>
            <span className="exp-card__sub">{summary?.totalCount ?? 0} حركة</span>
          </div>
        </>}
      </div>

      {topCats.map((cat) => {
        const meta = CATEGORY_META[cat.category] ?? CATEGORY_META["أخرى"];
        return (
          <div key={cat.category} className="exp-card exp-card--cat"
            style={{ "--cat-color": meta.color, "--cat-bg": meta.bg } as React.CSSProperties}>
            <div className="exp-card__icon-wrap">
              <i className={`fas ${meta.icon}`} />
            </div>
            <div className="exp-card__info">
              <span className="exp-card__label">{cat.category}</span>
              <span className="exp-card__value">{fmt(cat.totalAmount)} <small>ج.م</small></span>
              <span className="exp-card__sub">{cat.count} حركة</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ── Expense Form Modal ─────────────────────────────────────────────
interface ExpenseFormProps {
  expense?: ExpenseDto;
  expenseTypes: ExpenseType[];
  onClose: () => void;
  onSaved: () => void;
  showToast: (msg: string, type: "success" | "error") => void;
}
// const ExpenseFormModal: React.FC<ExpenseFormProps> = ({ expense, expenseTypes, onClose, onSaved, showToast }) => {
//   const isEdit = !!expense;
//   const [form, setForm] = useState<CreateExpenseInput>({
//     expenseTypeID: expense?.expenseTypeID ?? 0,
//     amount: expense?.amount ?? 0,
//     expenseDate: expense?.expenseDate?.slice(0, 10) ?? today(),
//     notes: expense?.notes ?? "",
//     branchID: expense?.branchID,
//     employeeID: expense?.employeeID,
//     receiptPath: expense?.receiptPath ?? "",
//   });
const ExpenseFormModal: React.FC<ExpenseFormProps> = ({ expense, expenseTypes, onClose, onSaved, showToast }) => {
  const isEdit = !!expense;
  const userBranchId = getUserBranchId();
  const isAdmin = isAdminUser();
  const { data: branchesData } = useQuery<BranchesData>(GET_ALL_BRANCHES, { skip: !isAdmin });

  const [form, setForm] = useState<CreateExpenseInput>({
    expenseTypeID: expense?.expenseTypeID ?? 0,
    amount: expense?.amount ?? 0,
    expenseDate: expense?.expenseDate?.slice(0, 10) ?? today(),
    notes: expense?.notes ?? "",
    branchID: expense?.branchID ?? (isAdmin ? undefined : userBranchId),
    employeeID: expense?.employeeID,
    receiptPath: expense?.receiptPath ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createExpense, { loading: creating }] = useMutation(CREATE_EXPENSE);
  const [updateExpense, { loading: updating }] = useMutation(UPDATE_EXPENSE);
  const loading = creating || updating;

const validate = () => {
    const e: Record<string, string> = {};
    if (!form.expenseTypeID) e.expenseTypeID = "اختر نوع المصروف";
    if (!form.amount || form.amount <= 0) e.amount = "أدخل مبلغ أكبر من صفر";
    if (!form.expenseDate) e.expenseDate = "اختر التاريخ";
    if (isAdmin && !form.branchID) e.branchID = "اختر الفرع";
    setErrors(e);
    return !Object.keys(e).length;
  };

const handleSubmit = async () => {
  if (!validate()) return;
  try {
    const input = {
      ...form,
      expenseDate: `${form.expenseDate}T00:00:00.000Z`, // ← السطر ده
    };
    if (isEdit) {
      await updateExpense({ variables: { input: { ...input, expenseID: expense!.expenseID, isActive: true } } });
    } else {
      await createExpense({ variables: { input } });
    }
    showToast(isEdit ? "تم تعديل المصروف بنجاح" : "تم إضافة المصروف بنجاح", "success");
    onSaved(); onClose();
  } catch (err: any) {
    showToast(err?.message ?? "حدث خطأ", "error");
  }
};

  const set = (k: keyof CreateExpenseInput, v: unknown) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="exp-overlay" onClick={onClose}>
      <div className="exp-modal" onClick={e => e.stopPropagation()}>
        <div className="exp-modal__head">
          <div className="exp-modal__head-icon">
            <i className={`fas ${isEdit ? "fa-pen-to-square" : "fa-plus"}`} />
          </div>
          <div>
            <h5 className="exp-modal__title">{isEdit ? "تعديل مصروف" : "مصروف جديد"}</h5>
            <p className="exp-modal__sub">أدخل بيانات المصروف</p>
          </div>
          <button className="exp-modal__x" onClick={onClose}><i className="fas fa-times" /></button>
        </div>

        <div className="exp-modal__body">
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="exp-label">نوع المصروف <span className="text-danger">*</span></label>
              <select className={`exp-select ${errors.expenseTypeID ? "is-invalid" : ""}`}
                value={form.expenseTypeID} onChange={e => set("expenseTypeID", +e.target.value)}>
                <option value={0}>— اختر النوع —</option>
                {expenseTypes.map(t => (
                  <option key={t.expenseTypeID} value={t.expenseTypeID}>
                    {t.category ? `${t.category} ← ` : ""}{t.title}
                  </option>
                ))}
              </select>
              {errors.expenseTypeID && <div className="exp-err">{errors.expenseTypeID}</div>}
            </div>

            <div className="col-12 col-md-6">
              {/* <label className="exp-label">المبلغ (ج.م) <span className="text-danger">*</span></label>
              <div className="exp-input-group">
                <span className="exp-input-icon"><i className="fas fa-egyptian-pound" /></span>
                <input type="number" min={0} step={0.01}
                  className={`exp-input ${errors.amount ? "is-invalid" : ""}`}
                  value={form.amount} onChange={e => set("amount", +e.target.value)} />
              </div>
              {errors.amount && <div className="exp-err">{errors.amount}</div>}
            </div>

            <div className="col-12 col-md-6">
 <label className="exp-label">التاريخ <span className="text-danger">*</span></label> */}
<div className="col-12 col-md-6">
              <label className="exp-label">المبلغ (ج.م) <span className="text-danger">*</span></label>
              <div className="exp-input-group">
                <span className="exp-input-icon"><i className="fas fa-egyptian-pound" /></span>
                <input type="number" min={0} step={0.01}
                  className={`exp-input ${errors.amount ? "is-invalid" : ""}`}
                  value={form.amount} onChange={e => set("amount", +e.target.value)} />
              </div>
              {errors.amount && <div className="exp-err">{errors.amount}</div>}
            </div>

            {isAdmin && (
              <div className="col-12 col-md-6">
                <label className="exp-label">الفرع <span className="text-danger">*</span></label>
                <select className={`exp-select ${errors.branchID ? "is-invalid" : ""}`}
                  value={form.branchID ?? ""}
                  onChange={e => set("branchID", e.target.value ? +e.target.value : undefined)}>
                  <option value="">— اختر الفرع —</option>
                  {branchesData?.allBranchesList.map(b => (
                    <option key={b.branchID} value={b.branchID}>{b.branchName}</option>
                  ))}
                </select>
                {errors.branchID && <div className="exp-err">{errors.branchID}</div>}
              </div>
            )}

            <div className="col-12 col-md-6">
              <label className="exp-label">التاريخ <span className="text-danger">*</span></label>
              <div className="exp-input-group">
                <span className="exp-input-icon"><i className="fas fa-calendar-days" /></span>
                <input type="date" className={`exp-input ${errors.expenseDate ? "is-invalid" : ""}`}
                  value={form.expenseDate} onChange={e => set("expenseDate", e.target.value)} />
              </div>
              {errors.expenseDate && <div className="exp-err">{errors.expenseDate}</div>}
            </div>

              <div className="exp-input-group">
                <span className="exp-input-icon"><i className="fas fa-calendar-days" /></span>
                <input type="date" className={`exp-input ${errors.expenseDate ? "is-invalid" : ""}`}
                  value={form.expenseDate} onChange={e => set("expenseDate", e.target.value)} />
              </div>
              {errors.expenseDate && <div className="exp-err">{errors.expenseDate}</div>}
            </div>

            <div className="col-12 col-md-6">
              <label className="exp-label">مسار الإيصال</label>
              <div className="exp-input-group">
                <span className="exp-input-icon"><i className="fas fa-paperclip" /></span>
                <input type="text" className="exp-input" placeholder="/receipts/..."
                  value={form.receiptPath ?? ""} onChange={e => set("receiptPath", e.target.value)} />
              </div>
            </div>

            <div className="col-12">
              <label className="exp-label">ملاحظات</label>
              <textarea className="exp-textarea" rows={3} placeholder="أي تفاصيل إضافية..."
                value={form.notes ?? ""} onChange={e => set("notes", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="exp-modal__foot">
          <button className="exp-btn exp-btn--ghost" onClick={onClose} disabled={loading}>
            <i className="fas fa-times me-1" /> إلغاء
          </button>
          <button className="exp-btn exp-btn--primary" onClick={handleSubmit} disabled={loading}>
            {loading
              ? <><span className="spinner-border spinner-border-sm me-2" />جارٍ الحفظ...</>
              : <><i className="fas fa-floppy-disk me-1" /> حفظ</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── ExpenseType Form Modal ─────────────────────────────────────────
interface TypeFormProps {
  expenseType?: ExpenseType;
  onClose: () => void;
  onSaved: () => void;
  showToast: (msg: string, type: "success" | "error") => void;
}
const ExpenseTypeFormModal: React.FC<TypeFormProps> = ({ expenseType, onClose, onSaved, showToast }) => {
  const isEdit = !!expenseType;
  const [form, setForm] = useState<CreateExpenseTypeInput>({
    title: expenseType?.title ?? "",
    category: expenseType?.category ?? "",
    description: expenseType?.description ?? "",
  });
  const [createType, { loading: creating }] = useMutation(CREATE_EXPENSE_TYPE);
  const [updateType, { loading: updating }] = useMutation(UPDATE_EXPENSE_TYPE);
  const loading = creating || updating;

const handleSubmit = async () => {
  if (!form.title.trim()) { showToast("اسم النوع مطلوب", "error"); return; }
  try {
    if (isEdit) {
      await updateType({ variables: { input: { ...form, expenseTypeID: expenseType!.expenseTypeID, isActive: true } } });
    } else {
      await createType({ variables: { input: form } });
    }
    showToast(isEdit ? "تم تعديل النوع" : "تم إضافة النوع", "success");
    onSaved(); onClose();
  } catch (err: any) { showToast(err?.message ?? "حدث خطأ", "error"); }
};

  const CATS = ["إيجار","كهرباء","مياه","مستلزمات","رواتب","صيانة","أخرى"];

  return (
    <div className="exp-overlay" onClick={onClose}>
      <div className="exp-modal exp-modal--sm" onClick={e => e.stopPropagation()}>
        <div className="exp-modal__head">
          <div className="exp-modal__head-icon exp-modal__head-icon--teal">
            <i className="fas fa-list-ul" />
          </div>
          <div>
            <h5 className="exp-modal__title">{isEdit ? "تعديل النوع" : "نوع جديد"}</h5>
            <p className="exp-modal__sub">كاتالوج أنواع المصروفات</p>
          </div>
          <button className="exp-modal__x" onClick={onClose}><i className="fas fa-times" /></button>
        </div>
        <div className="exp-modal__body">
          <div className="row g-3">
            <div className="col-12">
              <label className="exp-label">الاسم <span className="text-danger">*</span></label>
              <input className="exp-input" value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="مثال: صيانة مكيفات" />
            </div>
            <div className="col-12">
              <label className="exp-label">الفئة</label>
              <div className="exp-cats">
                {CATS.map(c => {
                  const meta = CATEGORY_META[c];
                  return (
                    <button key={c} type="button"
                      className={`exp-cat-chip ${form.category === c ? "exp-cat-chip--active" : ""}`}
                      style={{ "--chip-color": meta.color, "--chip-bg": meta.bg } as React.CSSProperties}
                      onClick={() => setForm(p => ({ ...p, category: p.category === c ? "" : c }))}>
                      <i className={`fas ${meta.icon} me-1`} />{c}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="col-12">
              <label className="exp-label">الوصف</label>
              <textarea className="exp-textarea" rows={2}
                value={form.description ?? ""}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
          </div>
        </div>
        <div className="exp-modal__foot">
          <button className="exp-btn exp-btn--ghost" onClick={onClose} disabled={loading}>إلغاء</button>
          <button className="exp-btn exp-btn--teal" onClick={handleSubmit} disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm" /> : <><i className="fas fa-floppy-disk me-1" />حفظ</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete Modal ───────────────────────────────────────────────────
interface DeleteModalProps { id: number; label: string; mutation: any; onClose: () => void; onDeleted: () => void; showToast: (m: string, t: "success" | "error") => void; }
const DeleteModal: React.FC<DeleteModalProps> = ({ id, label, mutation, onClose, onDeleted, showToast }) => {
  const [del, { loading }] = useMutation(mutation);
  const handle = async () => {
    try {
      await del({ variables: { id } });
      showToast(`تم حذف ${label} بنجاح`, "success");
      onDeleted(); onClose();
    } catch (err: any) { showToast(err?.message ?? "حدث خطأ", "error"); }
  };
  return (
    <div className="exp-overlay" onClick={onClose}>
      <div className="exp-modal exp-modal--xs" onClick={e => e.stopPropagation()}>
        <div className="exp-modal__head exp-modal__head--danger">
          <div className="exp-modal__head-icon exp-modal__head-icon--red">
            <i className="fas fa-triangle-exclamation" />
          </div>
          <div>
            <h5 className="exp-modal__title">تأكيد الحذف</h5>
            <p className="exp-modal__sub">هذا الإجراء لا يمكن التراجع عنه</p>
          </div>
          <button className="exp-modal__x" onClick={onClose}><i className="fas fa-times" /></button>
        </div>
        <div className="exp-modal__body text-center py-2">
          <p className="mb-0">هل تريد حذف <strong>{label}</strong>؟</p>
        </div>
        <div className="exp-modal__foot">
          <button className="exp-btn exp-btn--ghost" onClick={onClose} disabled={loading}>إلغاء</button>
          <button className="exp-btn exp-btn--danger" onClick={handle} disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm" /> : <><i className="fas fa-trash me-1" />نعم، احذف</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════════
//  Main Page
// ════════════════════════════════════════════════════════════════
const ExpensesPage: React.FC = () => {
  const [tab, setTab]           = useState<"expenses" | "types">("expenses");
  const [fromDate, setFrom]     = useState(firstOfMonth());
  const [toDate, setTo]         = useState(today());
  const [search, setSearch]     = useState("");
  const [page, setPage]         = useState(1);
  const [showExpForm, setExpForm]   = useState(false);
  const [showTypeForm, setTypeForm] = useState(false);
  const [editExpense, setEditExp]   = useState<ExpenseDto | undefined>();
  const [editType, setEditType]     = useState<ExpenseType | undefined>();
  const [deleteExp, setDeleteExp]   = useState<ExpenseDto | undefined>();
  const [deleteType, setDeleteType] = useState<ExpenseType | undefined>();
  const [toast, setToast]           = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showToast = useCallback((msg: string, type: "success" | "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

const filter = { fromDate: toISO(fromDate), toDate: toISO(toDate, true), search: search || undefined, page, pageSize: 15 };

  const { data: expData, loading: expLoading, refetch: refetchExp } =
    useQuery(GET_EXPENSES, { variables: { filter }, fetchPolicy: "cache-and-network" });

  const { data: typesData, refetch: refetchTypes } =
    useQuery(GET_EXPENSE_TYPES, { variables: { activeOnly: false }, fetchPolicy: "cache-first" });

  const { data: summaryData, loading: sumLoading, refetch: refetchSummary } =
useQuery(GET_EXPENSE_SUMMARY, {
  variables: { fromDate: toISO(fromDate), toDate: toISO(toDate, true) },
      fetchPolicy: "cache-and-network",
    });

  const expenses: ExpenseDto[]     = expData?.expenses?.items ?? [];
  const paged                       = expData?.expenses;
  const expenseTypes: ExpenseType[] = typesData?.expenseTypes ?? [];
  const summary: ExpenseSummaryDto  = summaryData?.expenseSummary;

  const activeTypes = expenseTypes.filter(t => t.isActive);

  const onSaved = () => { refetchExp(); refetchSummary(); refetchTypes(); };

  return (
    <div className="exp-page" dir="rtl">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* ── Header ── */}
      <div className="exp-header">
        <div className="exp-header__left">
          <div className="exp-header__icon"><i className="fas fa-money-bill-trend-up" /></div>
          <div>
            <h1 className="exp-header__title">إدارة المصروفات</h1>
            <p className="exp-header__sub">تتبع ومراقبة مصروفات العيادة</p>
          </div>
        </div>
        <div className="exp-header__actions">
          <button className="exp-btn exp-btn--outline-teal"
            onClick={() => { setEditType(undefined); setTypeForm(true); }}>
            <i className="fas fa-list-ul me-2" />إدارة الأنواع
          </button>
          <button className="exp-btn exp-btn--primary"
            onClick={() => { setEditExp(undefined); setExpForm(true); }}>
            <i className="fas fa-plus me-2" />مصروف جديد
          </button>
        </div>
      </div>

      {/* ── Summary ── */}
      <SummaryCards summary={summary} loading={sumLoading} />

      {/* ── Tabs ── */}
      <div className="exp-tabs mb-3">
        <button className={`exp-tab ${tab === "expenses" ? "exp-tab--active" : ""}`}
          onClick={() => setTab("expenses")}>
          <i className="fas fa-receipt me-2" />المصروفات
          {paged && <span className="exp-tab__badge">{paged.totalCount}</span>}
        </button>
        <button className={`exp-tab ${tab === "types" ? "exp-tab--active" : ""}`}
          onClick={() => setTab("types")}>
          <i className="fas fa-tags me-2" />الأنواع
          <span className="exp-tab__badge">{expenseTypes.length}</span>
        </button>
      </div>

      {/* ══════════════ TAB: EXPENSES ══════════════ */}
      {tab === "expenses" && <>
        {/* Filters */}
        <div className="exp-filters card mb-4">
          <div className="card-body py-3">
            <div className="row g-2 align-items-end">
              <div className="col-6 col-md-2">
                <label className="exp-label-sm">من</label>
                <input type="date" className="exp-input-sm"
                  value={fromDate} onChange={e => { setFrom(e.target.value); setPage(1); }} />
              </div>
              <div className="col-6 col-md-2">
                <label className="exp-label-sm">إلى</label>
                <input type="date" className="exp-input-sm"
                  value={toDate} onChange={e => { setTo(e.target.value); setPage(1); }} />
              </div>
              <div className="col-12 col-md-5">
                <label className="exp-label-sm">بحث</label>
                <div className="exp-search">
                  <i className="fas fa-magnifying-glass exp-search__icon" />
                  <input className="exp-input-sm exp-search__input"
                    placeholder="بحث بالنوع أو الملاحظات..."
                    value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
                  {search && <button className="exp-search__clear" onClick={() => setSearch("")}>
                    <i className="fas fa-times" /></button>}
                </div>
              </div>
              <div className="col-12 col-md-3">
                <button className="exp-btn exp-btn--ghost w-100" onClick={() => refetchExp()}>
                  <i className="fas fa-rotate-right me-1" />تحديث
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="exp-table-card card">
          <div className="card-header exp-table-header">
            <span className="exp-table-header__title">
              <i className="fas fa-table-list me-2" />قائمة المصروفات
            </span>
            {paged && (
              <span className="exp-table-header__meta">
                عرض {expenses.length} من {paged.totalCount}
              </span>
            )}
          </div>

          {expLoading && !expenses.length ? (
            <div className="exp-state exp-state--loading">
              <div className="exp-spinner" />
              <p>جارٍ التحميل...</p>
            </div>
          ) : !expenses.length ? (
            <div className="exp-state exp-state--empty">
              <div className="exp-state__icon"><i className="fas fa-inbox" /></div>
              <h6>لا توجد مصروفات</h6>
              <p>جرب تغيير الفلاتر أو أضف مصروفاً جديداً</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="exp-table">
                <thead>
                  <tr>
                    <th>#</th><th>التاريخ</th><th>النوع</th><th>الفئة</th>
                    <th>المبلغ</th><th>الموظف</th><th>الفرع</th><th>ملاحظات</th><th>إيصال</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((exp, i) => {
                    const meta = CATEGORY_META[exp.expenseTypeCategory ?? "أخرى"] ?? CATEGORY_META["أخرى"];
                    return (
                      <tr key={exp.expenseID} className="exp-table__row">
                        <td className="exp-table__num">{(page - 1) * 15 + i + 1}</td>
                        <td>
                          <span className="exp-table__date">
                            {new Date(exp.expenseDate).toLocaleDateString("ar-EG")}
                          </span>
                        </td>
                        <td>
                          <span className="exp-type-badge">{exp.expenseTypeTitle}</span>
                        </td>
                        <td>
                          {exp.expenseTypeCategory && (
                            <span className="exp-cat-pill"
                              style={{ "--cp-color": meta.color, "--cp-bg": meta.bg } as React.CSSProperties}>
                              <i className={`fas ${meta.icon} me-1`} />
                              {exp.expenseTypeCategory}
                            </span>
                          )}
                        </td>
                        <td>
                          <span className="exp-table__amount">{fmt(exp.amount)}</span>
                          <small className="exp-table__cur"> ج.م</small>
                        </td>
                        <td>
                          {exp.employeeName
                            ? <span className="exp-table__emp"><i className="fas fa-user-circle me-1 text-muted" />{exp.employeeName}</span>
                            : <span className="text-muted">—</span>}
                        </td>
                        <td>
                          {exp.branchName
                            ? <span className="exp-branch-badge">{exp.branchName}</span>
                            : <span className="text-muted">—</span>}
                        </td>
                        <td>
                          <span className="exp-table__notes" title={exp.notes ?? ""}>
                            {exp.notes ? (exp.notes.length > 25 ? exp.notes.slice(0, 25) + "…" : exp.notes) : "—"}
                          </span>
                        </td>
                        <td>
                          {exp.receiptPath
                            ? <a href={exp.receiptPath} target="_blank" rel="noreferrer" className="exp-icon-btn exp-icon-btn--teal">
                                <i className="fas fa-file-image" /></a>
                            : <span className="text-muted">—</span>}
                        </td>
                        <td>
                          <div className="exp-actions">
                            <button className="exp-icon-btn exp-icon-btn--blue"
                              title="تعديل" onClick={() => { setEditExp(exp); setExpForm(true); }}>
                              <i className="fas fa-pen" /></button>
                            <button className="exp-icon-btn exp-icon-btn--red"
                              title="حذف" onClick={() => setDeleteExp(exp)}>
                              <i className="fas fa-trash-can" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                {expenses.length > 0 && (
                  <tfoot>
                    <tr className="exp-table__total">
                      <td colSpan={4} className="text-end fw-semibold">إجمالي الصفحة:</td>
                      <td><span className="exp-table__amount">{fmt(expenses.reduce((s, e) => s + e.amount, 0))}</span> <small>ج.م</small></td>
                      <td colSpan={5} />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}

          {/* Pagination */}
          {paged && paged.totalPages > 1 && (
            <div className="exp-pagination">
              <button className="exp-page-btn" disabled={!paged.hasPrev} onClick={() => setPage(p => p - 1)}>
                <i className="fas fa-chevron-right" />
              </button>
              {Array.from({ length: paged.totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === paged.totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                  if (idx > 0 && (arr[idx - 1] as number) + 1 < p) acc.push("...");
                  acc.push(p); return acc;
                }, [])
                .map((p, i) => p === "..."
                  ? <span key={`d${i}`} className="exp-page-dots">…</span>
                  : <button key={p} className={`exp-page-btn ${page === p ? "exp-page-btn--active" : ""}`}
                      onClick={() => setPage(p as number)}>{p}</button>
                )}
              <button className="exp-page-btn" disabled={!paged.hasNext} onClick={() => setPage(p => p + 1)}>
                <i className="fas fa-chevron-left" />
              </button>
            </div>
          )}
        </div>
      </>}

      {/* ══════════════ TAB: TYPES ══════════════ */}
      {tab === "types" && (
        <div className="row g-3">
          {expenseTypes.map(t => {
            const meta = CATEGORY_META[t.category ?? "أخرى"] ?? CATEGORY_META["أخرى"];
            return (
              <div key={t.expenseTypeID} className="col-12 col-md-6 col-lg-4">
                <div className={`exp-type-card ${!t.isActive ? "exp-type-card--inactive" : ""}`}>
                  <div className="exp-type-card__icon"
                    style={{ background: meta.bg, color: meta.color }}>
                    <i className={`fas ${meta.icon}`} />
                  </div>
                  <div className="exp-type-card__body">
                    <h6 className="exp-type-card__title">{t.title}</h6>
                    {t.category && (
                      <span className="exp-cat-pill"
                        style={{ "--cp-color": meta.color, "--cp-bg": meta.bg } as React.CSSProperties}>
                        <i className={`fas ${meta.icon} me-1`} />{t.category}
                      </span>
                    )}
                    {t.description && <p className="exp-type-card__desc">{t.description}</p>}
                  </div>
                  <div className="exp-type-card__stats">
                    <span className="exp-type-card__count">
                      <i className="fas fa-receipt me-1" />{t.expenseCount}
                    </span>
                    {!t.isActive && <span className="exp-type-card__inactive-badge">غير نشط</span>}
                  </div>
                  <div className="exp-type-card__actions">
                    <button className="exp-icon-btn exp-icon-btn--blue"
                      onClick={() => { setEditType(t); setTypeForm(true); }}>
                      <i className="fas fa-pen" /></button>
                    <button className="exp-icon-btn exp-icon-btn--red"
                      onClick={() => setDeleteType(t)}>
                      <i className="fas fa-trash-can" /></button>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="col-12 col-md-6 col-lg-4">
            <button className="exp-type-add" onClick={() => { setEditType(undefined); setTypeForm(true); }}>
              <i className="fas fa-plus-circle" />
              <span>إضافة نوع جديد</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Modals ── */}
      {showExpForm  && <ExpenseFormModal expense={editExpense} expenseTypes={activeTypes}
        onClose={() => setExpForm(false)} onSaved={onSaved} showToast={showToast} />}
      {showTypeForm && <ExpenseTypeFormModal expenseType={editType}
        onClose={() => setTypeForm(false)} onSaved={onSaved} showToast={showToast} />}
      {deleteExp && <DeleteModal id={deleteExp.expenseID} label={deleteExp.expenseTypeTitle}
        mutation={DELETE_EXPENSE} onClose={() => setDeleteExp(undefined)}
        onDeleted={onSaved} showToast={showToast} />}
      {deleteType && <DeleteModal id={deleteType.expenseTypeID} label={deleteType.title}
        mutation={DELETE_EXPENSE_TYPE} onClose={() => setDeleteType(undefined)}
        onDeleted={onSaved} showToast={showToast} />}
    </div>
  );
};

export default ExpensesPage;