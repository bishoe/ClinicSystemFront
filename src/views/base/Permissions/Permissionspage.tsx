import React, { useState } from "react";
import { useQuery, useMutation, gql } from "@apollo/client";

// ─── GraphQL ────────────────────────────────────────────────────────────────

const GET_PERMISSIONS = gql`
  query GetPermissions {
    permissions {
      permissionId
      name
      isActive
    }
  }
`;

const GET_ROLES = gql`
  query GetRoles {
    roles {
      RoleId
      name
      isActive
    }
  }
`;

const GET_ROLE_PERMISSIONS = gql`
  query GetRolePermissions($roleId: Int!) {
    rolePermissions(roleId: $roleId) {
      permissionId
      name
    }
  }
`;

const CREATE_PERMISSION = gql`
  mutation CreatePermission($name: String!) {
    createPermission(name: $name) {
      permissionId
      name
      isActive
    }
  }
`;

const ASSIGN_PERMISSION_TO_ROLE = gql`
  mutation AssignPermissionToRole($roleId: Int!, $permissionId: Int!) {
    assignPermissionToRole(roleId: $roleId, permissionId: $permissionId)
  }
`;

const REMOVE_PERMISSION_FROM_ROLE = gql`
  mutation RemovePermissionFromRole($roleId: Int!, $permissionId: Int!) {
    removePermissionFromRole(roleId: $roleId, permissionId: $permissionId)
  }
`;

// ─── Types ──────────────────────────────────────────────────────────────────

interface Permission {
  permissionId: number;
  name: string;
  isActive: boolean;
}

