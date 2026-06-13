import React, { useState, useCallback } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { useAuth } from "../Login/auth/AuthContext";
import {
  PatientDto,
  PatientFilterInput,
  GetPatientsQuery,
  DeletePatientMutation,
  TogglePatientMutation,
  PatientListDto,
} from "./patient.types";
import { GET_PATIENTS, DELETE_PATIENT, TOGGLE_PATIENT_STATUS } from "./patientOperations";
import { PatientForm } from "./PatientForm";
import { GET_ALL_BRANCHES } from "../branch/branchQueries";

// ── Types ─────────────────────────────────────────────────────
type ModalState =
  | { type: "none" }
  | { type: "create" }
  | { type: "edit"; patient: PatientDto }
  | { type: "detail"; patient: PatientDto }
  | { type: "confirmDelete"; patientId: number; patientName: string };

interface Branch {
  branchID: number;
  branchName: string;
  isActive: boolean;
}

// ── Helpers ───────────────────────────────────────────────────
const calcAge = (dob: string): number => {
  if (!dob) return 0;
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

// ── Main Page ─────────────────────────────────────────────────
const PatientsPage: React.FC = () => {
  const { hasPermission, isAdmin } = useAuth();

  const [filter, setFilter] = useState<PatientFilterInput>({ page: 1, pageSize: 15 });
  const [modal, setModal] = useState<ModalState>({ type: "none" });
  const [searchInput, setSearchInput] = useState("");

  // ── Branches dropdown ──────────────────────────────────────
  const { data: branchData } = useQuery<{ allBranchesList: Branch[] }>(GET_ALL_BRANCHES, {
    skip: !isAdmin(),
  });
  const branches = branchData?.allBranchesList?.filter(b => b.isActive) ?? [];

  // ── Query ──────────────────────────────────────────────────
  const { data, loading, error, refetch } = useQuery<GetPatientsQuery>(GET_PATIENTS, {
    variables: { filter },
    skip: !hasPermission("Patients.View"),
    notifyOnNetworkStatusChange: true,
  });

const patients = data?.patients ?? [];
const pagination = { totalPages: 1, totalCount: patients.length };
 // مفيش pagination من الـ backend دلوقتي


  // ── Mutations ──────────────────────────────────────────────
  const [deletePatient, { loading: deleting }] = useMutation<DeletePatientMutation>(DELETE_PATIENT, {
    onCompleted: () => refetch(),
  });

  const [toggleStatus] = useMutation<TogglePatientMutation>(TOGGLE_PATIENT_STATUS, {
    onCompleted: () => refetch(),
  });

  // ── Handlers ───────────────────────────────────────────────
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilter(prev => ({ ...prev, searchTerm: searchInput.trim() || undefined, page: 1 }));
  };

  const handleSearchClear = () => {
    setSearchInput("");
    setFilter(prev => ({ ...prev, searchTerm: undefined, page: 1 }));
  };

  const handlePageChange = useCallback((page: number) => {
    setFilter(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleDelete = async (patientId: number) => {
    const { data } = await deletePatient({ variables: { patientId } });
    if (!data?.deletePatient.success) alert(data?.deletePatient.error ?? "خطأ في الحذف");
    setModal({ type: "none" });
  };

  const handleToggle = async (patientId: number) => {
    await toggleStatus({ variables: { patientId } });
  };

  // ── Permission guard ───────────────────────────────────────
  if (!hasPermission("Patients.View")) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: 400 }} dir="rtl">
        <i className="fas fa-lock fa-4x text-danger mb-3" />
        <h5 className="text-muted">ليس لديك صلاحية عرض المرضى</h5>
      </div>
    );
  }

  const totalPages = pagination?.totalPages ?? 1;
  const currentPage = filter.page ?? 1;

  return (
    <div dir="rtl" style={{ fontFamily: "'Segoe UI', Tahoma, sans-serif" }}>
      {/* ══ Page Header ══════════════════════════════════════ */}
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
        <div>
          <h4 className="mb-0 fw-bold">
            <i className="fas fa-users text-primary me-2" />
            إدارة المرضى
          </h4>
          <small className="text-muted">
            {pagination ? `${pagination.totalCount} مريض مسجل` : ""}
          </small>
        </div>
        {hasPermission("Patients.Create") && (
          <button
            className="btn btn-primary"
            onClick={() => setModal({ type: "create" })}
          >
            <i className="fas fa-user-plus me-2" />
            إضافة مريض
          </button>
        )}
      </div>

      {/* ══ Filters Card ══════════════════════════════════════ */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body py-3">
          <form onSubmit={handleSearchSubmit}>
            <div className="row g-2 align-items-end">
              {/* Search */}
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold mb-1">
                  <i className="fas fa-search me-1 text-muted" />بحث
                </label>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="اسم المريض أو رقم الهاتف..."
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                  />
                  {searchInput && (
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleSearchClear}>
                      <i className="fas fa-times" />
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary btn-sm">
                    <i className="fas fa-search" />
                  </button>
                </div>
              </div>

              {/* Gender */}
              <div className="col-6 col-md-2">
                <label className="form-label small fw-semibold mb-1">
                  <i className="fas fa-venus-mars me-1 text-muted" />النوع
                </label>
                <select
                  className="form-select form-select-sm"
                  value={filter.gender ?? ""}
                  onChange={e => setFilter(prev => ({ ...prev, gender: e.target.value || undefined, page: 1 }))}
                >
                  <option value="">الكل</option>
                  <option value="Male">ذكر</option>
                  <option value="Female">أنثى</option>
                </select>
              </div>

              {/* Branch - Admin only */}
              {isAdmin() && (
                <div className="col-6 col-md-3">
                  <label className="form-label small fw-semibold mb-1">
                    <i className="fas fa-code-branch me-1 text-muted" />الفرع
                  </label>
                  <select
                    className="form-select form-select-sm"
                    value={filter.branchID ?? ""}
                    onChange={e =>
                      setFilter(prev => ({
                        ...prev,
                        branchID: e.target.value ? Number(e.target.value) : undefined,
                        page: 1,
                      }))
                    }
                  >
                    <option value="">كل الفروع</option>
                    {branches.map(b => (
                      <option key={b.branchID} value={b.branchID}>{b.branchName}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Status */}
              <div className="col-6 col-md-2">
                <label className="form-label small fw-semibold mb-1">
                  <i className="fas fa-toggle-on me-1 text-muted" />الحالة
                </label>
                <select
                  className="form-select form-select-sm"
                  value={filter.isActive === undefined ? "" : String(filter.isActive)}
                  onChange={e =>
                    setFilter(prev => ({
                      ...prev,
                      isActive: e.target.value === "" ? undefined : e.target.value === "true",
                      page: 1,
                    }))
                  }
                >
                  <option value="">الكل</option>
                  <option value="true">نشط</option>
                  <option value="false">غير نشط</option>
                </select>
              </div>

              {/* Reset */}
              <div className="col-6 col-md-1">
                <label className="form-label small mb-1 d-block invisible">x</label>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm w-100"
                  title="إعادة تعيين"
                  onClick={() => {
                    setSearchInput("");
                    setFilter({ page: 1, pageSize: 15 });
                  }}
                >
                  <i className="fas fa-undo" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* ══ Table Card ════════════════════════════════════════ */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-2 mb-0">جاري التحميل...</p>
            </div>
          ) : error ? (
            <div className="text-center py-5">
              <i className="fas fa-exclamation-triangle fa-3x text-danger mb-3 d-block" />
              <p className="text-danger mb-0">خطأ في تحميل البيانات</p>
            </div>
          ) : patients.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-user-slash fa-3x text-muted mb-3 d-block" />
              <p className="text-muted mb-0">لا توجد نتائج</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover table-striped align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th className="text-center" style={{ width: 50 }}>#</th>
                    <th>المريض</th>
                    <th>الهاتف</th>
                    <th className="text-center">النوع</th>
                    <th className="text-center">العمر</th>
                    {isAdmin() && <th>الفرع</th>}
                    <th>الأمراض / الحساسية</th>
                    <th>الملاحظات</th>
                    <th className="text-center">الحالة</th>
                    <th className="text-center" style={{ width: 130 }}>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p: PatientListDto, idx: number) => (
                    <tr key={p.patientID}>
                      <td className="text-center text-muted small">
                        {(currentPage - 1) * (filter.pageSize ?? 15) + idx + 1}
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
                            style={{
                              width: 36, height: 36, fontSize: 13,
                              background: p.gender === "Male" ? "#0d6efd" : "#d63384",
                            }}
                          >
                            {p.fullName.charAt(0)}
                          </div>
                          <div>
                            <div className="fw-semibold" style={{ fontSize: 14 }}>{p.fullName}</div>
                            <div className="text-muted" style={{ fontSize: 11 }}>
                              #{p.patientID}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span dir="ltr" className="small">
                          <i className="fas fa-phone text-muted me-1" style={{ fontSize: 11 }} />
                          {p.phoneNumber ?? "—"}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className={`badge ${p.gender === "Male" ? "bg-primary" : "bg-pink"}`}
                          style={{ background: p.gender === "Female" ? "#d63384" : undefined }}>
                          <i className={`fas fa-${p.gender === "Male" ? "mars" : "venus"} me-1`} />
                          {p.gender === "Male" ? "ذكر" : "أنثى"}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className="badge bg-secondary">
                          {(p as any).dateOfBirth
                            ? calcAge((p as any).dateOfBirth)
                            : (p.age ?? "—")}
                        </span>
                      </td>
                      {isAdmin() && (
                        <td>
                          <span className="badge bg-info text-dark">
                            <i className="fas fa-map-marker-alt me-1" />
                            {p.branchName ?? "—"}
                          </span>
                        </td>
                      )}
                      {/* Diseases / Allergies */}
                      <td style={{ maxWidth: 160 }}>
                        {(p as any).medicationAllergies ? (
                          <span
                            className="badge bg-warning text-dark"
                            title={(p as any).medicationAllergies}
                            style={{ cursor: "pointer", maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", display: "inline-block", whiteSpace: "nowrap" }}
                          >
                            <i className="fas fa-pills me-1" />
                            {(p as any).medicationAllergies}
                          </span>
                        ) : (
                          <span className="text-muted small">—</span>
                        )}
                      </td>
                      {/* Notes / History */}
                      <td style={{ maxWidth: 160 }}>
                        {(p as any).history ? (
                          <span
                            className="text-muted small"
                            title={(p as any).history}
                            style={{ cursor: "pointer", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                          >
                            <i className="fas fa-notes-medical me-1 text-info" />
                            {(p as any).history}
                          </span>
                        ) : (
                          <span className="text-muted small">—</span>
                        )}
                      </td>
                      <td className="text-center">
                        <span className={`badge ${p.isActive ? "bg-success" : "bg-danger"}`}>
                          <i className={`fas fa-${p.isActive ? "check-circle" : "times-circle"} me-1`} />
                          {p.isActive ? "نشط" : "موقوف"}
                        </span>
                      </td>
                      <td className="text-center">
                        <div className="btn-group btn-group-sm" role="group">
                          {/* Detail */}
                          <button
                            className="btn btn-outline-info"
                            title="التفاصيل"
                            onClick={() => setModal({ type: "detail", patient: p as unknown as PatientDto })}
                          >
                            <i className="fas fa-eye" />
                          </button>
                          {/* Edit */}
                          {hasPermission("Patients.Update") && (
                            <button
                              className="btn btn-outline-primary"
                              title="تعديل"
                              onClick={() => setModal({ type: "edit", patient: p as unknown as PatientDto })}
                            >
                              <i className="fas fa-edit" />
                            </button>
                          )}
                          {/* Toggle */}
                          {hasPermission("Patients.Update") && (
                            <button
                              className={`btn btn-outline-${p.isActive ? "warning" : "success"}`}
                              title={p.isActive ? "تعطيل" : "تفعيل"}
                              onClick={() => handleToggle(p.patientID)}
                            >
                              <i className={`fas fa-${p.isActive ? "ban" : "check"}`} />
                            </button>
                          )}
                          {/* Delete */}
                          {hasPermission("Patients.Delete") && (
                            <button
                              className="btn btn-outline-danger"
                              title="حذف"
                              onClick={() =>
                                setModal({ type: "confirmDelete", patientId: p.patientID, patientName: p.fullName })
                              }
                            >
                              <i className="fas fa-trash" />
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
        </div>

        {/* ══ Pagination ════════════════════════════════════════ */}
        {totalPages > 1 && (
          <div className="card-footer bg-white border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
            <small className="text-muted">
              صفحة {currentPage} من {totalPages} — إجمالي {pagination?.totalCount ?? 0} مريض
            </small>
            <nav>
              <ul className="pagination pagination-sm mb-0">
                {/* First */}
                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => handlePageChange(1)} title="الأولى">
                    <i className="fas fa-angle-double-right" />
                  </button>
                </li>
                {/* Prev */}
                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => handlePageChange(currentPage - 1)}>
                    <i className="fas fa-angle-right" />
                  </button>
                </li>
                {/* Pages */}
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                  .reduce<(number | "...")[]>((acc, p, i, arr) => {
                    if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, i) =>
                    item === "..." ? (
                      <li key={`dots-${i}`} className="page-item disabled">
                        <span className="page-link">...</span>
                      </li>
                    ) : (
                      <li key={item} className={`page-item ${currentPage === item ? "active" : ""}`}>
                        <button className="page-link" onClick={() => handlePageChange(item as number)}>
                          {item}
                        </button>
                      </li>
                    )
                  )}
                {/* Next */}
                <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => handlePageChange(currentPage + 1)}>
                    <i className="fas fa-angle-left" />
                  </button>
                </li>
                {/* Last */}
                <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => handlePageChange(totalPages)} title="الأخيرة">
                    <i className="fas fa-angle-double-left" />
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>

      {/* ══ Modals ════════════════════════════════════════════ */}

      {/* Create */}
      {modal.type === "create" && (
        <BsModal title="إضافة مريض جديد" icon="fa-user-plus" color="primary" onClose={() => setModal({ type: "none" })}>
          <PatientForm
            branches={branches}
            isAdmin={isAdmin()}
            onSuccess={() => { setModal({ type: "none" }); refetch(); }}
            onCancel={() => setModal({ type: "none" })}
          />
        </BsModal>
      )}

      {/* Edit */}
      {modal.type === "edit" && (
        <BsModal title="تعديل بيانات المريض" icon="fa-user-edit" color="warning" onClose={() => setModal({ type: "none" })}>
          <PatientForm
            patient={modal.patient}
            branches={branches}
            isAdmin={isAdmin()}
            onSuccess={() => { setModal({ type: "none" }); refetch(); }}
            onCancel={() => setModal({ type: "none" })}
          />
        </BsModal>
      )}

      {/* Detail */}
      {modal.type === "detail" && (
        <BsModal title="تفاصيل المريض" icon="fa-id-card" color="info" onClose={() => setModal({ type: "none" })}>
          <PatientDetail patient={modal.patient} isAdmin={isAdmin()} />
        </BsModal>
      )}

      {/* Confirm Delete */}
      {modal.type === "confirmDelete" && (
        <BsModal title="تأكيد الحذف" icon="fa-trash-alt" color="danger" onClose={() => setModal({ type: "none" })}>
          <div className="text-center py-2">
            <i className="fas fa-exclamation-triangle fa-3x text-warning mb-3 d-block" />
            <p className="mb-1">هل تريد حذف المريض؟</p>
            <p className="fw-bold text-danger mb-3">{modal.patientName}</p>
            <p className="text-muted small mb-4">سيتم الحذف بشكل مؤقت ويمكن استرجاعه لاحقاً</p>
            <div className="d-flex gap-2 justify-content-center">
              <button
                className="btn btn-danger px-4"
                disabled={deleting}
                onClick={() => handleDelete(modal.patientId)}
              >
                {deleting ? <span className="spinner-border spinner-border-sm me-1" /> : <i className="fas fa-trash me-2" />}
                تأكيد الحذف
              </button>
              <button className="btn btn-outline-secondary px-4" onClick={() => setModal({ type: "none" })}>
                إلغاء
              </button>
            </div>
          </div>
        </BsModal>
      )}
    </div>
  );
};

// ══ Patient Detail View ════════════════════════════════════════
const PatientDetail: React.FC<{ patient: PatientDto; isAdmin: boolean }> = ({ patient, isAdmin }) => {
  const age = patient.dateOfBirth ? calcAge(patient.dateOfBirth) : patient.age;
  const dob = patient.dateOfBirth
    ? new Date(patient.dateOfBirth).toLocaleDateString("ar-EG")
    : "—";

  return (
    <div className="row g-3">
      {/* Avatar + name */}
      <div className="col-12 text-center pb-2 border-bottom">
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-bold mb-2"
          style={{ width: 64, height: 64, fontSize: 24, background: patient.gender === "Male" ? "#0d6efd" : "#d63384" }}
        >
          {patient.fullName?.charAt(0)}
        </div>
        <h5 className="mb-0">{patient.fullName}</h5>
        <small className="text-muted">#{patient.patientID}</small>
      </div>

      {/* Info rows */}
      {[
        { icon: "fa-birthday-cake", label: "تاريخ الميلاد", value: dob },
        { icon: "fa-hourglass-half", label: "العمر", value: `${age} سنة` },
        { icon: patient.gender === "Male" ? "fa-mars" : "fa-venus", label: "النوع", value: patient.gender === "Male" ? "ذكر" : "أنثى" },
        { icon: "fa-phone", label: "الهاتف", value: patient.phoneNumber ?? "—", ltr: true },
        { icon: "fa-map-marker-alt", label: "العنوان", value: patient.address ?? "—" },
        ...(isAdmin ? [{ icon: "fa-code-branch", label: "الفرع", value: patient.branchName ?? "—" }] : []),
      ].map(({ icon, label, value, ltr }) => (
        <div className="col-6" key={label}>
          <div className="d-flex align-items-start gap-2">
            <i className={`fas ${icon} text-primary mt-1`} style={{ width: 16 }} />
            <div>
              <div className="text-muted" style={{ fontSize: 11 }}>{label}</div>
              <div className="fw-semibold" style={{ fontSize: 13 }} dir={ltr ? "ltr" : undefined}>{value}</div>
            </div>
          </div>
        </div>
      ))}

      {/* Allergies */}
      {patient.medicationAllergies && (
        <div className="col-12">
          <div className="alert alert-warning py-2 mb-0">
            <i className="fas fa-pills me-2" />
            <strong>حساسية الأدوية: </strong>{patient.medicationAllergies}
          </div>
        </div>
      )}

      {/* History / Notes */}
      {patient.history && (
        <div className="col-12">
          <div className="alert alert-info py-2 mb-0">
            <i className="fas fa-notes-medical me-2" />
            <strong>الملاحظات: </strong>{patient.history}
          </div>
        </div>
      )}
    </div>
  );
};

// ══ Bootstrap Modal Wrapper ════════════════════════════════════
interface BsModalProps {
  title: string;
  icon: string;
  color: string;
  onClose: () => void;
  children: React.ReactNode;
}

const BsModal: React.FC<BsModalProps> = ({ title, icon, color, onClose, children }) => (
  <div
    className="modal fade show d-block"
    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}
  >
    <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable" dir="rtl">
      <div className="modal-content border-0 shadow">
        <div className={`modal-header bg-${color} bg-opacity-10 border-bottom`}>
          <h5 className="modal-title">
            <i className={`fas ${icon} me-2 text-${color}`} />
            {title}
          </h5>
          <button type="button" className="btn-close" onClick={onClose} />
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  </div>
);

export default PatientsPage;