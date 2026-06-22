import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@apollo/client";
import React from "react";
import { CREATE_DOCTOR, DELETE_DOCTOR, GET_DOCTOR_BY_ID, GET_DOCTORS, GET_EMPLOYEES_DROPDOWN, GET_SPECIALIZATIONS_DROPDOWN, TOGGLE_DOCTOR_STATUS, UPDATE_DOCTOR } from "./doctorOperations";
import PermissionGuard from "../Login/auth/PermissionGuard";
import { Permissions } from "../Login/auth/permissions";



// ─────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────

interface DropdownItem  { value: string; label: string; }
interface DoctorListDto {
  doctorID: number; fullName: string; specialization: string;
  specializationID: number; medicalLicenseNumber: string; isActive: boolean;
}
interface DoctorDto {
  doctorID: number; employeeID: number; employeeFullName: string;
  firstName: string; lastName: string; specialization: string;
  specializationID: number; specializationName: string;
  medicalLicenseNumber: string; jobTitle: string; createdAt: string; isActive: boolean;
}
interface PaginatedDoctors {
  items: DoctorListDto[]; totalCount: number;
  page: number; pageSize: number; totalPages: number;
}
interface DoctorFilterInput {
  searchTerm?: string; specializationID?: number;
  isActive?: boolean; page: number; pageSize: number;
}

// ─────────────────────────────────────────────
//  Select Component
// ─────────────────────────────────────────────

const SelectField = ({
  label, value, onChange, options, placeholder, disabled,
}: {
  label: string; value: string; onChange: (v: string) => void;
  options: DropdownItem[]; placeholder?: string; disabled?: boolean;
}) => (
  <div style={styles.formGroup}>
    <label style={styles.label}>{label}</label>
    <select
      style={styles.input}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    >
      <option value="">{placeholder ?? "-- اختر --"}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
);

// ─────────────────────────────────────────────
//  Modal
// ─────────────────────────────────────────────

