 import React, { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import {
  GET_APPOINTMENTS,
  DELETE_APPOINTMENT,
  CANCEL_APPOINTMENT,
  CHECKIN_APPOINTMENT,
  CHECKOUT_APPOINTMENT,
} from "./appointmentQueries";
import AppointmentModal from "./AppointmentModal";
import AppointmentFilters from "./AppointmentFilters";
import { useNavigate } from "react-router-dom";
import PermissionGuard from "../Login/auth/PermissionGuard";
import { Permissions } from "../Login/auth/permissions";

const STATUS_BADGES: Record<string, string> = {
  Scheduled: "bg-primary",
  "In Progress": "bg-warning text-dark",
  Completed: "bg-success",
  Cancelled: "bg-danger",
};

const STATUS_ICONS: Record<string, string> = {
  Scheduled: "fa-calendar-check",
  "In Progress": "fa-spinner fa-spin",
  Completed: "fa-check-circle",
  Cancelled: "fa-times-circle",
};

const STATUS_LABELS: Record<string, string> = {
  Scheduled: "مجدول",
  "In Progress": "جارٍ",
  Completed: "مكتمل",
  Cancelled: "ملغى",
};

export default function AppointmentsPage() {
  const [filter, setFilter] = useState({
    page: 1,
    pageSize: 10,
    status: "",
    patientID: null,
    doctorID: null,
    dateFrom: null,
    dateTo: null,
    includeDeleted: false,
  });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [cancelModal, setCancelModal] = useState<{ id: number; show: boolean }>({ id: 0, show: false });
  const [cancelReason, setCancelReason] = useState("");

  const navigate = useNavigate();

  const { data, loading, refetch } = useQuery(GET_APPOINTMENTS, {
    variables: { filter },
    fetchPolicy: "cache-and-network",
  });

  const [deleteAppt] = useMutation(DELETE_APPOINTMENT, {
    onCompleted: () => refetch(),
  });
  const [cancelAppt] = useMutation(CANCEL_APPOINTMENT, {
    onCompleted: () => {
      setCancelModal({ id: 0, show: false });
      refetch();
    },
  });
  const [checkIn] = useMutation(CHECKIN_APPOINTMENT, { onCompleted: () => refetch() });
  const [checkOut] = useMutation(CHECKOUT_APPOINTMENT, { onCompleted: () => refetch() });

  const appointments = data?.appointments?.items ?? [];
  const total = data?.appointments?.totalCount ?? 0;
  const totalPages = data?.appointments?.totalPages ?? 1;

  const handleEdit = (a: any) => {
    setEditItem(a);
    setShowModal(true);
  };

  const handleNew = () => {
    setEditItem(null);
    setShowModal(true);
  };

const openVisit = (a: any) => {
    navigate('/patient-records/create-visit', {
      state: {
        patientID: a.patientID,
        doctorID: a.doctorID,
        appointmentID: a.appointmentID,
        patientName: a.patientName ?? '',
        doctorName: a.doctorName ?? '',
        clinicName: a.clinicName ?? '',
      }
    });
};

  return (
    <div className="appointments-page">
      <div className="page-header d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="page-title mb-1">
            <i className="fas fa-calendar-alt me-2 text-primary"></i>
            إدارة المواعيد
          </h2>
          <p className="text-muted small mb-0">
            إجمالي المواعيد: <strong className="text-primary">{total}</strong>
          </p>
        </div> 
          <PermissionGuard permission={Permissions.Appointments.Create}>
        
                                  <button className="btn btn-primary btn-new" onClick={handleNew}>
          <i className="fas fa-plus me-2"></i> موعد جديد
        </button>
                                  </PermissionGuard>
        {/* <button className="btn btn-primary btn-new" onClick={handleNew}>
          <i className="fas fa-plus me-2"></i> موعد جديد
        </button> */}
      </div>

      <AppointmentFilters filter={filter} onChange={(f: any) => setFilter({ ...f, page: 1 })} />

      <div className="row g-3 mb-4">
        {[
          { label: "مجدول", status: "Scheduled", icon: "fa-calendar", color: "primary" },
          { label: "جارٍ", status: "In Progress", icon: "fa-spinner", color: "warning" },
          { label: "مكتمل", status: "Completed", icon: "fa-check", color: "success" },
          { label: "ملغى", status: "Cancelled", icon: "fa-ban", color: "danger" },
        ].map((s) => (
          <div key={s.status} className="col-6 col-md-3">
            <div
              className={`stat-card card border-0 shadow-sm cursor-pointer ${filter.status === s.status ? "ring-active" : ""}`}
              onClick={() => setFilter((f) => ({ ...f, status: f.status === s.status ? "" : s.status, page: 1 }))}
            >
              <div className="card-body d-flex align-items-center gap-3">
                <div className={`stat-icon bg-${s.color} bg-opacity-10 text-${s.color}`}>
                  <i className={`fas ${s.icon}`}></i>
                </div>
                <div>
                  <div className="stat-label text-muted small">{s.label}</div>
                  <div className="stat-count fw-bold">
                    {appointments.filter((a: any) => a.status === s.status).length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="mt-2 text-muted">جارٍ التحميل...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="empty-state text-center py-5">
              <i className="fas fa-calendar-times fa-3x text-muted mb-3"></i>
              <p className="text-muted">لا توجد مواعيد</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th><i className="fas fa-user me-1"></i> المريض</th>
                    <th><i className="fas fa-user-md me-1"></i> الطبيب</th>
                    <th><i className="fas fa-hospital me-1"></i> العيادة</th>
                    <th><i className="fas fa-clock me-1"></i> التاريخ والوقت</th>
                    <th><i className="fas fa-hourglass me-1"></i> المدة</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a: any) => (
                    <tr key={a.appointmentID} className="appointment-row">
                      <td className="text-muted small">{a.appointmentID}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="avatar-circle bg-primary bg-opacity-10 text-primary">
                            {a.patientName?.charAt(0) ?? "؟"}
                          </div>
                          <span className="fw-medium">{a.patientName}</span>
                        </div>
                      </td>
                      <td>{a.doctorName}</td>
                      <td>{a.clinicName}</td>
                      <td>
                        <div className="small">
                          <div className="fw-medium">
                            {new Date(a.appointmentDateTime).toLocaleDateString("ar-EG")}
                          </div>
                          <div className="text-muted">
                            {new Date(a.appointmentDateTime).toLocaleTimeString("ar-EG", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {a.durationMinutes} دقيقة
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${STATUS_BADGES[a.status] ?? "bg-secondary"}`}>
                          <i className={`fas ${STATUS_ICONS[a.status] ?? "fa-question"} me-1`}></i>
                          {STATUS_LABELS[a.status] ?? a.status}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button className="btn btn-outline-primary" title="تعديل" onClick={() => handleEdit(a)}>
                            <i className="fas fa-edit"></i>
                          </button>
                          {a.status === "Scheduled" && (
                            <button
                              className="btn btn-outline-success"
                              title="تسجيل حضور"
                              onClick={() => checkIn({ variables: { id: a.appointmentID } })}
                            >
                              <i className="fas fa-sign-in-alt"></i>
                            </button>
                          )}
                          {a.status === "In Progress" && (
                            <button
                              className="btn btn-outline-info"
                              title="إنهاء الزيارة"
                              onClick={() => checkOut({ variables: { id: a.appointmentID } })}
                            >
                              <i className="fas fa-sign-out-alt"></i>
                            </button>
                          )}
                          {a.status !== "Cancelled" && a.status !== "Completed" && (
                            <button
                              className="btn btn-outline-warning"
                              title="إلغاء"
                              onClick={() => setCancelModal({ id: a.appointmentID, show: true })}
                            >
                              <i className="fas fa-ban"></i>
                            </button>
                          )}
                          <button
                            className="btn btn-outline-danger"
                            title="حذف"
                            onClick={() => {
                              if (confirm("هل تريد حذف هذا الموعد؟")) {
                                deleteAppt({ variables: { id: a.appointmentID } });
                              }
                            }}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                          {a.status === "In Progress" && (
                          <PermissionGuard permission={Permissions.Appointments.Create}>
  <button
    className="btn btn-outline-success"
    title="تسجيل تفاصيل الزيارة"
    onClick={() => openVisit(a)}
  >
    <i className="fas fa-notes-medical"></i>
  </button>
</PermissionGuard>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="card-footer bg-white d-flex justify-content-between align-items-center">
            <span className="text-muted small">
              صفحة {filter.page} من {totalPages} - إجمالي {total} موعد
            </span>
            <nav>
              <ul className="pagination pagination-sm mb-0">
                <li className={`page-item ${filter.page === 1 ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => setFilter((f) => ({ ...f, page: f.page - 1 }))}>
                    <i className="fas fa-chevron-right"></i>
                  </button>
                </li>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
                  <li key={p} className={`page-item ${filter.page === p ? "active" : ""}`}>
                    <button className="page-link" onClick={() => setFilter((f) => ({ ...f, page: p }))}>{p}</button>
                  </li>
                ))}
                <li className={`page-item ${filter.page === totalPages ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => setFilter((f) => ({ ...f, page: f.page + 1 }))}>
                    <i className="fas fa-chevron-left"></i>
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>

      {cancelModal.show && (
        <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header border-0 bg-warning bg-opacity-10">
                <h5 className="modal-title">
                  <i className="fas fa-ban me-2 text-warning"></i>
                  إلغاء الموعد
                </h5>
                <button className="btn-close" onClick={() => setCancelModal({ id: 0, show: false })}></button>
              </div>
              <div className="modal-body">
                <label className="form-label fw-medium">سبب الإلغاء</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="اكتب سبب إلغاء الموعد..."
                />
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-light" onClick={() => setCancelModal({ id: 0, show: false })}>
                  تراجع
                </button>
                <button
                  className="btn btn-warning"
                  onClick={() => cancelAppt({ variables: { id: cancelModal.id, reason: cancelReason } })}
                >
                  <i className="fas fa-ban me-1"></i> تأكيد الإلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <AppointmentModal
          appointment={editItem}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            refetch();
          }}
        />
      )}
    </div>
  );
}