interface Role {
  RoleId: number;
  name: string;
  isActive: boolean;
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function PermissionsPage() {
  const { data: permData, loading: permLoading, refetch: refetchPerms } = useQuery(GET_PERMISSIONS);
  const { data: rolesData, loading: rolesLoading } = useQuery(GET_ROLES);

  const [createPermission] = useMutation(CREATE_PERMISSION);
  const [assignPerm] = useMutation(ASSIGN_PERMISSION_TO_ROLE);
  const [removePerm] = useMutation(REMOVE_PERMISSION_FROM_ROLE);

  const [activeTab, setActiveTab] = useState<"list" | "assign">("list");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPermName, setNewPermName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  // Assign tab state
  const [selectedRole, setSelectedRole] = useState<number | null>(null);
  const { data: rolePermsData, refetch: refetchRolePerms } = useQuery(GET_ROLE_PERMISSIONS, {
    variables: { roleId: selectedRole },
    skip: !selectedRole,
  });

  const permissions: Permission[] = permData?.permissions ?? [];
  const roles: Role[] = rolesData?.roles ?? [];
  const assignedPermIds: Set<number> = new Set(
    (rolePermsData?.rolePermissions ?? []).map((p: Permission) => p.permissionId)
  );

  const filtered = permissions.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = async () => {
    if (!newPermName.trim()) return;
    setSubmitting(true);
    try {
      await createPermission({ variables: { name: newPermName.trim() } });
      await refetchPerms();
      setNewPermName("");
      setShowAddModal(false);
      showToast("تم إنشاء الصلاحية بنجاح");
    } catch {
      showToast("فشل إنشاء الصلاحية", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePermission = async (permId: number) => {
    if (!selectedRole) return;
    const isAssigned = assignedPermIds.has(permId);
    try {
      if (isAssigned) {
        await removePerm({ variables: { roleId: selectedRole, permissionId: permId } });
        showToast("تم إلغاء الصلاحية");
      } else {
        await assignPerm({ variables: { roleId: selectedRole, permissionId: permId } });
        showToast("تم تعيين الصلاحية");
      }
      await refetchRolePerms();
    } catch {
      showToast("حدث خطأ", "error");
    }
  };

  // group permissions by prefix (e.g. "users.read" → "users")
  const grouped = filtered.reduce<Record<string, Permission[]>>((acc, p) => {
    const group = p.name.includes(".") ? p.name.split(".")[0] : "عام";
    acc[group] = acc[group] ? [...acc[group], p] : [p];
    return acc;
  }, {});

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .pp-root {
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          direction: rtl;
          min-height: 100vh;
          background: #f4f1ec;
          color: #1a1a1a;
          padding: 2rem;
        }

        .pp-container { max-width: 960px; margin: 0 auto; }

        /* Header */
        .pp-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 2rem;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .pp-eyebrow {
          font-size: .7rem;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: #c0392b;
          font-weight: 600;
          margin-bottom: .35rem;
        }
        .pp-heading {
          font-size: 2.2rem;
          font-weight: 700;
          color: #1a1a1a;
          line-height: 1.1;
        }
        .pp-heading em {
          font-style: normal;
          color: #c0392b;
          position: relative;
        }
        .pp-heading em::after {
          content: '';
          position: absolute;
          bottom: 2px;
          left: 0; right: 0;
          height: 3px;
          background: #c0392b;
          border-radius: 2px;
        }
        .pp-sub {
          font-size: .85rem;
          color: #888;
          margin-top: .4rem;
        }

        .pp-add-btn {
          display: flex;
          align-items: center;
          gap: .5rem;
          background: #1a1a1a;
          color: #f4f1ec;
          border: none;
          padding: .75rem 1.5rem;
          border-radius: 6px;
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          font-size: .9rem;
          font-weight: 600;
          cursor: pointer;
          transition: background .2s, transform .1s;
          white-space: nowrap;
          flex-shrink: 0;
          align-self: center;
        }
        .pp-add-btn:hover { background: #333; transform: translateY(-1px); }

        /* Tabs */
        .pp-tabs {
          display: flex;
          gap: 0;
          border-bottom: 2px solid #ddd8d0;
          margin-bottom: 1.75rem;
        }
        .pp-tab {
          background: none;
          border: none;
          padding: .7rem 1.5rem;
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          font-size: .92rem;
          font-weight: 500;
          color: #888;
          cursor: pointer;
          position: relative;
          transition: color .2s;
        }
        .pp-tab::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0; right: 0;
          height: 2px;
          background: #c0392b;
          transform: scaleX(0);
          transition: transform .2s;
        }
        .pp-tab.active { color: #1a1a1a; font-weight: 700; }
        .pp-tab.active::after { transform: scaleX(1); }

        /* Search */
        .pp-search-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }
        .pp-search-wrap {
          position: relative;
          flex: 1;
          min-width: 200px;
        }
        .pp-search-ic {
          position: absolute;
          right: .9rem;
          top: 50%;
          transform: translateY(-50%);
          font-size: .9rem;
          color: #aaa;
          pointer-events: none;
        }
        .pp-search {
          width: 100%;
          background: #fff;
          border: 1.5px solid #ddd8d0;
          border-radius: 6px;
          color: #1a1a1a;
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          font-size: .9rem;
          padding: .65rem 2.4rem .65rem .9rem;
          outline: none;
          transition: border-color .2s;
          direction: rtl;
        }
        .pp-search:focus { border-color: #c0392b; }
        .pp-search::placeholder { color: #bbb; }

        .pp-count-pill {
          background: #1a1a1a;
          color: #f4f1ec;
          padding: .3rem .85rem;
          border-radius: 20px;
          font-size: .78rem;
          font-weight: 600;
          white-space: nowrap;
        }

        /* Grouped cards */
        .pp-groups { display: flex; flex-direction: column; gap: 1.25rem; }

        .pp-group {
          background: #fff;
          border: 1.5px solid #ddd8d0;
          border-radius: 10px;
          overflow: hidden;
          animation: fadeUp .3s ease both;
        }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } }

        .pp-group-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: .75rem 1.2rem;
          background: #f9f7f3;
          border-bottom: 1px solid #eae6de;
        }
        .pp-group-name {
          font-size: .78rem;
          font-weight: 700;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: #888;
        }
        .pp-group-count {
          font-size: .72rem;
          background: #eae6de;
          color: #888;
          padding: .15rem .55rem;
          border-radius: 10px;
          font-weight: 600;
        }

        .pp-perm-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        }
        .pp-perm-item {
          display: flex;
          align-items: center;
          gap: .7rem;
          padding: .85rem 1.2rem;
          border-bottom: 1px solid #f0ece6;
          border-left: 1px solid #f0ece6;
          transition: background .15s;
        }
        .pp-perm-item:hover { background: #faf8f5; }
        .pp-perm-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
          background: #1a1a1a;
        }
        .pp-perm-name {
          font-size: .85rem;
          color: #333;
          font-family: monospace;
          word-break: break-all;
        }
        .pp-perm-inactive .pp-perm-dot { background: #ddd; }
        .pp-perm-inactive .pp-perm-name { color: #bbb; text-decoration: line-through; }

        /* Empty / loading */
        .pp-state {
          text-align: center;
          padding: 3rem 1rem;
          color: #aaa;
        }
        .pp-spinner {
          width: 32px; height: 32px;
          border: 3px solid #ddd;
          border-top-color: #c0392b;
          border-radius: 50%;
          animation: spin .7s linear infinite;
          margin: 0 auto 1rem;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Assign tab */
        .pp-assign-layout {
          display: grid;
          grid-template-columns: 220px 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media (max-width: 640px) {
          .pp-assign-layout { grid-template-columns: 1fr; }
        }

        .pp-role-sidebar {
          background: #fff;
          border: 1.5px solid #ddd8d0;
          border-radius: 10px;
          overflow: hidden;
        }
        .pp-role-sidebar-header {
          padding: .7rem 1rem;
          background: #f9f7f3;
          border-bottom: 1px solid #eae6de;
          font-size: .75rem;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: #888;
        }
        .pp-role-btn {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          background: none;
          border: none;
          border-bottom: 1px solid #f0ece6;
          padding: .8rem 1rem;
          text-align: right;
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          font-size: .88rem;
          font-weight: 500;
          color: #444;
          cursor: pointer;
          transition: background .15s;
        }
        .pp-role-btn:last-child { border-bottom: none; }
        .pp-role-btn:hover { background: #faf8f5; }
        .pp-role-btn.selected {
          background: #1a1a1a;
          color: #fff;
          font-weight: 700;
        }
        .pp-role-btn.selected .pp-role-arrow { color: #c0392b; }
        .pp-role-arrow { font-size: .7rem; color: #ccc; }

        .pp-assign-panel {
          background: #fff;
          border: 1.5px solid #ddd8d0;
          border-radius: 10px;
          overflow: hidden;
        }
        .pp-assign-panel-header {
          padding: 1rem 1.2rem;
          background: #f9f7f3;
          border-bottom: 1px solid #eae6de;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: .5rem;
        }
        .pp-assign-panel-title {
          font-size: .88rem;
          font-weight: 700;
          color: #1a1a1a;
        }
        .pp-assign-sub {
          font-size: .75rem;
          color: #999;
        }
        .pp-assigned-count {
          background: #c0392b;
          color: #fff;
          padding: .2rem .65rem;
          border-radius: 12px;
          font-size: .75rem;
          font-weight: 700;
        }

        .pp-assign-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 0;
        }
        .pp-assign-item {
          display: flex;
          align-items: center;
          gap: .75rem;
          padding: .9rem 1.2rem;
          border-bottom: 1px solid #f0ece6;
          border-left: 1px solid #f0ece6;
          cursor: pointer;
          transition: background .15s;
          user-select: none;
        }
        .pp-assign-item:hover { background: #faf8f5; }
        .pp-checkbox {
          width: 18px; height: 18px;
          border: 2px solid #ddd;
          border-radius: 4px;
          flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          transition: all .15s;
          font-size: .7rem;
        }
        .pp-assign-item.checked .pp-checkbox {
          background: #1a1a1a;
          border-color: #1a1a1a;
          color: #fff;
        }
        .pp-assign-perm-name {
          font-size: .82rem;
          color: #444;
          font-family: monospace;
          word-break: break-all;
          line-height: 1.3;
        }
        .pp-assign-item.checked .pp-assign-perm-name {
          color: #1a1a1a;
          font-weight: 600;
        }

        .pp-no-role-msg {
          padding: 3rem;
          text-align: center;
          color: #bbb;
          font-size: .9rem;
        }
        .pp-no-role-icon { font-size: 2.5rem; margin-bottom: .75rem; }

        /* Modal */
        .pp-overlay {
          position: fixed; inset: 0;
          background: rgba(26,26,26,.55);
          backdrop-filter: blur(3px);
          z-index: 100;
          display: flex; align-items: center; justify-content: center;
          padding: 1rem;
          animation: fadeIn .2s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } }
        .pp-modal {
          background: #fff;
          border-radius: 12px;
          width: 100%;
          max-width: 420px;
          padding: 1.75rem;
          animation: slideUp .25s ease;
          direction: rtl;
          border: 1.5px solid #ddd8d0;
        }
        @keyframes slideUp { from { transform: translateY(16px); opacity: 0; } }
        .pp-modal-head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 1.5rem;
        }
        .pp-modal-title { font-size: 1.05rem; font-weight: 700; color: #1a1a1a; }
        .pp-modal-x {
          background: none; border: none; color: #aaa;
          font-size: 1rem; cursor: pointer; padding: .25rem;
          transition: color .2s;
        }
        .pp-modal-x:hover { color: #1a1a1a; }
        .pp-field label {
          display: block; font-size: .78rem; font-weight: 700;
          color: #888; margin-bottom: .4rem;
          letter-spacing: .06em; text-transform: uppercase;
        }
        .pp-input {
          width: 100%;
          background: #f9f7f3;
          border: 1.5px solid #ddd8d0;
          border-radius: 6px;
          color: #1a1a1a;
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          font-size: .92rem;
          padding: .7rem .9rem;
          outline: none;
          transition: border-color .2s;
          direction: rtl;
        }
        .pp-input:focus { border-color: #c0392b; background: #fff; }
        .pp-hint {
          font-size: .75rem; color: #aaa;
          margin-top: .4rem;
        }
        .pp-modal-actions { display: flex; gap: .75rem; margin-top: 1.5rem; }
        .pp-btn-primary {
          flex: 1; background: #1a1a1a; color: #f4f1ec;
          border: none; padding: .75rem;
          border-radius: 6px; font-family: 'IBM Plex Sans Arabic', sans-serif;
          font-size: .9rem; font-weight: 700; cursor: pointer;
          transition: background .2s;
          display: flex; align-items: center; justify-content: center; gap: .4rem;
        }
        .pp-btn-primary:hover:not(:disabled) { background: #333; }
        .pp-btn-primary:disabled { opacity: .4; cursor: not-allowed; }
        .pp-btn-cancel {
          flex: 1; background: transparent; color: #888;
          border: 1.5px solid #ddd8d0; padding: .75rem;
          border-radius: 6px; font-family: 'IBM Plex Sans Arabic', sans-serif;
          font-size: .9rem; font-weight: 600; cursor: pointer;
          transition: all .2s;
        }
        .pp-btn-cancel:hover { border-color: #888; color: #1a1a1a; }

        /* Toast */
        .pp-toast {
          position: fixed; bottom: 2rem; left: 50%;
          transform: translateX(-50%);
          padding: .7rem 1.4rem;
          border-radius: 6px; font-size: .88rem; font-weight: 600;
          z-index: 200; display: flex; align-items: center; gap: .5rem;
          animation: toastIn .3s ease; white-space: nowrap;
          box-shadow: 0 4px 20px rgba(0,0,0,.15);
        }
        @keyframes toastIn { from { transform: translateX(-50%) translateY(10px); opacity: 0; } }
        .pp-toast.success { background: #1a1a1a; color: #f4f1ec; }
        .pp-toast.error { background: #c0392b; color: #fff; }

        @media (max-width: 580px) {
          .pp-root { padding: 1rem; }
          .pp-heading { font-size: 1.6rem; }
        }
      `}</style>

      <div className="pp-root">
        <div className="pp-container">

          {/* Header */}
          <div className="pp-header">
            <div>
              <div className="pp-eyebrow">نظام إدارة الصلاحيات</div>
              <div className="pp-heading">إدارة <em>الصلاحيات</em></div>
              <div className="pp-sub">تحكم في الوصول وتعيين الصلاحيات على الأدوار</div>
            </div>
            <button className="pp-add-btn" onClick={() => setShowAddModal(true)}>
              + إنشاء صلاحية
            </button>
          </div>

          {/* Tabs */}
          <div className="pp-tabs">
            <button
              className={`pp-tab ${activeTab === "list" ? "active" : ""}`}
              onClick={() => setActiveTab("list")}
            >
              قائمة الصلاحيات
            </button>
            <button
              className={`pp-tab ${activeTab === "assign" ? "active" : ""}`}
              onClick={() => setActiveTab("assign")}
            >
              تعيين على الأدوار
            </button>
          </div>

          {/* ── TAB: LIST ── */}
          {activeTab === "list" && (
            <>
              <div className="pp-search-row">
                <div className="pp-search-wrap">
                  <span className="pp-search-ic">🔍</span>
                  <input
                    className="pp-search"
                    placeholder="البحث في الصلاحيات..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                {!permLoading && (
                  <div className="pp-count-pill">{filtered.length} صلاحية</div>
                )}
              </div>

              {permLoading ? (
                <div className="pp-state">
                  <div className="pp-spinner" />
                  <p>جارٍ تحميل الصلاحيات...</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="pp-state">
                  <div style={{ fontSize: "2.5rem", marginBottom: ".75rem" }}>🔐</div>
                  <p>{search ? "لا توجد نتائج مطابقة" : "لا توجد صلاحيات بعد"}</p>
                </div>
              ) : (
                <div className="pp-groups">
                  {Object.entries(grouped).map(([group, perms], gi) => (
                    <div
                      className="pp-group"
                      key={group}
                      style={{ animationDelay: `${gi * 60}ms` }}
                    >
                      <div className="pp-group-header">
                        <span className="pp-group-name">{group}</span>
                        <span className="pp-group-count">{perms.length}</span>
                      </div>
                      <div className="pp-perm-list">
                        {perms.map((p) => (
                          <div
                            key={p.permissionId}
                            className={`pp-perm-item ${!p.isActive ? "pp-perm-inactive" : ""}`}
                          >
                            <span className="pp-perm-dot" />
                            <span className="pp-perm-name">{p.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── TAB: ASSIGN ── */}
          {activeTab === "assign" && (
            <div className="pp-assign-layout">
              {/* Role sidebar */}
              <div className="pp-role-sidebar">
                <div className="pp-role-sidebar-header">الأدوار</div>
                {rolesLoading ? (
                  <div className="pp-state" style={{ padding: "1.5rem" }}>
                    <div className="pp-spinner" />
                  </div>
                ) : roles.length === 0 ? (
                  <div style={{ padding: "1rem", fontSize: ".82rem", color: "#aaa", textAlign: "center" }}>
                    لا توجد أدوار
                  </div>
                ) : (
                  roles.map((role) => (
                    <button
                      key={role.RoleId}
                      className={`pp-role-btn ${selectedRole === role.RoleId ? "selected" : ""}`}
                      onClick={() => setSelectedRole(role.RoleId)}
                    >
                      <span>{role.name}</span>
                      <span className="pp-role-arrow">◄</span>
                    </button>
                  ))
                )}
              </div>

              {/* Permissions panel */}
              <div className="pp-assign-panel">
                {!selectedRole ? (
                  <div className="pp-no-role-msg">
                    <div className="pp-no-role-icon">👈</div>
                    <p>اختر دوراً من القائمة لتعيين صلاحياته</p>
                  </div>
                ) : (
                  <>
                    <div className="pp-assign-panel-header">
                      <div>
                        <div className="pp-assign-panel-title">
                          {roles.find((r) => r.RoleId === selectedRole)?.name}
                        </div>
                        <div className="pp-assign-sub">انقر على الصلاحية لتفعيلها أو إلغائها</div>
                      </div>
                      <span className="pp-assigned-count">
                        {assignedPermIds.size} / {permissions.length}
                      </span>
                    </div>

                    {permLoading ? (
                      <div className="pp-state">
                        <div className="pp-spinner" />
                      </div>
                    ) : (
                      <div className="pp-assign-grid">
                        {permissions.map((p) => {
                          const isChecked = assignedPermIds.has(p.permissionId);
                          return (
                            <div
                              key={p.permissionId}
                              className={`pp-assign-item ${isChecked ? "checked" : ""}`}
                              onClick={() => handleTogglePermission(p.permissionId)}
                            >
                              <div className="pp-checkbox">{isChecked && "✓"}</div>
                              <span className="pp-assign-perm-name">{p.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Permission Modal */}
      {showAddModal && (
        <div
          className="pp-overlay"
          onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
        >
          <div className="pp-modal">
            <div className="pp-modal-head">
              <div className="pp-modal-title">إنشاء صلاحية جديدة</div>
              <button className="pp-modal-x" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className="pp-field">
              <label>اسم الصلاحية</label>
              <input
                className="pp-input"
                placeholder="مثال: users.read"
                value={newPermName}
                onChange={(e) => setNewPermName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                autoFocus
              />
              <div className="pp-hint">يُفضَّل استخدام نمط: module.action مثل roles.delete</div>
            </div>
            <div className="pp-modal-actions">
              <button className="pp-btn-cancel" onClick={() => setShowAddModal(false)}>إلغاء</button>
              <button
                className="pp-btn-primary"
                onClick={handleCreate}
                disabled={submitting || !newPermName.trim()}
              >
                {submitting ? "جارٍ الحفظ..." : "إنشاء"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`pp-toast ${toast.type}`}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}
    </>
  );
}