// pages/UsersPage.tsx
import React, { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { CREATE_USER, DELETE_USER, GET_USERS, UPDATE_USER } from "./Loginquery";
import PermissionGuard from "./auth/PermissionGuard";
 import { Permissions } from '../Login/auth/permissions'

export const UsersPage: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<any>(null);
  const [form, setForm] = useState({ username:"", email:"", fullName:"", password:"", roleId:"", isActive: true });

  const { data, loading, refetch } = useQuery(GET_USERS);
  const [createUser, { loading: creating }] = useMutation(CREATE_USER, { onCompleted: () => { refetch(); closeModal(); } });
  const [updateUser, { loading: updating }] = useMutation(UPDATE_USER, { onCompleted: () => { refetch(); closeModal(); } });
  const [deleteUser] = useMutation(DELETE_USER, { onCompleted: () => refetch() });

  const openCreate = () => {
    setEditUser(null);
    setForm({ username:"", email:"", fullName:"", password:"", roleId:"", isActive: true });
    setShowModal(true);
  };

  const openEdit = (u: any) => {
    setEditUser(u);
    setForm({ username: u.username, email: u.email, fullName: u.fullName, password:"", roleId: u.roleId, isActive: u.isActive });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditUser(null); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editUser) {
      updateUser({ variables: { id: editUser.userID, input: { email: form.email, fullName: form.fullName, isActive: form.isActive, roleId: Number(form.roleId) } } });
    } else {
      createUser({ variables: { input: { username: form.username, password: form.password, email: form.email, fullName: form.fullName, roleId: Number(form.roleId) } } });
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm("هل أنت متأكد من حذف هذا المستخدم؟")) {
      deleteUser({ variables: { id } });
    }
  };

  return (
    <div className="container-fluid py-4" dir="rtl">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 className="fw-bold mb-0">
            <i className="fas fa-users text-primary me-2" />
            إدارة المستخدمين
          </h5>
          <p className="text-muted small mb-0">عرض وإدارة حسابات النظام</p>
        </div>
        <PermissionGuard permission={Permissions.Users.Create}>
          <button className="btn btn-primary" onClick={openCreate}>
            <i className="fas fa-plus me-2" />
            مستخدم جديد
          </button>
          
        </PermissionGuard>
      </div>

      {/* Table */}
      <div className="card shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>الاسم الكامل</th>
                    <th>اسم المستخدم</th>
                    <th>البريد الإلكتروني</th>
                    <th>الحالة</th>
                    <th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.users?.map((u: any) => (
                    <tr key={u.userID}>
                      <td className="text-muted small">{u.userID}</td>
                      <td className="fw-medium">{u.fullName}</td>
                      <td><code className="small">{u.username}</code></td>
                      <td className="text-muted small">{u.email}</td>
                      <td>
                        <span className={`badge rounded-pill ${u.isActive ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}`}>
                          {u.isActive ? "نشط" : "موقوف"}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <PermissionGuard permission={Permissions.Users.Update}>
                            <button className="btn btn-sm btn-outline-primary" onClick={() => openEdit(u)}>
                              <i className="fas fa-edit" />
                            </button>
                          </PermissionGuard>
                          <PermissionGuard permission={Permissions.Users.Delete}>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u.userID)}>
                              <i className="fas fa-trash" />
                            </button>
                          </PermissionGuard>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h6 className="modal-title fw-bold">
                  <i className={`fas fa-${editUser ? "edit" : "user-plus"} me-2 text-primary`} />
                  {editUser ? "تعديل المستخدم" : "إضافة مستخدم جديد"}
                </h6>
                <button type="button" className="btn-close" onClick={closeModal} />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row g-3">
                    {!editUser && (
                      <>
                        <div className="col-6">
                          <label className="form-label small fw-medium">اسم المستخدم</label>
                          <input className="form-control" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required dir="ltr" />
                        </div>
                        <div className="col-6">
                          <label className="form-label small fw-medium">كلمة المرور</label>
                          <input type="password" className="form-control" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required dir="ltr" />
                        </div>
                      </>
                    )}
                    <div className="col-12">
                      <label className="form-label small fw-medium">الاسم الكامل</label>
                      <input className="form-control" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} required />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-medium">البريد الإلكتروني</label>
                      <input type="email" className="form-control" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required dir="ltr" />
                    </div>
                    {editUser && (
                      <div className="col-12">
                        <div className="form-check form-switch">
                          <input className="form-check-input" type="checkbox" checked={form.isActive} onChange={e => setForm({...form, isActive: e.target.checked})} />
                          <label className="form-check-label small">حساب نشط</label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={closeModal}>إلغاء</button>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={creating || updating}>
                    {(creating || updating) && <span className="spinner-border spinner-border-sm me-2" />}
                    {editUser ? "حفظ التعديلات" : "إضافة"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};