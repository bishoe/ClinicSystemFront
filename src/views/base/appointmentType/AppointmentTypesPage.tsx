import React, { useState, useEffect, useCallback } from "react";
import { AppointmentType, CreateAppointmentTypeInput } from "./appointmentType.types";
import { useAppointmentTypes, useCreateAppointmentType, useDeleteAppointmentType, useSearchAppointmentTypes, useToggleAppointmentTypeActive, useUpdateAppointmentType } from "./useAppointmentTypes";
import { Permissions } from "../Login/auth/permissions";
import PermissionGuard from "../Login/auth/PermissionGuard";
 

const CURRENT_USER_ID = 1; // استبدله بـ auth context

// ─── Duration Badge ───────────────────────────────────────────────────────────
const DurationBadge: React.FC<{ minutes: number }> = ({ minutes }) => (
  <span style={S.durationBadge}>⏱ {minutes} دقيقة</span>
);

// ─── Form Modal ───────────────────────────────────────────────────────────────
interface FormProps {
  initial?: AppointmentType;
  onSave: (d: Omit<CreateAppointmentTypeInput, "createdBy">) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}

const AppointmentTypeForm: React.FC<FormProps> = ({ initial, onSave, onCancel, saving }) => {
  const [typeName,               setTypeName]               = useState(initial?.typeName ?? "");
  const [defaultDurationMinutes, setDefaultDurationMinutes] = useState(initial?.defaultDurationMinutes ?? 30);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typeName.trim()) return;
    await onSave({ typeName, defaultDurationMinutes });
  };

  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <h2 style={S.modalTitle}>
          {initial ? "✏️ تعديل نوع الموعد" : "➕ إضافة نوع موعد جديد"}
        </h2>
        <form onSubmit={handleSubmit} style={S.form}>

          {/* اسم النوع */}
          <label style={S.label}>
            اسم النوع *
            <input
              style={S.input}
              value={typeName}
              onChange={e => setTypeName(e.target.value)}
              placeholder="مثال: كشف، متابعة، استشارة..."
              required
            />
          </label>

          {/* المدة الافتراضية */}
          <label style={S.label}>
            المدة الافتراضية (بالدقائق) *
            <div style={S.durationRow}>
              {[15, 20, 30, 45, 60].map(v => (
                <button
                  key={v}
                  type="button"
                  style={defaultDurationMinutes === v ? S.durationBtnActive : S.durationBtn}
                  onClick={() => setDefaultDurationMinutes(v)}
                >
                  {v}د
                </button>
              ))}
              <input
                style={{ ...S.input, width: 80 }}
                type="number"
                min={5}
                max={240}
                value={defaultDurationMinutes}
                onChange={e => setDefaultDurationMinutes(Number(e.target.value))}
              />
            </div>
          </label>

          {/* Preview */}
          <div style={S.preview}>
            <span>👁️ معاينة:</span>
            <strong>{typeName || "اسم النوع"}</strong>
            <DurationBadge minutes={defaultDurationMinutes} />
          </div>

          <div style={S.formActions}>
            <button type="submit" style={S.btnPrimary} disabled={saving}>
              {saving ? "⏳ جاري الحفظ..." : "💾 حفظ"}
            </button>
            <button type="button" style={S.btnSecondary} onClick={onCancel}>
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Row ──────────────────────────────────────────────────────────────────────
interface RowProps {
  item: AppointmentType;
  onEdit: (i: AppointmentType) => void;
  onDelete: (i: AppointmentType) => void;
  onToggle: (i: AppointmentType) => void;
}
const AppointmentTypeRow: React.FC<RowProps> = ({ item, onEdit, onDelete, onToggle }) => (
  <tr style={S.tr}>
    <td style={S.td}>{item.appointmentTypeID}</td>
    <td style={{ ...S.td, fontWeight: 700 }}>{item.typeName}</td>
    <td style={S.td}><DurationBadge minutes={item.defaultDurationMinutes} /></td>
    <td style={S.td}>
      <span style={item.isActive ? S.badgeActive : S.badgeInactive}>
        {item.isActive ? "✅ نشط" : "⛔ موقوف"}
      </span>
    </td>
    <td style={S.td}>
      {/* <div style={S.actions}>
        <button style={S.btnEdit}   onClick={() => onEdit(item)}   title="تعديل">✏️</button>
        <button style={S.btnToggle} onClick={() => onToggle(item)} title={item.isActive ? "إيقاف" : "تفعيل"}>
          {item.isActive ? "🔴" : "🟢"}
        </button>
        <button style={S.btnDelete} onClick={() => onDelete(item)} title="حذف">🗑️</button>
      </div> */}
      <div style={S.actions}>
  <PermissionGuard permission={Permissions.AppointmentTypes.Update}>
    <button style={S.btnEdit} onClick={() => onEdit(item)} title="تعديل">✏️</button>
  </PermissionGuard>
  <PermissionGuard permission={Permissions.AppointmentTypes.Update}>
    <button style={S.btnToggle} onClick={() => onToggle(item)} title={item.isActive ? "إيقاف" : "تفعيل"}>
      {item.isActive ? "🔴" : "🟢"}
    </button>
  </PermissionGuard>
  <PermissionGuard permission={Permissions.AppointmentTypes.Delete}>
    <button style={S.btnDelete} onClick={() => onDelete(item)} title="حذف">🗑️</button>
  </PermissionGuard>
</div>

    </td>
  </tr>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyState: React.FC<{ searching: boolean }> = ({ searching }) => (
  <div style={S.emptyState}>
    <div style={{ fontSize: 48 }}>📋</div>
    <p>{searching ? "لا توجد نتائج للبحث" : "لا توجد أنواع مواعيد بعد"}</p>
    {!searching && <p style={{ fontSize: 13, color: "#aaa" }}>اضغط «إضافة» لإضافة أول نوع موعد</p>}
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const AppointmentTypesPage: React.FC = () => {
  const { appointmentTypes, loading, error }      = useAppointmentTypes();
  const { createAppointmentType, loading: crtLd } = useCreateAppointmentType();
  const { updateAppointmentType, loading: updLd } = useUpdateAppointmentType();
  const { deleteAppointmentType, loading: delLd } = useDeleteAppointmentType();
  const { toggleActive }                          = useToggleAppointmentTypeActive();
  const { search, results, loading: srchLd }      = useSearchAppointmentTypes();

  const [showForm,   setShowForm]   = useState(false);
  const [editTarget, setEditTarget] = useState<AppointmentType | undefined>();
  const [keyword,    setKeyword]    = useState("");
  const [toast,      setToast]      = useState<{ msg: string; ok: boolean } | null>(null);

  // Debounce search
  useEffect(() => {
    if (!keyword.trim()) return;
    const t = setTimeout(() => search(keyword), 400);
    return () => clearTimeout(t);
  }, [keyword, search]);

  const displayed = keyword.trim() ? results : appointmentTypes;

  const notify = useCallback((msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleSave = async (data: Omit<CreateAppointmentTypeInput, "createdBy">) => {
    try {
      if (editTarget) {
        await updateAppointmentType({
          appointmentTypeID:     editTarget.appointmentTypeID,
          typeName:              data.typeName,
          defaultDurationMinutes: data.defaultDurationMinutes,
          updatedBy:             CURRENT_USER_ID,
        });
        notify("✅ تم تعديل نوع الموعد بنجاح");
      } else {
        await createAppointmentType({ ...data, createdBy: CURRENT_USER_ID });
        notify("✅ تم إضافة نوع الموعد بنجاح");
      }
      setShowForm(false);
      setEditTarget(undefined);
    } catch (e: any) { notify(e.message, false); }
  };

  const handleDelete = async (item: AppointmentType) => {
    if (!confirm(`هل تريد حذف "${item.typeName}"؟`)) return;
    try {
      await deleteAppointmentType({ appointmentTypeID: item.appointmentTypeID, deletedBy: CURRENT_USER_ID });
      notify("🗑️ تم الحذف");
    } catch (e: any) { notify(e.message, false); }
  };

  const handleToggle = async (item: AppointmentType) => {
    try {
      await toggleActive({ appointmentTypeID: item.appointmentTypeID, updatedBy: CURRENT_USER_ID });
      notify(`🔄 تم ${item.isActive ? "إيقاف" : "تفعيل"} نوع الموعد`);
    } catch (e: any) { notify(e.message, false); }
  };

  const isLoading = loading || srchLd || crtLd || updLd || delLd;

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={S.title}>📋 أنواع المواعيد</h1>
          <p style={S.subtitle}>إدارة أنواع مواعيد العيادة والمدد الافتراضية</p>
        </div>
      <PermissionGuard permission={Permissions.AppointmentTypes.Create}>
  <button style={S.btnPrimary} onClick={() => { setEditTarget(undefined); setShowForm(true); }}>
    ➕ إضافة نوع
  </button>
</PermissionGuard>

      </div>

      {/* Stats */}
      <div style={S.statsRow}>
        <div style={S.statCard}>
          <span style={S.statNum}>{appointmentTypes.length}</span>
          <span style={S.statLbl}>إجمالي الأنواع</span>
        </div>
        <div style={S.statCard}>
          <span style={S.statNum}>{appointmentTypes.filter((a: AppointmentType) => a.isActive).length}</span>
          <span style={S.statLbl}>أنواع نشطة</span>
        </div>
        <div style={S.statCard}>
          <span style={S.statNum}>
            {appointmentTypes.length
              ? Math.round(appointmentTypes.reduce((s, a) => s + a.defaultDurationMinutes, 0) / appointmentTypes.length)
              : 0}د
          </span>
          <span style={S.statLbl}>متوسط المدة</span>
        </div>
      </div>

      {/* Search */}
      <div style={S.searchWrap}>
        <input
          style={S.searchInput}
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          placeholder="🔍 ابحث باسم نوع الموعد..."
        />
        {keyword && <button style={S.clearBtn} onClick={() => setKeyword("")}>✕</button>}
      </div>

      {/* Toast */}
      {toast && <div style={toast.ok ? S.toastOk : S.toastErr}>{toast.msg}</div>}

      {/* Content */}
      {isLoading ? (
        <div style={S.center}>⏳ جاري التحميل...</div>
      ) : error ? (
        <div style={S.errorBox}>❌ خطأ: {error.message}</div>
      ) : displayed.length === 0 ? (
        <EmptyState searching={!!keyword.trim()} />
      ) : (
        <div style={S.tableWrap}>
          <table style={S.table}>
            <thead>
              <tr style={S.thead}>
                <th style={S.th}>#</th>
                <th style={S.th}>اسم النوع</th>
                <th style={S.th}>المدة الافتراضية</th>
                <th style={S.th}>الحالة</th>
                <th style={S.th}>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((item: AppointmentType) => (
                <AppointmentTypeRow
                  key={item.appointmentTypeID}
                  item={item}
                  onEdit={i => { setEditTarget(i); setShowForm(true); }}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <AppointmentTypeForm
          initial={editTarget}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditTarget(undefined); }}
          saving={crtLd || updLd}
        />
      )}
    </div>
  );
};

export default AppointmentTypesPage;

// ─── Styles ────────────────────────────────────────────────────────────────────
const S: Record<string, React.CSSProperties> = {
  page:       { padding: 24, fontFamily: "Tajawal, sans-serif", direction: "rtl", minHeight: "100vh", background: "#f5f7fb" },
  header:     { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  title:      { fontSize: 26, fontWeight: 700, color: "#1a2b4a", margin: 0 },
  subtitle:   { fontSize: 13, color: "#888", marginTop: 4 },

  statsRow:   { display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" },
  statCard:   { background: "#fff", borderRadius: 12, padding: "16px 24px", minWidth: 120, boxShadow: "0 2px 8px rgba(0,0,0,.06)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 },
  statNum:    { fontSize: 28, fontWeight: 700, color: "#1a2b4a" },
  statLbl:    { fontSize: 12, color: "#888" },

  searchWrap:  { position: "relative", marginBottom: 20, maxWidth: 400 },
  searchInput: { width: "100%", padding: "10px 16px", borderRadius: 8, border: "1px solid #d0d7e3", fontSize: 15, outline: "none", boxSizing: "border-box" },
  clearBtn:    { position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "#888" },

  tableWrap:  { overflowX: "auto", borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,.08)" },
  table:      { width: "100%", borderCollapse: "collapse", background: "#fff" },
  thead:      { background: "#1a2b4a" },
  th:         { padding: "14px 16px", color: "#fff", textAlign: "right", fontWeight: 600, fontSize: 14 },
  tr:         { borderBottom: "1px solid #edf0f7", transition: "background .15s" },
  td:         { padding: "12px 16px", fontSize: 14, color: "#333", verticalAlign: "middle" },

  durationBadge: { background: "#eef4ff", color: "#2563eb", padding: "3px 10px", borderRadius: 20, fontSize: 13, fontWeight: 600 },
  badgeActive:   { background: "#e6f9ee", color: "#1a7a4a", padding: "3px 10px", borderRadius: 20, fontSize: 13, fontWeight: 600 },
  badgeInactive: { background: "#fde8e8", color: "#c0392b", padding: "3px 10px", borderRadius: 20, fontSize: 13, fontWeight: 600 },

  actions:  { display: "flex", gap: 6 },
  btnEdit:  { background: "#eaf2ff", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 15 },
  btnToggle:{ background: "#fff8e1", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 15 },
  btnDelete:{ background: "#fde8e8", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 15 },

  btnPrimary:   { background: "#1a2b4a", color: "#fff", border: "none", borderRadius: 8, padding: "10px 22px", cursor: "pointer", fontSize: 15, fontWeight: 600 },
  btnSecondary: { background: "#edf0f7", color: "#333", border: "none", borderRadius: 8, padding: "10px 22px", cursor: "pointer", fontSize: 15 },

  overlay:    { position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal:      { background: "#fff", borderRadius: 16, padding: 32, width: "100%", maxWidth: 500, boxShadow: "0 8px 40px rgba(0,0,0,.18)" },
  modalTitle: { fontSize: 20, fontWeight: 700, marginBottom: 20, color: "#1a2b4a" },
  form:       { display: "flex", flexDirection: "column", gap: 18 },
  label:      { display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600, color: "#444" },
  input:      { padding: "10px 14px", borderRadius: 8, border: "1px solid #d0d7e3", fontSize: 15, outline: "none" },
  formActions:{ display: "flex", gap: 12, marginTop: 8 },

  durationRow:      { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 6 },
  durationBtn:      { padding: "6px 12px", borderRadius: 8, border: "1px solid #d0d7e3", background: "#f5f7fb", cursor: "pointer", fontFamily: "Tajawal, sans-serif", fontSize: 13 },
  durationBtnActive:{ padding: "6px 12px", borderRadius: 8, border: "2px solid #1a2b4a", background: "#1a2b4a", color: "#fff", cursor: "pointer", fontFamily: "Tajawal, sans-serif", fontSize: 13 },

  preview:    { background: "#f5f7fb", borderRadius: 8, padding: "10px 14px", display: "flex", gap: 10, alignItems: "center", fontSize: 14, color: "#555" },

  toastOk:    { background: "#d4edda", color: "#155724", padding: "12px 20px", borderRadius: 8, marginBottom: 16, fontWeight: 600 },
  toastErr:   { background: "#f8d7da", color: "#721c24", padding: "12px 20px", borderRadius: 8, marginBottom: 16, fontWeight: 600 },
  errorBox:   { background: "#f8d7da", color: "#721c24", padding: 16, borderRadius: 8, textAlign: "center" },
  center:     { textAlign: "center", padding: 40, color: "#888", fontSize: 16 },
  emptyState: { textAlign: "center", padding: "60px 20px", color: "#aaa" },
};
