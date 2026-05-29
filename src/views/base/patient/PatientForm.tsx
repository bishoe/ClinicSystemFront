import React, { useEffect, useState } from "react";
import { useMutation } from "@apollo/client";
import type {
  PatientDto,
  CreatePatientInput,
  UpdatePatientInput,
  CreatePatientMutation,
  UpdatePatientMutation,
} from "./patient.types";
import { CREATE_PATIENT, UPDATE_PATIENT } from "./patientOperations";

interface Branch { branchID: number; branchName: string; }

interface PatientFormProps {
  patient?: PatientDto;
  branches?: Branch[];
  isAdmin?: boolean;
  onSuccess?: (p: PatientDto) => void;
  onCancel?: () => void;
}

const EMPTY: CreatePatientInput & { branchID?: number } = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  phoneNumber: "",
  address: "",
  medicationAllergies: "",
  history: "",
};

export const PatientForm: React.FC<PatientFormProps> = ({
  patient,
  branches = [],
  isAdmin = false,
  onSuccess,
  onCancel,
}) => {
  const isEdit = !!patient;
  const [form, setForm] = useState({ ...EMPTY });
  const [errors, setErrors] = useState<Partial<typeof EMPTY>>({});

  useEffect(() => {
    if (patient) {
      setForm({
        firstName: patient.firstName,
        lastName: patient.lastName,
        dateOfBirth: patient.dateOfBirth?.split("T")[0] ?? "",
        gender: patient.gender,
        phoneNumber: patient.phoneNumber ?? "",
        address: patient.address ?? "",
        medicationAllergies: patient.medicationAllergies ?? "",
        history: patient.history ?? "",
        branchID: patient.branchID ?? undefined,
      });
    }
  }, [patient]);

  const [createPatient, { loading: creating }] = useMutation<CreatePatientMutation>(CREATE_PATIENT);
  const [updatePatient, { loading: updating }] = useMutation<UpdatePatientMutation>(UPDATE_PATIENT);
  const loading = creating || updating;

  const validate = () => {
    const e: Partial<typeof EMPTY> = {};
    if (!form.firstName.trim()) e.firstName = "مطلوب";
    if (!form.lastName.trim()) e.lastName = "مطلوب";
    if (!form.dateOfBirth) e.dateOfBirth = "مطلوب";
    if (!form.gender) e.gender = "مطلوب";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const toIso = (d: string) => d ? new Date(d).toISOString() : d;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === "branchID" ? (value ? Number(value) : undefined) : value,
    }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && patient) {
      const input: UpdatePatientInput = {
        patientID: patient.patientID,
        ...form,
        branchID: form.branchID ? Number(form.branchID) : undefined,
        dateOfBirth: form.dateOfBirth ? toIso(form.dateOfBirth) : undefined,
      };
      const { data } = await updatePatient({ variables: { input } });
      if (data?.updatePatient.success && data.updatePatient.patient) {
        onSuccess?.(data.updatePatient.patient);
      } else {
        alert(data?.updatePatient.error ?? "حدث خطأ");
      }
    } else {
      const input = {
        ...form,
        branchID: form.branchID ? Number(form.branchID) : undefined,
        dateOfBirth: toIso(form.dateOfBirth),
      };
      const { data } = await createPatient({ variables: { input } });
      if (data?.createPatient.success && data.createPatient.patient) {
        onSuccess?.(data.createPatient.patient);
        setForm({ ...EMPTY });
      } else {
        alert(data?.createPatient.error ?? "حدث خطأ");
      }
    }
  };

  const cls = (f: keyof typeof EMPTY) =>
    `form-control form-control-sm${errors[f] ? " is-invalid" : ""}`;

  return (
    <form onSubmit={handleSubmit} dir="rtl">
      <div className="row g-3">
        <div className="col-6">
          <label className="form-label small fw-semibold">
            الاسم الأول <span className="text-danger">*</span>
          </label>
          <input
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            className={cls("firstName")}
            placeholder="محمد"
          />
          {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
        </div>

        <div className="col-6">
          <label className="form-label small fw-semibold">
            الاسم الأخير <span className="text-danger">*</span>
          </label>
          <input
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            className={cls("lastName")}
            placeholder="أحمد"
          />
          {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
        </div>

        <div className="col-6">
          <label className="form-label small fw-semibold">
            <i className="fas fa-birthday-cake me-1 text-muted" />
            تاريخ الميلاد <span className="text-danger">*</span>
          </label>
          <input
            type="date"
            name="dateOfBirth"
            value={form.dateOfBirth}
            onChange={handleChange}
            className={cls("dateOfBirth")}
          />
          {errors.dateOfBirth && <div className="invalid-feedback">{errors.dateOfBirth}</div>}
        </div>

        <div className="col-6">
          <label className="form-label small fw-semibold">
            <i className="fas fa-venus-mars me-1 text-muted" />
            النوع <span className="text-danger">*</span>
          </label>
          <select
            name="gender"
            value={form.gender}
            onChange={handleChange}
            className={`form-select form-select-sm${errors.gender ? " is-invalid" : ""}`}
          >
            <option value="">اختر</option>
            <option value="Male">ذكر</option>
            <option value="Female">أنثى</option>
          </select>
          {errors.gender && <div className="invalid-feedback">{errors.gender}</div>}
        </div>

        <div className="col-6">
          <label className="form-label small fw-semibold">
            <i className="fas fa-phone me-1 text-muted" />
            رقم الهاتف
          </label>
          <input
            name="phoneNumber"
            value={form.phoneNumber}
            onChange={handleChange}
            className="form-control form-control-sm"
            placeholder="01xxxxxxxxx"
            dir="ltr"
          />
        </div>

        {isAdmin && branches.length > 0 && (
          <div className="col-6">
            <label className="form-label small fw-semibold">
              <i className="fas fa-code-branch me-1 text-muted" />
              الفرع
            </label>
            <select
              name="branchID"
              value={form.branchID ?? ""}
              onChange={handleChange}
              className="form-select form-select-sm"
            >
              <option value="">بدون فرع</option>
              {branches.map(b => (
                <option key={b.branchID} value={b.branchID}>{b.branchName}</option>
              ))}
            </select>
          </div>
        )}

        <div className="col-12">
          <label className="form-label small fw-semibold">
            <i className="fas fa-map-marker-alt me-1 text-muted" />
            العنوان
          </label>
          <input
            name="address"
            value={form.address}
            onChange={handleChange}
            className="form-control form-control-sm"
          />
        </div>

        <div className="col-12">
          <label className="form-label small fw-semibold">
            <i className="fas fa-pills me-1 text-warning" />
            الحساسية من الأدوية
          </label>
          <textarea
            name="medicationAllergies"
            value={form.medicationAllergies}
            onChange={handleChange}
            rows={2}
            className="form-control form-control-sm"
            placeholder="اكتب الأدوية التي يعاني منها المريض حساسية..."
          />
        </div>

        <div className="col-12">
          <label className="form-label small fw-semibold">
            <i className="fas fa-notes-medical me-1 text-info" />
            الملاحظات والتاريخ المرضي
          </label>
          <textarea
            name="history"
            value={form.history}
            onChange={handleChange}
            rows={3}
            className="form-control form-control-sm"
            placeholder="مثال: يعاني من ضغط دم أو سكر، عمليات سابقة، أو ملاحظات مهمة..."
          />
        </div>

        <div className="col-12 d-flex gap-2 pt-1 border-top">
          <button type="submit" disabled={loading} className="btn btn-primary flex-fill">
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <i className={`fas fa-${isEdit ? "save" : "user-plus"} me-2`} />
                {isEdit ? "حفظ التعديلات" : "إضافة المريض"}
              </>
            )}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel} className="btn btn-outline-secondary px-4">
              إلغاء
            </button>
          )}
        </div>
      </div>
    </form>
  );
};
