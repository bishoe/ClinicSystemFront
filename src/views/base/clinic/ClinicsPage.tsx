import React, { useState, useCallback, useEffect } from "react";
import { Clinic, CreateClinicInput, UpdateClinicInput } from "./clinic.types";
import { useClinics, useCreateClinic, useDeleteClinic, useSearchClinics, useToggleClinicActive, useUpdateClinic } from "./useClinics";
import PermissionGuard from "../Login/auth/PermissionGuard";
import { Permissions } from "../Login/auth/permissions";
 
 
// ─── Constants ─────────────────────────────────────────────────────────────────
const CURRENT_USER_ID = 1; // replace with auth context

// ─── ClinicForm ────────────────────────────────────────────────────────────────
interface ClinicFormProps {
  initial?: Clinic;
  onSave: (data: Omit<CreateClinicInput, "createdBy">) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
}

const ClinicForm: React.FC<ClinicFormProps> = ({ initial, onSave, onCancel, saving }) => {
  const [form, setForm] = useState({
    clinicName:  initial?.clinicName  ?? "",
    address:     initial?.address     ?? "",
    phoneNumber: initial?.phoneNumber ?? "",
  });

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clinicName.trim()) return;
    await onSave(form);
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.modalTitle}>{initial ? "✏️ تعديل العيادة" : "➕ إضافة عيادة جديدة"}</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            اسم العيادة *
            <input
              style={styles.input}
              value={form.clinicName}
              onChange={set("clinicName")}
              placeholder="مثال: عيادة النور"
              required
            />
          </label>
          <label style={styles.label}>
            العنوان
            <input
              style={styles.input}
              value={form.address}
              onChange={set("address")}
              placeholder="مثال: شارع التحرير، القاهرة"
            />
          </label>
          <label style={styles.label}>
            رقم التليفون
            <input
              style={styles.input}
              value={form.phoneNumber}
              onChange={set("phoneNumber")}
              placeholder="مثال: 01012345678"
            />
          </label>
          <div style={styles.formActions}>
            <button type="submit" style={styles.btnPrimary} disabled={saving}>
              {saving ? "⏳ جاري الحفظ..." : "💾 حفظ"}
            </button>
            <button type="button" style={styles.btnSecondary} onClick={onCancel}>
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── ClinicRow ──────────────────────────────────────────────────────────────────
interface ClinicRowProps {
  clinic: Clinic;
  onEdit: (c: Clinic) => void;
  onDelete: (c: Clinic) => void;
  onToggle: (c: Clinic) => void;
}

// const ClinicRow: React.FC<ClinicRowProps> = ({ clinic, onEdit, onDelete, onToggle }) => (
//   <tr style={styles.tr}>
//     <td style={styles.td}>{clinic.clinicID}</td>
//     <td style={{ ...styles.td, fontWeight: 600 }}>{clinic.clinicName}</td>
//     <td style={styles.td}>{clinic.address || "—"}</td>
//     <td style={styles.td}>{clinic.phoneNumber || "—"}</td>
//     <td style={styles.td}>
//       <span style={clinic.isActive ? styles.badgeActive : styles.badgeInactive}>
//         {clinic.isActive ? "✅ نشط" : "⛔ غير نشط"}
//       </span>
//     </td>
//     <td style={styles.td}>
//       <div style={styles.actions}>
//         <button style={styles.btnEdit}    onClick={() => onEdit(clinic)}>✏️</button>
//         <button style={styles.btnToggle}  onClick={() => onToggle(clinic)}>
//           {clinic.isActive ? "🔴" : "🟢"}
//         </button>
//         <button style={styles.btnDelete}  onClick={() => onDelete(clinic)}>🗑️</button>
//       </div>
//     </td>
//   </tr>
// );