const DoctorModal = ({
  doctor, onClose, onSave,
}: { doctor?: DoctorDto | null; onClose: () => void; onSave: () => void }) => {
  const isEdit = !!doctor;

  const [form, setForm] = useState({
    employeeID:           doctor?.employeeID?.toString() ?? "",
    specializationID:     doctor?.specializationID?.toString() ?? "",
    medicalLicenseNumber: doctor?.medicalLicenseNumber ?? "",
  });
  const [error, setError] = useState("");

 const { data: empData, loading: empLoading } = useQuery<{ employeesDropdown: DropdownItem[] }>(GET_EMPLOYEES_DROPDOWN);

const { data: specData, loading: specLoading } = useQuery<{ specializationsDropdown: DropdownItem[] }>(GET_SPECIALIZATIONS_DROPDOWN);

const employees = empData?.employeesDropdown ?? [];
const specializations = specData?.specializationsDropdown ?? [];

  const [createDoctor, { loading: creating }] = useMutation(CREATE_DOCTOR, {
    onCompleted: () => { onSave(); onClose(); },
    onError: (e) => setError(e.message),
    refetchQueries: [GET_DOCTORS],
  });

  const [updateDoctor, { loading: updating }] = useMutation(UPDATE_DOCTOR, {
    onCompleted: () => { onSave(); onClose(); },
    onError: (e) => setError(e.message),
    refetchQueries: [GET_DOCTORS],
  });

  const handleSubmit = () => {
    setError("");
    if (!form.specializationID || !form.medicalLicenseNumber) {
      setError("جميع الحقول مطلوبة");
      return;
    }
    if (!isEdit && !form.employeeID) {
      setError("يرجى اختيار الموظف");
      return;
    }

    if (isEdit) {
      updateDoctor({
        variables: {
          input: {
            doctorID:             doctor!.doctorID,
            specializationID:     parseInt(form.specializationID),
            medicalLicenseNumber: form.medicalLicenseNumber,
          },
        },
      });
    } else {
      createDoctor({
        variables: {
          input: {
            employeeID:           parseInt(form.employeeID),
            specializationID:     parseInt(form.specializationID),
            medicalLicenseNumber: form.medicalLicenseNumber,
          },
        },
      });
    }
  };

  const loading = creating || updating || empLoading || specLoading;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>
            {isEdit ? "تعديل بيانات الطبيب" : "إضافة طبيب جديد"}
          </h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        {error && <div style={styles.errorBanner}>{error}</div>}

        <div style={styles.formGrid}>
          {/* Employees Dropdown - فقط عند الإضافة */}
          {!isEdit && (
            <SelectField
              label="الموظف"
              value={form.employeeID}
              onChange={(v) => setForm({ ...form, employeeID: v })}
              options={employees}
              placeholder="-- اختر الموظف --"
              disabled={empLoading}
            />
          )}

          {/* Specializations Dropdown */}
          <SelectField
            label="التخصص"
            value={form.specializationID}
            onChange={(v) => setForm({ ...form, specializationID: v })}
            options={specializations}
            placeholder="-- اختر التخصص --"
            disabled={specLoading}
          />

          {/* License Number */}
          <div style={styles.formGroup}>
            <label style={styles.label}>رقم الترخيص الطبي</label>
            <input
              style={styles.input}
              value={form.medicalLicenseNumber}
              onChange={(e) => setForm({ ...form, medicalLicenseNumber: e.target.value })}
              placeholder="أدخل رقم الترخيص"
            />
          </div>
        </div>

        <div style={styles.modalFooter}>
          <button onClick={onClose} style={styles.cancelBtn} disabled={loading}>إلغاء</button>
          <button onClick={handleSubmit} style={styles.saveBtn} disabled={loading}>
            {loading ? "جاري الحفظ..." : "حفظ"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
//  Main Page
// ─────────────────────────────────────────────

export default function DoctorsPage() {
  const [filter, setFilter] = useState<DoctorFilterInput>({ page: 1, pageSize: 10 });
  const [searchInput, setSearchInput] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorDto | null>(null);
  const [showModal, setShowModal]   = useState(false);
  const [isEditing, setIsEditing]   = useState(false);

  // Dropdown for filter bar
 const { data: specData } = useQuery<{ specializationsDropdown: DropdownItem[] }>(GET_SPECIALIZATIONS_DROPDOWN);

const specializations = specData?.specializationsDropdown ?? [];

const { data, loading, error, refetch } = useQuery<{ doctors: PaginatedDoctors }>(
  GET_DOCTORS, { variables: { filter }, fetchPolicy: "cache-and-network" }
);
// وغير
 
  const { data: detailData } = useQuery<{ doctorById: DoctorDto }>(GET_DOCTOR_BY_ID, {
  variables: { doctorId: selectedDoctor?.doctorID },
  skip: !selectedDoctor || !isEditing,
});
// وغير
detailData?.doctorById

  const [deleteDoctor]  = useMutation(DELETE_DOCTOR,       { refetchQueries: [GET_DOCTORS] });
  const [toggleStatus]  = useMutation(TOGGLE_DOCTOR_STATUS, { refetchQueries: [GET_DOCTORS] });

  const handleSearch = useCallback(() => {
    setFilter((f) => ({ ...f, searchTerm: searchInput, page: 1 }));
  }, [searchInput]);

const doctors = data?.doctors;

  return (
    <div style={styles.page} dir="rtl">
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>إدارة الأطباء</h1>
          <p style={styles.subtitle}>{doctors?.totalCount ?? 0} طبيب مسجل</p>
        </div>
    <PermissionGuard permission={Permissions.Doctors.Create}>
  <button onClick={() => { setSelectedDoctor(null); setIsEditing(false); setShowModal(true); }} style={styles.addBtn}>
    + إضافة طبيب
  </button>
</PermissionGuard>
      </div>

      {/* Filters */}
      <div style={styles.filterBar}>
        <input
          style={styles.searchInput}
          placeholder="ابحث بالاسم أو رقم الترخيص..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button onClick={handleSearch} style={styles.searchBtn}>بحث</button>

        {/* Specialization Filter Dropdown */}
        <select
          style={styles.select}
          onChange={(e) => setFilter((f) => ({
            ...f,
            specializationID: e.target.value ? parseInt(e.target.value) : undefined,
            page: 1,
          }))}
        >
          <option value="">كل التخصصات</option>
          {specializations.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          style={styles.select}
          onChange={(e) => setFilter((f) => ({
            ...f,
            isActive: e.target.value === "" ? undefined : e.target.value === "true",
            page: 1,
          }))}
        >
          <option value="">الكل</option>
          <option value="true">نشط</option>
          <option value="false">غير نشط</option>
        </select>
      </div>

      {/* Table */}
      {loading && <div style={styles.loadingText}>جاري التحميل...</div>}
      {error   && <div style={styles.errorBanner}>{error.message}</div>}

      {!loading && doctors && (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  {["#", "الاسم", "التخصص", "رقم الترخيص", "الحالة", "إجراءات"].map((h) => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
{doctors.items.map((doctor: DoctorListDto) => (
                  <tr key={doctor.doctorID} style={styles.tr}>
                    <td style={styles.td}>{doctor.doctorID}</td>
                    <td style={styles.td}>{doctor.fullName}</td>
                    <td style={styles.td}>
                      <span style={styles.specializationTag}>{doctor.specialization}</span>
                    </td>
                    <td style={styles.td}>{doctor.medicalLicenseNumber}</td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.badge,
                        background: doctor.isActive ? "#d1fae5" : "#fee2e2",
                        color:      doctor.isActive ? "#065f46" : "#991b1b",
                      }}>
                        {doctor.isActive ? "نشط" : "غير نشط"}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actions}>
              <PermissionGuard permission={Permissions.Doctors.Update}>
  <button style={styles.editBtn} onClick={() => {
    setSelectedDoctor(doctor as any);
    setIsEditing(true);
    setShowModal(true);
  }}>تعديل</button>
</PermissionGuard>

<PermissionGuard permission={Permissions.Doctors.Update}>
  <button style={styles.toggleBtn} onClick={() => toggleStatus({ variables: { doctorId: doctor.doctorID } })}>
    {doctor.isActive ? "تعطيل" : "تفعيل"}
  </button>
</PermissionGuard>

<PermissionGuard permission={Permissions.Doctors.Delete}>
  <button style={styles.deleteBtn} onClick={() => {
    if (window.confirm("هل أنت متأكد من حذف هذا الطبيب؟"))
      deleteDoctor({ variables: { doctorId: doctor.doctorID } });
  }}>حذف</button>
</PermissionGuard>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={styles.pagination}>
            <button style={styles.pageBtn} disabled={filter.page <= 1}
              onClick={() => setFilter((f) => ({ ...f, page: f.page - 1 }))}>السابق</button>
            <span style={styles.pageInfo}>صفحة {filter.page} من {doctors.totalPages}</span>
            <button style={styles.pageBtn} disabled={filter.page >= doctors.totalPages}
              onClick={() => setFilter((f) => ({ ...f, page: f.page + 1 }))}>التالي</button>
          </div>
        </>
      )}

      {showModal && (
        <DoctorModal
doctor={isEditing ? (detailData?.doctorById ?? null) : null}          onClose={() => setShowModal(false)}
          onSave={() => refetch()}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
//  Styles
// ─────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  page:         { padding: "24px", fontFamily: "Tajawal, sans-serif", background: "#f8fafc", minHeight: "100vh", direction: "rtl" },
  header:       { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" },
  title:        { fontSize: "24px", fontWeight: 700, color: "#1e293b", margin: 0 },
  subtitle:     { fontSize: "14px", color: "#64748b", marginTop: "4px" },
  addBtn:       { background: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontSize: "14px", fontWeight: 600 },
  filterBar:    { display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" },
  searchInput:  { flex: 1, minWidth: "220px", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "14px", outline: "none" },
  searchBtn:    { background: "#0f172a", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 18px", cursor: "pointer", fontSize: "14px" },
  select:       { padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "14px", background: "#fff", cursor: "pointer" },
  tableWrapper: { background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden" },
  table:        { width: "100%", borderCollapse: "collapse" },
  thead:        { background: "#f1f5f9" },
  th:           { padding: "12px 16px", textAlign: "right", fontSize: "13px", fontWeight: 600, color: "#475569", borderBottom: "1px solid #e2e8f0" },
  tr:           { borderBottom: "1px solid #f1f5f9" },
  td:           { padding: "12px 16px", fontSize: "14px", color: "#334155" },
  badge:        { display: "inline-block", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600 },
  specializationTag: { background: "#eff6ff", color: "#1d4ed8", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 500 },
  actions:      { display: "flex", gap: "8px" },
  editBtn:      { background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", borderRadius: "6px", padding: "5px 12px", cursor: "pointer", fontSize: "12px" },
  toggleBtn:    { background: "#fefce8", color: "#854d0e", border: "1px solid #fde68a", borderRadius: "6px", padding: "5px 12px", cursor: "pointer", fontSize: "12px" },
  deleteBtn:    { background: "#fff1f2", color: "#be123c", border: "1px solid #fecdd3", borderRadius: "6px", padding: "5px 12px", cursor: "pointer", fontSize: "12px" },
  pagination:   { display: "flex", justifyContent: "center", alignItems: "center", gap: "16px", marginTop: "20px" },
  pageBtn:      { background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "8px 16px", cursor: "pointer", fontSize: "13px" },
  pageInfo:     { fontSize: "13px", color: "#64748b" },
  loadingText:  { textAlign: "center", padding: "40px", color: "#94a3b8" },
  errorBanner:  { background: "#fee2e2", color: "#991b1b", padding: "12px 16px", borderRadius: "8px", marginBottom: "16px", fontSize: "14px" },
  overlay:      { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal:        { background: "#fff", borderRadius: "12px", padding: "24px", width: "480px", maxWidth: "90vw", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" },
  modalHeader:  { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
  modalTitle:   { fontSize: "18px", fontWeight: 700, color: "#1e293b", margin: 0 },
  closeBtn:     { background: "none", border: "none", fontSize: "18px", cursor: "pointer", color: "#94a3b8" },
  formGrid:     { display: "flex", flexDirection: "column", gap: "16px" },
  formGroup:    { display: "flex", flexDirection: "column", gap: "6px" },
  label:        { fontSize: "13px", fontWeight: 600, color: "#374151" },
  input:        { padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: "8px", fontSize: "14px", outline: "none", width: "100%", boxSizing: "border-box" },
  modalFooter:  { display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "24px" },
  cancelBtn:    { background: "#f1f5f9", color: "#475569", border: "none", borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontSize: "14px" },
  saveBtn:      { background: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontSize: "14px", fontWeight: 600 },
};
