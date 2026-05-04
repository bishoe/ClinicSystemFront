import React, { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { CREATE_ROLE, DELETE_ROLE, GET_ROLES, UPDATE_ROLE } from "./RolesQuery";
 
interface Role {
  RoleId: number;
  name: string;
  isActive: boolean;
}

export default function RolesPage() {
  const { data, loading, error, refetch } = useQuery(GET_ROLES);
  const [createRole] = useMutation(CREATE_ROLE);
  const [updateRole] = useMutation(UPDATE_ROLE);
  const [deleteRole] = useMutation(DELETE_ROLE);

  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formName, setFormName] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Role | null>(null);

  const roles: Role[] = data?.roles ?? [];
  const filtered = roles.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const openCreate = () => {
    setEditingRole(null);
    setFormName("");
    setFormActive(true);
    setShowModal(true);
  };

  const openEdit = (role: Role) => {
    setEditingRole(role);
    setFormName(role.name);
    setFormActive(role.isActive);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRole(null);
  };

  const handleSubmit = async () => {
    if (!formName.trim()) return;
    setSubmitting(true);
    try {
      if (editingRole) {
        await updateRole({
          variables: { id: editingRole.RoleId, name: formName, isActive: formActive },
        });
        showToast("تم تحديث الدور بنجاح");
      } else {
        await createRole({ variables: { name: formName } });
        showToast("تم إضافة الدور بنجاح");
      }
      await refetch();
      closeModal();
    } catch {
      showToast("حدث خطأ، حاول مرة أخرى", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (role: Role) => {
    setConfirmDelete(null);
    try {
      await deleteRole({ variables: { id: role.RoleId } });
      showToast("تم حذف الدور بنجاح");
      await refetch();
    } catch {
      showToast("فشل حذف الدور", "error");
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .rp-root {
          font-family: 'Cairo', sans-serif;
          direction: rtl;
          min-height: 100vh;
          background: #0d1117;
          color: #e6edf3;
          padding: 2rem;
          position: relative;
          overflow-x: hidden;
        }

        /* Subtle grid background */
        .rp-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(30,215,96,.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30,215,96,.03) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
          z-index: 0;
        }

        .rp-container {
          max-width: 900px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        /* Header */
        .rp-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 2.5rem;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .rp-title-block {}
        .rp-label {
          font-size: .7rem;
          letter-spacing: .2em;
          text-transform: uppercase;
          color: #1ed760;
          font-weight: 700;
          margin-bottom: .3rem;
        }
        .rp-title {
          font-size: 2rem;
          font-weight: 900;
          color: #fff;
          line-height: 1.1;
        }
        .rp-title span { color: #1ed760; }

        .rp-add-btn {
          display: flex;
          align-items: center;
          gap: .5rem;
          background: #1ed760;
          color: #0d1117;
          border: none;
          padding: .7rem 1.4rem;
          border-radius: 8px;
          font-family: 'Cairo', sans-serif;
          font-size: .95rem;
          font-weight: 700;
          cursor: pointer;
          transition: background .2s, transform .1s;
          white-space: nowrap;
        }
        .rp-add-btn:hover { background: #17c154; transform: translateY(-1px); }
        .rp-add-btn:active { transform: translateY(0); }

        /* Search */
        .rp-search-wrap {
          position: relative;
          margin-bottom: 1.5rem;
        }
        .rp-search-icon {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #8b949e;
          font-size: 1rem;
          pointer-events: none;
        }
        .rp-search {
          width: 100%;
          background: #161b22;
          border: 1px solid #30363d;
          border-radius: 8px;
          color: #e6edf3;
          font-family: 'Cairo', sans-serif;
          font-size: .95rem;
          padding: .75rem 2.8rem .75rem 1rem;
          outline: none;
          transition: border-color .2s;
          direction: rtl;
        }
        .rp-search:focus { border-color: #1ed760; }
        .rp-search::placeholder { color: #484f58; }

        /* Stats bar */
        .rp-stats {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }
        .rp-stat {
          background: #161b22;
          border: 1px solid #30363d;
          border-radius: 8px;
          padding: .5rem 1rem;
          font-size: .82rem;
          color: #8b949e;
          display: flex;
          align-items: center;
          gap: .4rem;
        }
        .rp-stat strong { color: #e6edf3; }
        .rp-stat-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          display: inline-block;
        }
        .rp-stat-dot.active { background: #1ed760; }
        .rp-stat-dot.inactive { background: #f85149; }

        /* Table */
        .rp-table-wrap {
          background: #161b22;
          border: 1px solid #30363d;
          border-radius: 12px;
          overflow: hidden;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        thead tr {
          background: #0d1117;
          border-bottom: 1px solid #30363d;
        }
        th {
          padding: .9rem 1.2rem;
          text-align: right;
          font-size: .75rem;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: #8b949e;
          font-weight: 700;
        }
        tbody tr {
          border-bottom: 1px solid #21262d;
          transition: background .15s;
        }
        tbody tr:last-child { border-bottom: none; }
        tbody tr:hover { background: #1c2128; }
        td {
          padding: .9rem 1.2rem;
          font-size: .92rem;
          color: #c9d1d9;
        }

        .rp-id-badge {
          background: #0d1117;
          border: 1px solid #30363d;
          border-radius: 5px;
          padding: .15rem .5rem;
          font-size: .78rem;
          color: #8b949e;
          font-family: monospace;
        }

        .rp-name {
          font-weight: 600;
          color: #e6edf3;
        }

        .rp-badge {
          display: inline-flex;
          align-items: center;
          gap: .35rem;
          padding: .25rem .75rem;
          border-radius: 20px;
          font-size: .78rem;
          font-weight: 700;
        }
        .rp-badge.active {
          background: rgba(30,215,96,.12);
          color: #1ed760;
          border: 1px solid rgba(30,215,96,.25);
        }
        .rp-badge.inactive {
          background: rgba(248,81,73,.1);
          color: #f85149;
          border: 1px solid rgba(248,81,73,.2);
        }
        .rp-badge-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .rp-actions {
          display: flex;
          gap: .5rem;
          justify-content: flex-end;
        }
        .rp-btn-icon {
          background: transparent;
          border: 1px solid #30363d;
          border-radius: 6px;
          color: #8b949e;
          width: 34px; height: 34px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          font-size: .85rem;
          transition: all .2s;
        }
        .rp-btn-icon.edit:hover { border-color: #1ed760; color: #1ed760; background: rgba(30,215,96,.08); }
        .rp-btn-icon.del:hover { border-color: #f85149; color: #f85149; background: rgba(248,81,73,.08); }

        /* Empty / loading / error */
        .rp-state {
          text-align: center;
          padding: 3rem 1rem;
          color: #8b949e;
        }
        .rp-state-icon { font-size: 2.5rem; margin-bottom: .75rem; }
        .rp-state p { font-size: .9rem; }

        /* Spinner */
        .rp-spinner {
          width: 36px; height: 36px;
          border: 3px solid #30363d;
          border-top-color: #1ed760;
          border-radius: 50%;
          animation: spin .7s linear infinite;
          margin: 0 auto 1rem;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Modal overlay */
        .rp-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.7);
          backdrop-filter: blur(4px);
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          animation: fadeIn .2s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } }

        .rp-modal {
          background: #161b22;
          border: 1px solid #30363d;
          border-radius: 14px;
          width: 100%;
          max-width: 440px;
          padding: 1.75rem;
          animation: slideUp .25s ease;
          direction: rtl;
        }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } }

        .rp-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }
        .rp-modal-title {
          font-size: 1.1rem;
          font-weight: 700;
          color: #fff;
        }
        .rp-modal-close {
          background: transparent;
          border: none;
          color: #8b949e;
          font-size: 1.1rem;
          cursor: pointer;
          padding: .25rem;
          transition: color .2s;
        }
        .rp-modal-close:hover { color: #e6edf3; }

        .rp-field { margin-bottom: 1.2rem; }
        .rp-field label {
          display: block;
          font-size: .82rem;
          font-weight: 600;
          color: #8b949e;
          margin-bottom: .4rem;
          letter-spacing: .05em;
        }
        .rp-input {
          width: 100%;
          background: #0d1117;
          border: 1px solid #30363d;
          border-radius: 8px;
          color: #e6edf3;
          font-family: 'Cairo', sans-serif;
          font-size: .95rem;
          padding: .7rem 1rem;
          outline: none;
          transition: border-color .2s;
          direction: rtl;
        }
        .rp-input:focus { border-color: #1ed760; }

        /* Toggle */
        .rp-toggle-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #0d1117;
          border: 1px solid #30363d;
          border-radius: 8px;
          padding: .7rem 1rem;
        }
        .rp-toggle-label { font-size: .9rem; color: #c9d1d9; }
        .rp-toggle {
          position: relative;
          width: 42px; height: 24px;
          cursor: pointer;
        }
        .rp-toggle input { opacity: 0; width: 0; height: 0; }
        .rp-slider {
          position: absolute;
          inset: 0;
          background: #30363d;
          border-radius: 12px;
          transition: background .2s;
        }
        .rp-slider::before {
          content: '';
          position: absolute;
          width: 18px; height: 18px;
          border-radius: 50%;
          background: #fff;
          top: 3px; right: 3px;
          transition: transform .2s;
        }
        .rp-toggle input:checked + .rp-slider { background: #1ed760; }
        .rp-toggle input:checked + .rp-slider::before { transform: translateX(-18px); }

        .rp-modal-actions {
          display: flex;
          gap: .75rem;
          margin-top: 1.5rem;
        }
        .rp-btn-primary {
          flex: 1;
          background: #1ed760;
          color: #0d1117;
          border: none;
          padding: .75rem;
          border-radius: 8px;
          font-family: 'Cairo', sans-serif;
          font-size: .95rem;
          font-weight: 700;
          cursor: pointer;
          transition: background .2s;
          display: flex; align-items: center; justify-content: center; gap: .4rem;
        }
        .rp-btn-primary:hover:not(:disabled) { background: #17c154; }
        .rp-btn-primary:disabled { opacity: .5; cursor: not-allowed; }
        .rp-btn-cancel {
          flex: 1;
          background: transparent;
          color: #8b949e;
          border: 1px solid #30363d;
          padding: .75rem;
          border-radius: 8px;
          font-family: 'Cairo', sans-serif;
          font-size: .95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all .2s;
        }
        .rp-btn-cancel:hover { border-color: #8b949e; color: #e6edf3; }

        /* Confirm delete modal */
        .rp-confirm-body { text-align: center; }
        .rp-confirm-icon { font-size: 2.5rem; margin-bottom: .75rem; }
        .rp-confirm-title { font-size: 1.1rem; font-weight: 700; color: #fff; margin-bottom: .5rem; }
        .rp-confirm-text { font-size: .88rem; color: #8b949e; margin-bottom: 1.5rem; }
        .rp-confirm-text strong { color: #f85149; }
        .rp-btn-danger {
          flex: 1;
          background: #f85149;
          color: #fff;
          border: none;
          padding: .75rem;
          border-radius: 8px;
          font-family: 'Cairo', sans-serif;
          font-size: .95rem;
          font-weight: 700;
          cursor: pointer;
          transition: background .2s;
        }
        .rp-btn-danger:hover { background: #da3633; }

        /* Toast */
        .rp-toast {
          position: fixed;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          padding: .75rem 1.5rem;
          border-radius: 8px;
          font-size: .9rem;
          font-weight: 600;
          z-index: 200;
          display: flex;
          align-items: center;
          gap: .5rem;
          animation: toastIn .3s ease;
          white-space: nowrap;
          box-shadow: 0 8px 24px rgba(0,0,0,.4);
        }
        @keyframes toastIn { from { transform: translateX(-50%) translateY(12px); opacity: 0; } }
        .rp-toast.success { background: #1a3a26; border: 1px solid #1ed760; color: #1ed760; }
        .rp-toast.error { background: #3a1a1a; border: 1px solid #f85149; color: #f85149; }

        @media (max-width: 600px) {
          .rp-root { padding: 1rem; }
          .rp-title { font-size: 1.5rem; }
          th:nth-child(1), td:nth-child(1) { display: none; }
        }
      `}</style>

      <div className="rp-root">
        <div className="rp-container">

          {/* Header */}
          <div className="rp-header">
            <div className="rp-title-block">
              <div className="rp-label">لوحة التحكم</div>
              <div className="rp-title">إدارة <span>الأدوار</span></div>
            </div>
            <button className="rp-add-btn" onClick={openCreate}>
              <span>＋</span> إضافة دور
            </button>
          </div>

          {/* Search */}
          <div className="rp-search-wrap">
            <span className="rp-search-icon">🔍</span>
            <input
              className="rp-search"
              placeholder="البحث عن دور..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Stats */}
          {!loading && !error && (
            <div className="rp-stats">
              <div className="rp-stat">
                الكل: <strong>{roles.length}</strong>
              </div>
              <div className="rp-stat">
                <span className="rp-stat-dot active" />
                نشط: <strong>{roles.filter((r) => r.isActive).length}</strong>
              </div>
              <div className="rp-stat">
                <span className="rp-stat-dot inactive" />
                معطّل: <strong>{roles.filter((r) => !r.isActive).length}</strong>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="rp-table-wrap">
            {loading ? (
              <div className="rp-state">
                <div className="rp-spinner" />
                <p>جارٍ تحميل البيانات...</p>
              </div>
            ) : error ? (
              <div className="rp-state">
                <div className="rp-state-icon">⚠️</div>
                <p>حدث خطأ أثناء جلب البيانات</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rp-state">
                <div className="rp-state-icon">📂</div>
                <p>{search ? "لا توجد نتائج مطابقة" : "لا توجد أدوار بعد"}</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>اسم الدور</th>
                    <th>الحالة</th>
                    <th style={{ textAlign: "left" }}>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((role) => (
                    <tr key={role.RoleId}>
                      <td><span className="rp-id-badge">{role.RoleId}</span></td>
                      <td><span className="rp-name">{role.name}</span></td>
                      <td>
                        <span className={`rp-badge ${role.isActive ? "active" : "inactive"}`}>
                          <span className="rp-badge-dot" />
                          {role.isActive ? "نشط" : "معطّل"}
                        </span>
                      </td>
                      <td>
                        <div className="rp-actions">
                          <button
                            className="rp-btn-icon edit"
                            title="تعديل"
                            onClick={() => openEdit(role)}
                          >✏️</button>
                          <button
                            className="rp-btn-icon del"
                            title="حذف"
                            onClick={() => setConfirmDelete(role)}
                          >🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="rp-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="rp-modal">
            <div className="rp-modal-header">
              <div className="rp-modal-title">
                {editingRole ? "تعديل الدور" : "إضافة دور جديد"}
              </div>
              <button className="rp-modal-close" onClick={closeModal}>✕</button>
            </div>

            <div className="rp-field">
              <label>اسم الدور</label>
              <input
                className="rp-input"
                placeholder="مثال: مشرف، محرر..."
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                autoFocus
              />
            </div>

            {editingRole && (
              <div className="rp-field">
                <label>الحالة</label>
                <div className="rp-toggle-row">
                  <span className="rp-toggle-label">
                    {formActive ? "نشط" : "معطّل"}
                  </span>
                  <label className="rp-toggle">
                    <input
                      type="checkbox"
                      checked={formActive}
                      onChange={(e) => setFormActive(e.target.checked)}
                    />
                    <span className="rp-slider" />
                  </label>
                </div>
              </div>
            )}

            <div className="rp-modal-actions">
              <button className="rp-btn-cancel" onClick={closeModal}>إلغاء</button>
              <button
                className="rp-btn-primary"
                onClick={handleSubmit}
                disabled={submitting || !formName.trim()}
              >
                {submitting ? "جارٍ الحفظ..." : editingRole ? "حفظ التغييرات" : "إضافة"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="rp-overlay" onClick={(e) => e.target === e.currentTarget && setConfirmDelete(null)}>
          <div className="rp-modal">
            <div className="rp-confirm-body">
              <div className="rp-confirm-icon">🗑️</div>
              <div className="rp-confirm-title">تأكيد الحذف</div>
              <div className="rp-confirm-text">
                هل أنت متأكد من حذف دور <strong>"{confirmDelete.name}"</strong>؟
                <br />لا يمكن التراجع عن هذا الإجراء.
              </div>
              <div className="rp-modal-actions">
                <button className="rp-btn-cancel" onClick={() => setConfirmDelete(null)}>إلغاء</button>
                <button className="rp-btn-danger" onClick={() => handleDelete(confirmDelete)}>
                  نعم، احذف
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`rp-toast ${toast.type}`}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}
    </>
  );
}