// ─── ClinicsPage ────────────────────────────────────────────────────────────────
const ClinicRow: React.FC<ClinicRowProps> = ({ clinic, onEdit, onDelete, onToggle }) => (
  <tr style={styles.tr}>
    <td style={styles.td}>{clinic.clinicID}</td>
    <td style={{ ...styles.td, fontWeight: 600 }}>{clinic.clinicName}</td>
    <td style={styles.td}>{clinic.address || "—"}</td>
    <td style={styles.td}>{clinic.phoneNumber || "—"}</td>
    <td style={styles.td}>
      <span style={clinic.isActive ? styles.badgeActive : styles.badgeInactive}>
        {clinic.isActive ? "✅ نشط" : "⛔ غير نشط"}
      </span>
    </td>
    <td style={styles.td}>
      <div style={styles.actions}>
        <PermissionGuard permission={Permissions.Clinics.Update}>
          <button style={styles.btnEdit} onClick={() => onEdit(clinic)}>✏️</button>
        </PermissionGuard>
        <PermissionGuard permission={Permissions.Clinics.Update}>
          <button style={styles.btnToggle} onClick={() => onToggle(clinic)}>
            {clinic.isActive ? "🔴" : "🟢"}
          </button>
        </PermissionGuard>
        <PermissionGuard permission={Permissions.Clinics.Delete}>
          <button style={styles.btnDelete} onClick={() => onDelete(clinic)}>🗑️</button>
        </PermissionGuard>
      </div>
    </td>
  </tr>
);
const ClinicsPage: React.FC = () => {
  const { clinics, loading, error, refetch } = useClinics();
  const { createClinic, loading: creating }  = useCreateClinic();
  const { updateClinic, loading: updating }  = useUpdateClinic();
  const { deleteClinic, loading: deleting }  = useDeleteClinic();
  const { toggleActive }                     = useToggleClinicActive();
  const { search, results, loading: searching } = useSearchClinics();

  const [showForm,   setShowForm]   = useState(false);
  const [editTarget, setEditTarget] = useState<Clinic | undefined>();
  const [keyword,    setKeyword]    = useState("");
  const [toast,      setToast]      = useState<{ msg: string; type: "ok" | "err" } | null>(null);

  // ── Debounced search ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!keyword.trim()) return;
    const t = setTimeout(() => search(keyword), 400);
    return () => clearTimeout(t);
  }, [keyword, search]);

  const displayedClinics = keyword.trim() ? results : clinics;

  // ── Toast ──────────────────────────────────────────────────────────────────
  const notify = useCallback((msg: string, type: "ok" | "err" = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSave = async (data: Omit<CreateClinicInput, "createdBy">) => {
    try {
      if (editTarget) {
        await updateClinic({ ...data, clinicID: editTarget.clinicID, updatedBy: CURRENT_USER_ID } as UpdateClinicInput);
        notify("✅ تم تعديل العيادة بنجاح");
      } else {
        await createClinic({ ...data, createdBy: CURRENT_USER_ID });
        notify("✅ تم إضافة العيادة بنجاح");
      }
      setShowForm(false);
      setEditTarget(undefined);
    } catch (e: any) {
      notify(e.message, "err");
    }
  };

  const handleDelete = async (clinic: Clinic) => {
    if (!confirm(`هل تريد حذف "${clinic.clinicName}"؟`)) return;
    try {
      await deleteClinic({ clinicID: clinic.clinicID, deletedBy: CURRENT_USER_ID });
      notify("🗑️ تم حذف العيادة");
    } catch (e: any) {
      notify(e.message, "err");
    }
  };

  const handleToggle = async (clinic: Clinic) => {
    try {
      await toggleActive({ clinicID: clinic.clinicID, updatedBy: CURRENT_USER_ID });
      notify(`🔄 تم ${clinic.isActive ? "إيقاف" : "تفعيل"} العيادة`);
    } catch (e: any) {
      notify(e.message, "err");
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>🏥 إدارة العيادات</h1>
      <PermissionGuard permission={Permissions.Clinics.Create}>
  <button style={styles.btnPrimary} onClick={() => { setEditTarget(undefined); setShowForm(true); }}>
    ➕ إضافة عيادة
  </button>
</PermissionGuard>
      </div>

      {/* Search */}
      <div style={styles.searchWrap}>
        <input
          style={styles.searchInput}
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          placeholder="🔍 ابحث بالاسم أو العنوان أو التليفون..."
        />
        {keyword && (
          <button style={styles.clearBtn} onClick={() => setKeyword("")}>✕</button>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div style={toast.type === "ok" ? styles.toastOk : styles.toastErr}>
          {toast.msg}
        </div>
      )}

      {/* Table */}
      {loading || searching ? (
        <div style={styles.center}>⏳ جاري التحميل...</div>
      ) : error ? (
        <div style={styles.errorBox}>❌ خطأ: {error.message}</div>
      ) : displayedClinics.length === 0 ? (
        <div style={styles.center}>لا توجد عيادات</div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>#</th>
                <th style={styles.th}>الاسم</th>
                <th style={styles.th}>العنوان</th>
                <th style={styles.th}>التليفون</th>
                <th style={styles.th}>الحالة</th>
                <th style={styles.th}>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {displayedClinics.map((c: Clinic)  => (
                <ClinicRow
                  key={c.clinicID}
                  clinic={c}
                  onEdit={cl => { setEditTarget(cl); setShowForm(true); }}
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
        <ClinicForm
          initial={editTarget}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditTarget(undefined); }}
          saving={creating || updating}
        />
      )}
    </div>
  );
};

export default ClinicsPage;

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  page:        { padding: "24px", fontFamily: "Tajawal, sans-serif", direction: "rtl", minHeight: "100vh", background: "#f5f7fb" },
  header:      { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  title:       { fontSize: 26, fontWeight: 700, color: "#1a2b4a", margin: 0 },

  searchWrap:  { position: "relative", marginBottom: 20, maxWidth: 400 },
  searchInput: { width: "100%", padding: "10px 16px", borderRadius: 8, border: "1px solid #d0d7e3", fontSize: 15, outline: "none", boxSizing: "border-box" },
  clearBtn:    { position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "#888" },

  tableWrap:   { overflowX: "auto", borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,.08)" },
  table:       { width: "100%", borderCollapse: "collapse", background: "#fff" },
  thead:       { background: "#1a2b4a" },
  th:          { padding: "14px 16px", color: "#fff", textAlign: "right", fontWeight: 600, fontSize: 14 },
  tr:          { borderBottom: "1px solid #edf0f7" },
  td:          { padding: "12px 16px", fontSize: 14, color: "#333", verticalAlign: "middle" },

  badgeActive:   { background: "#e6f9ee", color: "#1a7a4a", padding: "3px 10px", borderRadius: 20, fontSize: 13, fontWeight: 600 },
  badgeInactive: { background: "#fde8e8", color: "#c0392b", padding: "3px 10px", borderRadius: 20, fontSize: 13, fontWeight: 600 },

  actions:  { display: "flex", gap: 6 },
  btnEdit:  { background: "#eaf2ff", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 16 },
  btnToggle:{ background: "#fff8e1", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 16 },
  btnDelete:{ background: "#fde8e8", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontSize: 16 },

  btnPrimary:   { background: "#1a2b4a", color: "#fff", border: "none", borderRadius: 8, padding: "10px 22px", cursor: "pointer", fontSize: 15, fontWeight: 600 },
  btnSecondary: { background: "#edf0f7", color: "#333",  border: "none", borderRadius: 8, padding: "10px 22px", cursor: "pointer", fontSize: 15 },

  overlay:    { position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 },
  modal:      { background: "#fff", borderRadius: 14, padding: 32, width: "100%", maxWidth: 480, boxShadow: "0 8px 40px rgba(0,0,0,.18)" },
  modalTitle: { fontSize: 20, fontWeight: 700, marginBottom: 20, color: "#1a2b4a" },
  form:       { display: "flex", flexDirection: "column", gap: 16 },
  label:      { display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600, color: "#444" },
  input:      { padding: "10px 14px", borderRadius: 8, border: "1px solid #d0d7e3", fontSize: 15, outline: "none" },
  formActions:{ display: "flex", gap: 12, marginTop: 8 },

  toastOk:  { background: "#d4edda", color: "#155724", padding: "12px 20px", borderRadius: 8, marginBottom: 16, fontWeight: 600 },
  toastErr: { background: "#f8d7da", color: "#721c24", padding: "12px 20px", borderRadius: 8, marginBottom: 16, fontWeight: 600 },
  errorBox: { background: "#f8d7da", color: "#721c24", padding: 16, borderRadius: 8, textAlign: "center" },
  center:   { textAlign: "center", padding: 40, color: "#888", fontSize: 16 },
};
