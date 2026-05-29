 
import React, { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useLazyQuery } from "@apollo/client";
import { CREATE_APPOINTMENT, UPDATE_APPOINTMENT } from "./appointmentQueries";
import { GET_DOCTORS } from "../Doctor/doctorOperations";
import { GET_PATIENTS } from "../patient/patientOperations";
import { GET_CLINICS, SEARCH_CLINICS } from "../clinic/clinics";
import { GET_APPOINTMENT_TYPES, SEARCH_APPOINTMENT_TYPES } from "../appointmentType/appointmentTypes";
 
// ─── Searchable Dropdown Component ───────────────────────────────────────────

interface DropdownOption {
  value: number;
  label: string;
  sub?: string; // optional subtitle (e.g. specialization for doctor)
}

interface SearchableDropdownProps {
  label: string;
  icon: string;
  placeholder: string;
  required?: boolean;
  value: number | "";
  options: DropdownOption[];
  loading?: boolean;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  onSelect: (val: number) => void;
  onClear: () => void;
  selectedLabel?: string;
}

function SearchableDropdown({
  label,
  icon,
  placeholder,
  required,
  value,
  options,
  loading,
  searchTerm,
  onSearchChange,
  onSelect,
  onClear,
  selectedLabel,
}: SearchableDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
const [typeSearch,  setTypeSearch]  = useState("");


 const { data: allTypesData, loading: allTypesLoading } = useQuery(GET_APPOINTMENT_TYPES, {
  skip: !!typeSearch,
});
const { data: searchedTypesData, loading: searchedTypesLoading } = useQuery(SEARCH_APPOINTMENT_TYPES, {
  variables: { keyword: typeSearch },
  skip: !typeSearch,
});
const rawTypes = typeSearch
  ? (searchedTypesData?.searchAppointmentTypes ?? [])
  : (allTypesData?.appointmentTypes ?? []);
const typeOptions: DropdownOption[] = rawTypes
  .filter((t: any) => t.isActive && !t.isDeleted)
  .map((t: any) => ({
    value: t.appointmentTypeID,
    label: t.typeName,
    sub: `${t.defaultDurationMinutes} دقيقة`,
  }));
const typesLoading = allTypesLoading || searchedTypesLoading;
  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="col-md-6" ref={ref}>
      <label className="form-label fw-medium">
        {label} {required && <span className="text-danger">*</span>}
      </label>

      <div className="input-group position-relative">
        <span className="input-group-text">
          <i className={`fas ${icon} text-primary`}></i>
        </span>

        {/* If a value is selected, show the selected label with a clear button */}
        {value !== "" ? (
          <div
            className="form-control d-flex align-items-center justify-content-between"
            style={{ cursor: "pointer", background: "#f0f4ff" }}
            onClick={() => { onClear(); setOpen(false); }}
          >
            <span className="fw-medium text-primary">{selectedLabel}</span>
            <i className="fas fa-times-circle text-muted ms-2"></i>
          </div>
        ) : (
          <input
            type="text"
            className="form-control"
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => { onSearchChange(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            autoComplete="off"
          />
        )}

        {/* Dropdown list */}
        {open && value === "" && (
          <div
            className="dropdown-menu show w-100 shadow-sm border-0 mt-1 p-0"
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              zIndex: 1055,
              maxHeight: 220,
              overflowY: "auto",
              borderRadius: 10,
            }}
          >
            {loading ? (
              <div className="text-center py-3 text-muted small">
                <span className="spinner-border spinner-border-sm me-2"></span>
                جارٍ البحث...
              </div>
            ) : options.length === 0 ? (
              <div className="text-center py-3 text-muted small">
                <i className="fas fa-search-minus me-1"></i>
                لا توجد نتائج
              </div>
            ) : (
              options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="dropdown-item d-flex flex-column py-2 px-3"
                  style={{ borderBottom: "1px solid #f0f0f0" }}
                  onClick={() => { onSelect(opt.value); setOpen(false); onSearchChange(""); }}
                >
                  <span className="fw-medium">{opt.label}</span>
                  {opt.sub && <span className="text-muted small">{opt.sub}</span>}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

interface Props {
  appointment?: any;
  onClose: () => void;
  onSaved: () => void;
}

export default function AppointmentModal({ appointment, onClose, onSaved }: Props) {
  const isEdit = !!appointment;

  const [form, setForm] = useState({
    patientID:           appointment?.patientID         ?? ("" as number | ""),
    doctorID:            appointment?.doctorID          ?? ("" as number | ""),
    clinicID:            appointment?.clinicID          ?? ("" as number | ""),
    appointmentTypeID:   appointment?.appointmentTypeID ?? ("" as number | ""),
    appointmentDateTime: appointment?.appointmentDateTime
      ? new Date(appointment.appointmentDateTime).toISOString().slice(0, 16)
      : "",
    durationMinutes: appointment?.durationMinutes ?? 30,
    status:          appointment?.status          ?? "Scheduled",
    reason:          appointment?.reason          ?? "",
  });

  const [errors, setErrors] = useState<string[]>([]);

  // ── Search states ──
  const [patientSearch,  setPatientSearch]  = useState("");
  const [doctorSearch,   setDoctorSearch]   = useState("");
  const [clinicSearch,   setClinicSearch]   = useState("");

  // ── Selected labels (to display after selection) ──
  const [patientLabel,  setPatientLabel]  = useState(appointment?.patientName ?? "");
  const [doctorLabel,   setDoctorLabel]   = useState(appointment?.doctorName  ?? "");
  const [clinicLabel,   setClinicLabel]   = useState(appointment?.clinicName  ?? "");

  // ─── Fetch Doctors ───
  const { data: doctorData, loading: doctorsLoading } = useQuery(GET_DOCTORS, {
    variables: {
      filter: {
        page: 1,
        pageSize: 20,
        searchTerm: doctorSearch || null,
        isActive: true,
      },
    },
    skip: !doctorSearch && form.doctorID !== "",
  });

  const doctorOptions: DropdownOption[] = (doctorData?.doctors?.items ?? []).map((d: any) => ({
    value:  d.doctorID,
    label:  d.fullName,
    sub:    d.specialization,
  }));

  // ─── Fetch Patients ───
  const { data: patientData, loading: patientsLoading } = useQuery(GET_PATIENTS, {
    variables: {
      filter: {
        page:       1,
        pageSize:   20,
        searchTerm: patientSearch || null,
        isActive:   true,
      },
    },
    skip: !patientSearch && form.patientID !== "",
  });

  const patientOptions: DropdownOption[] = (patientData?.patients?.items ?? []).map((p: any) => ({
    value: p.patientID,
    label: p.fullName,
    sub:   `${p.phoneNumber ?? ""}${p.age ? " | " + p.age + " سنة" : ""}`,
  }));

  // ─── Fetch Clinics ───
  const { data: allClinicsData, loading: allClinicsLoading } = useQuery(GET_CLINICS, {
    skip: !!clinicSearch,
  });

  const { data: searchedClinicsData, loading: searchedClinicsLoading } = useQuery(SEARCH_CLINICS, {
    variables: { keyword: clinicSearch },
    skip: !clinicSearch,
  });

  const rawClinics = clinicSearch
    ? (searchedClinicsData?.searchClinics ?? [])
    : (allClinicsData?.clinics ?? []);

  const clinicOptions: DropdownOption[] = rawClinics
    .filter((c: any) => c.isActive && !c.isDeleted)
    .map((c: any) => ({
      value: c.clinicID,
      label: c.clinicName,
      sub:   c.address ?? "",
    }));

  const clinicsLoading = allClinicsLoading || searchedClinicsLoading;
const { data: typesData } = useQuery(GET_APPOINTMENT_TYPES);
const appointmentTypes = typesData?.appointmentTypes ?? [];

  // ─── Mutations ───
  const [create, { loading: creating }] = useMutation(CREATE_APPOINTMENT, {
    onCompleted: (d) => {
      if (d.createAppointment.success) onSaved();
      else setErrors(d.createAppointment.errors);
    },
  });

  const [update, { loading: updating }] = useMutation(UPDATE_APPOINTMENT, {
    onCompleted: (d) => {
      if (d.updateAppointment.success) onSaved();
      else setErrors(d.updateAppointment.errors);
    },
  });

 const handleSubmit = () => {
  if (!form.patientID || !form.doctorID || !form.appointmentDateTime) {
    setErrors(["يرجى ملء الحقول المطلوبة: المريض، الطبيب، والتاريخ"]);
    return;
  }

  const payload = {
    ...form,
    appointmentDateTime: new Date(form.appointmentDateTime),
    patientID:         +form.patientID,
    doctorID:          +form.doctorID,
    clinicID:          form.clinicID !== "" ? +form.clinicID : null,
    appointmentTypeID: form.appointmentTypeID !== "" ? +form.appointmentTypeID : null,
    durationMinutes:   +form.durationMinutes,
  };

  if (isEdit) {
    update({ variables: { input: { appointmentID: appointment.appointmentID, ...payload } } });
  } else {
    create({ variables: { input: payload } });
  }
};
  const loading = creating || updating;

  return (
    <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.55)" }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">

          {/* ─── Header ─── */}
          <div
            className="modal-header border-0"
            style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
          >
            <h5 className="modal-title text-white">
              <i className={`fas ${isEdit ? "fa-edit" : "fa-plus-circle"} me-2`}></i>
              {isEdit ? "تعديل الموعد" : "موعد جديد"}
            </h5>
            <button className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          {/* ─── Body ─── */}
          <div className="modal-body p-4">
            {errors.length > 0 && (
              <div className="alert alert-danger">
                {errors.map((e, i) => (
                  <div key={i}>
                    <i className="fas fa-exclamation-triangle me-1"></i>{e}
                  </div>
                ))}
              </div>
            )}

            <div className="row g-3">

              {/* ── Patient Searchable Dropdown ── */}
              <SearchableDropdown
                label="المريض"
                icon="fa-user"
                placeholder="ابحث باسم المريض..."
                required
                value={form.patientID}
                options={patientOptions}
                loading={patientsLoading}
                searchTerm={patientSearch}
                onSearchChange={setPatientSearch}
                selectedLabel={patientLabel}
                onSelect={(id) => {
                  const found = patientOptions.find((o) => o.value === id);
                  setForm((f) => ({ ...f, patientID: id }));
                  setPatientLabel(found?.label ?? "");
                }}
                onClear={() => {
                  setForm((f) => ({ ...f, patientID: "" }));
                  setPatientLabel("");
                  setPatientSearch("");
                }}
              />

              {/* ── Doctor Searchable Dropdown ── */}
              <SearchableDropdown
                label="الطبيب"
                icon="fa-user-md"
                placeholder="ابحث باسم الطبيب..."
                required
                value={form.doctorID}
                options={doctorOptions}
                loading={doctorsLoading}
                searchTerm={doctorSearch}
                onSearchChange={setDoctorSearch}
                selectedLabel={doctorLabel}
                onSelect={(id) => {
                  const found = doctorOptions.find((o) => o.value === id);
                  setForm((f) => ({ ...f, doctorID: id }));
                  setDoctorLabel(found?.label ?? "");
                }}
                onClear={() => {
                  setForm((f) => ({ ...f, doctorID: "" }));
                  setDoctorLabel("");
                  setDoctorSearch("");
                }}
              />

              {/* ── Clinic Searchable Dropdown ── */}
              <SearchableDropdown
                label="العيادة"
                icon="fa-hospital"
                placeholder="ابحث باسم العيادة..."
                value={form.clinicID}
                options={clinicOptions}
                loading={clinicsLoading}
                searchTerm={clinicSearch}
                onSearchChange={setClinicSearch}
                selectedLabel={clinicLabel}
                onSelect={(id) => {
                  const found = clinicOptions.find((o) => o.value === id);
                  setForm((f) => ({ ...f, clinicID: id }));
                  setClinicLabel(found?.label ?? "");
                }}
                onClear={() => {
                  setForm((f) => ({ ...f, clinicID: "" }));
                  setClinicLabel("");
                  setClinicSearch("");
                }}
              />

              {/* ── Appointment Type (plain input — keep as-is or extend later) ── */}
              <div className="col-md-6">
                <label className="form-label fw-medium">نوع الموعد</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="fas fa-tag text-primary"></i>
                  </span>
                 <select className="form-select" value={form.appointmentTypeID}
  onChange={(e) => setForm((f) => ({ ...f, appointmentTypeID: e.target.value }))}>
  <option value="">-- اختر نوع الموعد --</option>
  {appointmentTypes.filter((t: any) => t.isActive).map((t: any) => (
    <option key={t.appointmentTypeID} value={t.appointmentTypeID}>{t.typeName}</option>
  ))}
</select>
                </div>
              </div>

              {/* ── Date & Time ── */}
              <div className="col-md-6">
                <label className="form-label fw-medium">
                  التاريخ والوقت <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="fas fa-calendar text-primary"></i>
                  </span>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={form.appointmentDateTime}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, appointmentDateTime: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* ── Duration ── */}
              <div className="col-md-6">
                <label className="form-label fw-medium">المدة (دقيقة)</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="fas fa-hourglass text-primary"></i>
                  </span>
                  <select
                    className="form-select"
                    value={form.durationMinutes}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, durationMinutes: +e.target.value }))
                    }
                  >
                    {[15, 20, 30, 45, 60, 90].map((d) => (
                      <option key={d} value={d}>{d} دقيقة</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* ── Status (edit only) ── */}
              {isEdit && (
                <div className="col-md-6">
                  <label className="form-label fw-medium">الحالة</label>
                  <select
                    className="form-select"
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  >
                    {["Scheduled", "In Progress", "Completed", "Cancelled"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* ── Reason ── */}
              <div className="col-12">
                <label className="form-label fw-medium">سبب الزيارة</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="اكتب سبب الزيارة..."
                  value={form.reason}
                  onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* ─── Footer ─── */}
          <div className="modal-footer border-0 bg-light">
            <button className="btn btn-light px-4" onClick={onClose}>إلغاء</button>
            <button
              className="btn btn-primary px-4"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  جارٍ الحفظ...
                </>
              ) : (
                <>
                  <i className={`fas ${isEdit ? "fa-save" : "fa-plus"} me-2`}></i>
                  {isEdit ? "حفظ التعديلات" : "إنشاء الموعد"}
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}