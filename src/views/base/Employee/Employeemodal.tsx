import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { GET_BRANCHES_DROPDOWN, CREATE_EMPLOYEE, GET_EMPLOYEES, UPDATE_EMPLOYEE } from "./Employeequeries";
import { CreateEmployeeInput, DropdownItem, EmployeeDto, UpdateEmployeeInput } from "./EmployeeListDto";
 

interface EmployeeModalProps {
  show: boolean;
  onClose: () => void;
  employee?: EmployeeDto | null;
  filterVariables: object;
}

const EmployeeModal: React.FC<EmployeeModalProps> = ({
  show,
  onClose,
  employee,
  filterVariables,
}) => {
  const isEdit = !!employee;

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    jobTitle: "",
    hireDate: "",
    salary: "",
    branchID: "",
    userID: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");

  const { data: branchData } = useQuery<{ branchesDropdown: DropdownItem[] }>(
    GET_BRANCHES_DROPDOWN
  );

  const [createEmployee, { loading: creating }] = useMutation(CREATE_EMPLOYEE, {
    refetchQueries: [{ query: GET_EMPLOYEES, variables: filterVariables }],
    onCompleted: () => { onClose(); resetForm(); },
    onError: (err) => setServerError(err.message),
  });

  const [updateEmployee, { loading: updating }] = useMutation(UPDATE_EMPLOYEE, {
    refetchQueries: [{ query: GET_EMPLOYEES, variables: filterVariables }],
    onCompleted: () => { onClose(); resetForm(); },
    onError: (err) => setServerError(err.message),
  });

  useEffect(() => {
    if (employee) {
      setForm({
        firstName: employee.firstName,
        lastName: employee.lastName,
        jobTitle: employee.jobTitle,
        hireDate: employee.hireDate?.split("T")[0] ?? "",
        salary: employee.salary?.toString() ?? "",
        branchID: employee.branchID?.toString() ?? "",
        userID: employee.userID?.toString() ?? "",
      });
    } else {
      resetForm();
    }
    setErrors({});
    setServerError("");
  }, [employee, show]);

  const resetForm = () =>
    setForm({ firstName: "", lastName: "", jobTitle: "", hireDate: "", salary: "", branchID: "", userID: "" });

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = "الاسم الأول مطلوب";
    if (!form.lastName.trim()) e.lastName = "الاسم الأخير مطلوب";
    if (!form.jobTitle.trim()) e.jobTitle = "المسمى الوظيفي مطلوب";
    if (!form.hireDate) e.hireDate = "تاريخ التعيين مطلوب";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setServerError("");

    if (isEdit && employee) {
      const input: UpdateEmployeeInput = {
        employeeID: employee.employeeID,
        firstName: form.firstName || undefined,
        lastName: form.lastName || undefined,
        jobTitle: form.jobTitle || undefined,
hireDate: form.hireDate
  ? new Date(form.hireDate).toISOString()
  : undefined,        salary: form.salary ? parseFloat(form.salary) : null,
        branchID: form.branchID ? parseInt(form.branchID) : null,
      };
      await updateEmployee({ variables: { input } });
    } else {
      const input: CreateEmployeeInput = {
        firstName: form.firstName,
        lastName: form.lastName,
        jobTitle: form.jobTitle,
hireDate: new Date(form.hireDate).toISOString(),        salary: form.salary ? parseFloat(form.salary) : null,
        branchID: form.branchID ? parseInt(form.branchID) : null,
        userID: form.userID ? parseInt(form.userID) : null,
      };
      await createEmployee({ variables: { input } });
    }
  };

  const loading = creating || updating;

  if (!show) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="modal-backdrop-custom"
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(10,15,30,0.7)",
          backdropFilter: "blur(6px)",
          zIndex: 1040,
          animation: "fadeIn 0.2s ease",
        }}
      />

      {/* Modal */}
      <div
        className="modal d-block"
        tabIndex={-1}
        style={{ zIndex: 1050, animation: "slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)" }}
      >
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content" style={{
            background: "linear-gradient(135deg, #0f1923 0%, #162032 100%)",
            border: "1px solid rgba(64,192,255,0.2)",
            borderRadius: "20px",
            boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(64,192,255,0.1)",
            overflow: "hidden",
          }}>
            {/* Header */}
            <div className="modal-header border-0 pb-0 px-4 pt-4">
              <div className="d-flex align-items-center gap-3">
                <div style={{
                  width: 44, height: 44, borderRadius: "12px",
                  background: "linear-gradient(135deg, #40c0ff, #0080ff)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 4px 15px rgba(64,192,255,0.4)",
                }}>
                  <i className={`fas fa-${isEdit ? "user-edit" : "user-plus"} text-white`} style={{ fontSize: 18 }} />
                </div>
                <div>
                  <h5 className="mb-0 fw-bold text-white">
                    {isEdit ? "تعديل بيانات الموظف" : "إضافة موظف جديد"}
                  </h5>
                  <small style={{ color: "#6b8fbd" }}>
                    {isEdit ? `تعديل: ${employee?.fullName}` : "إملأ البيانات المطلوبة"}
                  </small>
                </div>
              </div>
              <button
                onClick={onClose}
                className="btn-close btn-close-white ms-auto"
                style={{ opacity: 0.7 }}
              />
            </div>

            <div className="modal-body px-4 py-3">
              {serverError && (
                <div className="alert border-0 mb-3 py-2 px-3" style={{
                  background: "rgba(255,75,75,0.15)",
                  borderRadius: "10px",
                  color: "#ff6b6b",
                  border: "1px solid rgba(255,75,75,0.3) !important",
                }}>
                  <i className="fas fa-exclamation-circle me-2" />
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} dir="rtl">
                <div className="row g-3">
                  {/* First Name */}
                  <div className="col-md-6">
                    <label className="form-label modal-label">
                      <i className="fas fa-user me-2" style={{ color: "#40c0ff" }} />
                      الاسم الأول
                    </label>
                    <input
                      className={`form-control modal-input ${errors.firstName ? "is-invalid" : ""}`}
                      value={form.firstName}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      placeholder="أدخل الاسم الأول"
                    />
                    {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
                  </div>

                  {/* Last Name */}
                  <div className="col-md-6">
                    <label className="form-label modal-label">
                      <i className="fas fa-user me-2" style={{ color: "#40c0ff" }} />
                      الاسم الأخير
                    </label>
                    <input
                      className={`form-control modal-input ${errors.lastName ? "is-invalid" : ""}`}
                      value={form.lastName}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      placeholder="أدخل الاسم الأخير"
                    />
                    {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
                  </div>

                  {/* Job Title */}
                  <div className="col-12">
                    <label className="form-label modal-label">
                      <i className="fas fa-briefcase me-2" style={{ color: "#40c0ff" }} />
                      المسمى الوظيفي
                    </label>
                    <input
                      className={`form-control modal-input ${errors.jobTitle ? "is-invalid" : ""}`}
                      value={form.jobTitle}
                      onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                      placeholder="مثال: طبيب، ممرض، موظف استقبال..."
                    />
                    {errors.jobTitle && <div className="invalid-feedback">{errors.jobTitle}</div>}
                  </div>

                  {/* Hire Date */}
                  <div className="col-md-6">
                    <label className="form-label modal-label">
                      <i className="fas fa-calendar-alt me-2" style={{ color: "#40c0ff" }} />
                      تاريخ التعيين
                    </label>
                    <input
                      type="date"
                      className={`form-control modal-input ${errors.hireDate ? "is-invalid" : ""}`}
                      value={form.hireDate}
                      onChange={(e) => setForm({ ...form, hireDate: e.target.value })}
                    />
                    {errors.hireDate && <div className="invalid-feedback">{errors.hireDate}</div>}
                  </div>

                  {/* Salary */}
                  <div className="col-md-6">
                    <label className="form-label modal-label">
                      <i className="fas fa-dollar-sign me-2" style={{ color: "#40c0ff" }} />
                      الراتب (اختياري)
                    </label>
                    <input
                      type="number"
                      className="form-control modal-input"
                      value={form.salary}
                      onChange={(e) => setForm({ ...form, salary: e.target.value })}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  {/* Branch */}
                  <div className="col-md-6">
                    <label className="form-label modal-label">
                      <i className="fas fa-building me-2" style={{ color: "#40c0ff" }} />
                      الفرع
                    </label>
                    <select
                      className="form-select modal-input"
                      value={form.branchID}
                      onChange={(e) => setForm({ ...form, branchID: e.target.value })}
                    >
                      <option value="">-- اختر الفرع --</option>
                      {branchData?.branchesDropdown.map((b) => (
                        <option key={b.value} value={b.value}>{b.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* User ID (only create) */}
                  {!isEdit && (
                    <div className="col-md-6">
                      <label className="form-label modal-label">
                        <i className="fas fa-link me-2" style={{ color: "#40c0ff" }} />
                        ربط بحساب مستخدم (اختياري)
                      </label>
                      <input
                        type="number"
                        className="form-control modal-input"
                        value={form.userID}
                        onChange={(e) => setForm({ ...form, userID: e.target.value })}
                        placeholder="معرّف المستخدم"
                        min="1"
                      />
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="d-flex justify-content-end gap-2 mt-4 pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <button
                    type="button"
                    className="btn px-4"
                    onClick={onClose}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      color: "#8fadc8",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "10px",
                    }}
                  >
                    <i className="fas fa-times me-2" />
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="btn px-4"
                    disabled={loading}
                    style={{
                      background: "linear-gradient(135deg, #40c0ff, #0066cc)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "10px",
                      fontWeight: 600,
                      boxShadow: "0 4px 15px rgba(64,192,255,0.3)",
                    }}
                  >
                    {loading ? (
                      <><span className="spinner-border spinner-border-sm me-2" />{isEdit ? "جاري التحديث..." : "جاري الحفظ..."}</>
                    ) : (
                      <><i className={`fas fa-${isEdit ? "save" : "plus"} me-2`} />{isEdit ? "حفظ التعديلات" : "إضافة الموظف"}</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeModal;