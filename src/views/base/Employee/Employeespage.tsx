import React, { useState, useCallback } from "react";
import { useMutation, useQuery } from "@apollo/client";
import Swal from "sweetalert2";
 
import "./employees.css";
import { EmployeeFilterInput, EmployeeDto, EmployeeListDto, PaginatedEmployees } from "./EmployeeListDto";
import EmployeeModal from "./Employeemodal";
import { GET_EMPLOYEES, GET_EMPLOYEE_BY_ID, DELETE_EMPLOYEE, TOGGLE_EMPLOYEE_STATUS } from "./Employeequeries";
import PermissionGuard from "../Login/auth/PermissionGuard";
import { Permissions } from "../Login/auth/permissions";

const EmployeesPage: React.FC = () => {
  // ─────────────────── State ───────────────────
  const [filter, setFilter] = useState<EmployeeFilterInput>({
    searchTerm: "",
    branchID: null,
    isActive: null,
    page: 1,
    pageSize: 10,
  });
  const [searchInput, setSearchInput] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState<EmployeeDto | null>(null);
  const [detailEmployee, setDetailEmployee] = useState<EmployeeListDto | null>(null);

  const filterVariables = { filter };

  // ─────────────────── Queries ───────────────────
  const { data, loading, error, refetch } = useQuery<{ employees: PaginatedEmployees }>(
    GET_EMPLOYEES,
    { variables: filterVariables, fetchPolicy: "cache-and-network" }
  );
console.log("EMP DATA", data);
console.log("EMP ERROR", error);
  const { data: detailData, loading: detailLoading } = useQuery<{ employeeById: EmployeeDto }>(
    GET_EMPLOYEE_BY_ID,
    {
      variables: { employeeId: detailEmployee?.employeeID },
      skip: !detailEmployee,
      fetchPolicy: "network-only",
    }
  );

  // ─────────────────── Mutations ───────────────────
  const [deleteEmployee, { loading: deleting }] = useMutation(DELETE_EMPLOYEE, {
    refetchQueries: [{ query: GET_EMPLOYEES, variables: filterVariables }],
  });

  const [toggleStatus] = useMutation(TOGGLE_EMPLOYEE_STATUS, {
    refetchQueries: [{ query: GET_EMPLOYEES, variables: filterVariables }],
  });

  // ─────────────────── Handlers ───────────────────
  const handleSearch = useCallback(() => {
    setFilter((f) => ({ ...f, searchTerm: searchInput.trim(), page: 1 }));
  }, [searchInput]);

  const handleSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setFilter({ searchTerm: "", branchID: null, isActive: null, page: 1, pageSize: 10 });
  };

  const handleOpenCreate = () => {
    setEditEmployee(null);
    setShowModal(true);
  };

  const handleOpenEdit = async (emp: EmployeeListDto) => {
    setDetailEmployee(emp);
  };

  // When detail loads, open modal
  React.useEffect(() => {
    if (detailData?.employeeById && detailEmployee) {
      setEditEmployee(detailData.employeeById);
      setShowModal(true);
      setDetailEmployee(null);
    }
  }, [detailData]);

  const handleDelete = async (emp: EmployeeListDto) => {
    const result = await Swal.fire({
      title: `حذف موظف`,
      html: `هل أنت متأكد من حذف <strong>${emp.fullName}</strong>؟<br/><small style="color:#aaa">سيتم الحذف بصورة منطقية</small>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
      confirmButtonColor: "#e74c3c",
      cancelButtonColor: "#3085d6",
      background: "#0f1923",
      color: "#fff",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteEmployee({ variables: { employeeId: emp.employeeID } });
      Swal.fire({ title: "تم الحذف!", text: "تم حذف الموظف بنجاح.", icon: "success", background: "#0f1923", color: "#fff", timer: 2000, showConfirmButton: false });
    } catch (err: any) {
      Swal.fire({ title: "خطأ!", text: err.message, icon: "error", background: "#0f1923", color: "#fff" });
    }
  };

  const handleToggle = async (emp: EmployeeListDto) => {
    try {
      const { data } = await toggleStatus({ variables: { employeeId: emp.employeeID } });
      const newStatus = data?.toggleEmployeeStatus;
      Swal.fire({
        toast: true, position: "top-end", showConfirmButton: false, timer: 2500,
        icon: "success",
        title: `تم ${newStatus ? "تفعيل" : "تعطيل"} الموظف`,
        background: "#0f1923", color: "#fff",
      });
    } catch (err: any) {
      Swal.fire({ title: "خطأ!", text: err.message, icon: "error", background: "#0f1923", color: "#fff" });
    }
  };

  const handlePageChange = (page: number) => {
    setFilter((f) => ({ ...f, page }));
  };

  // ─────────────────── Render ───────────────────
  const employees = data?.employees;
  console.log("EMP RAW:", employees);
  const items = employees?.items ?? [];
  const totalPages = employees?.totalPages ?? 1;
  const totalCount = employees?.totalCount ?? 0;
console.log(items);
console.log("FULL EMP:", JSON.stringify(data, null, 2));
  return (
    <div className="emp-page" dir="rtl">

      {/* ── Page Header ── */}
      <div className="emp-page-header">
        <div className="emp-header-glow" />
        <div className="container-fluid">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="emp-header-icon">
                <i className="fas fa-users" />
              </div>
              <div>
                <h1 className="emp-page-title">إدارة الموظفين</h1>
                <p className="emp-page-subtitle">
                  <i className="fas fa-circle-dot me-1" style={{ color: "#40c0ff", fontSize: 10 }} />
                  {totalCount} موظف مسجل في النظام
                </p>
              </div>
            </div>
            {/* <button className="btn emp-btn-primary" onClick={handleOpenCreate}>
              <i className="fas fa-user-plus me-2" />
              إضافة موظف
            </button> */}
            <PermissionGuard permission={Permissions.Employees.Create}>
  <button className="btn btn-primary" onClick={handleOpenCreate}> 
    إضافة موظف
  </button>
</PermissionGuard>

          </div>
        </div>
      </div>

      <div className="container-fluid px-4 pb-4">

        {/* ── Filter Bar ── */}
        <div className="emp-filter-card mb-4">
          <div className="row g-3 align-items-end">
            {/* Search */}
            <div className="col-md-4">
              <label className="emp-label">
                <i className="fas fa-search me-2" />بحث
              </label>
              <div className="emp-search-wrapper">
                <input
                  className="form-control emp-input"
                  placeholder="ابحث باسم الموظف أو المسمى الوظيفي..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={handleSearchKey}
                />
                <button className="emp-search-btn" onClick={handleSearch}>
                  <i className="fas fa-search" />
                </button>
              </div>
            </div>

            {/* Status Filter */}
            <div className="col-md-3">
              <label className="emp-label">
                <i className="fas fa-toggle-on me-2" />الحالة
              </label>
              <select
                className="form-select emp-input"
                value={filter.isActive === null ? "" : String(filter.isActive)}
                onChange={(e) =>
                  setFilter((f) => ({
                    ...f,
                    isActive: e.target.value === "" ? null : e.target.value === "true",
                    page: 1,
                  }))
                }
              >
                <option value="">الكل</option>
                <option value="true">نشط</option>
                <option value="false">غير نشط</option>
              </select>
            </div>

            {/* Page Size */}
            <div className="col-md-2">
              <label className="emp-label">
                <i className="fas fa-list me-2" />عدد السجلات
              </label>
              <select
                className="form-select emp-input"
                value={filter.pageSize}
                onChange={(e) =>
                  setFilter((f) => ({ ...f, pageSize: parseInt(e.target.value), page: 1 }))
                }
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>

            {/* Reset */}
            <div className="col-md-3 d-flex gap-2">
              <button className="btn emp-btn-outline w-100" onClick={handleClearFilters}>
                <i className="fas fa-rotate-left me-2" />مسح الفلاتر
              </button>
              <button className="btn emp-btn-ghost" onClick={() => refetch()} title="تحديث">
                <i className="fas fa-sync-alt" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Table ── */}
        <div className="emp-table-card">
          {/* Loading bar */}
          {loading && <div className="emp-loading-bar"><div className="emp-loading-bar-inner" /></div>}

          {error && (
            <div className="emp-empty-state text-center py-5">
              <i className="fas fa-triangle-exclamation fa-3x mb-3" style={{ color: "#ff6b6b" }} />
              <p style={{ color: "#ff6b6b" }}>حدث خطأ في تحميل البيانات</p>
              <button className="btn emp-btn-primary mt-2" onClick={() => refetch()}>إعادة المحاولة</button>
            </div>
          )}

          {!error && (
            <div className="table-responsive">
              <table className="table emp-table mb-0">
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>#</th>
                    <th><i className="fas fa-user me-2 op-50" />الموظف</th>
                    <th><i className="fas fa-briefcase me-2 op-50" />المسمى الوظيفي</th>
                    <th><i className="fas fa-building me-2 op-50" />الفرع</th>
                    <th><i className="fas fa-calendar me-2 op-50" />تاريخ التعيين</th>
                    <th style={{ width: 110 }}>الحالة</th>
                    <th style={{ width: 140 }} className="text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {!loading && items.length === 0 && (
                    <tr>
                      <td colSpan={7}>
                        <div className="emp-empty-state text-center py-5">
                          <div className="emp-empty-icon mb-3">
                            <i className="fas fa-users-slash" />
                          </div>
                          <p className="mb-1" style={{ color: "#6b8fbd", fontSize: 16 }}>لا توجد بيانات</p>
                          <small style={{ color: "#4a6580" }}>جرب تغيير فلاتر البحث</small>
                        </div>
                      </td>
                    </tr>
                  )}

                  {items.map((emp, idx) => (
                    <tr key={emp.employeeID} className="emp-table-row">
                      <td className="text-muted" style={{ fontSize: 13 }}>
                        {(filter.page - 1) * filter.pageSize + idx + 1}
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="emp-avatar">
                            {emp.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="emp-name">{emp.fullName}</div>
                            <div className="emp-id">ID: {emp.employeeID}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="emp-badge-job">
                          <i className="fas fa-circle-dot me-1" style={{ fontSize: 8 }} />
                          {emp.jobTitle}
                        </span>
                      </td>
                      <td>
                        {emp.branchName ? (
                          <span className="emp-badge-branch">
                            <i className="fas fa-building me-1" />
                            {emp.branchName}
                          </span>
                        ) : (
                          <span className="text-muted fst-italic" style={{ fontSize: 13 }}>—</span>
                        )}
                      </td>
                      <td style={{ fontSize: 13, color: "#8fadc8" }}>
                        <i className="fas fa-calendar-check me-2" style={{ color: "#40c0ff", opacity: 0.7 }} />
                        {new Date(emp.hireDate).toLocaleDateString("ar-EG", {
                          year: "numeric", month: "short", day: "numeric",
                        })}
                      </td>
                      <td>
                                                  <PermissionGuard permission={Permissions.Employees.Update}>

                        <button
                          className={`emp-status-badge ${emp.isActive ? "active" : "inactive"}`}
                          onClick={() => handleToggle(emp)}
                          title={`انقر لـ${emp.isActive ? "تعطيل" : "تفعيل"}`}
                        >
                          <i className={`fas fa-${emp.isActive ? "circle-check" : "circle-xmark"} me-1`} />
                          {emp.isActive ? "نشط" : "معطل"}
                        </button>
                        </PermissionGuard>
                      </td>
                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          <PermissionGuard permission={Permissions.Employees.Update}>

                          <button
                            className="btn emp-action-btn edit"
                            onClick={() => handleOpenEdit(emp)}
                            disabled={detailLoading}
                            title="تعديل"
                          >
                            {detailLoading && detailEmployee?.employeeID === emp.employeeID
                              ? <span className="spinner-border spinner-border-sm" />
                              : <i className="fas fa-pen" />
                            }
                          </button>
                          </PermissionGuard>

 
                          <PermissionGuard permission={Permissions.Employees.Delete}>

                          <button
                            className="btn emp-action-btn delete"
                            onClick={() => handleDelete(emp)}
                            disabled={deleting}
                            title="حذف"
                          >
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

          {/* Pagination */}
          {employees && totalPages > 1 && (
            <div className="emp-pagination">
              <span className="emp-pagination-info">
                صفحة {employees.page} من {totalPages} • إجمالي {totalCount} سجل
              </span>
              <div className="d-flex gap-1">
                <button
                  className="btn emp-page-btn"
                  disabled={filter.page <= 1}
                  onClick={() => handlePageChange(1)}
                >
                  <i className="fas fa-angles-right" />
                </button>
                <button
                  className="btn emp-page-btn"
                  disabled={filter.page <= 1}
                  onClick={() => handlePageChange(filter.page - 1)}
                >
                  <i className="fas fa-angle-right" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - filter.page) <= 1)
                  .reduce<(number | "…")[]>((acc, p, i, arr) => {
                    if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("…");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) =>
                    p === "…" ? (
                      <span key={`e${i}`} className="emp-page-btn" style={{ cursor: "default", opacity: 0.4 }}>…</span>
                    ) : (
                      <button
                        key={p}
                        className={`btn emp-page-btn ${filter.page === p ? "active" : ""}`}
                        onClick={() => handlePageChange(p as number)}
                      >
                        {p}
                      </button>
                    )
                  )}

                <button
                  className="btn emp-page-btn"
                  disabled={filter.page >= totalPages}
                  onClick={() => handlePageChange(filter.page + 1)}
                >
                  <i className="fas fa-angle-left" />
                </button>
                <button
                  className="btn emp-page-btn"
                  disabled={filter.page >= totalPages}
                  onClick={() => handlePageChange(totalPages)}
                >
                  <i className="fas fa-angles-left" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <EmployeeModal
        show={showModal}
        onClose={() => { setShowModal(false); setEditEmployee(null); }}
        employee={editEmployee}
        filterVariables={filterVariables}
      />
    </div>
  );
};

export default EmployeesPage;