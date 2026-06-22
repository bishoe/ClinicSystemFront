import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { Attendance, AttendanceFilterInput, CreateAttendanceInput, UpdateAttendanceInput, ClockOutInput } from "./attendance.types";
import {
  GET_ATTENDANCES,
  CREATE_ATTENDANCE,
  UPDATE_ATTENDANCE,
  CLOCK_OUT,
  DELETE_ATTENDANCE,
  GET_EMPLOYEES_DROPDOWN,
} from "./ATTENDANCE_FIELDS";
import PermissionGuard from "../Login/auth/PermissionGuard";
import { Permissions } from "../Login/auth/permissions";

// ─── Utility helpers ──────────────────────────────────────────
const fmt = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("ar-EG", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

const calcDuration = (inn: string, out?: string | null): string => {
  if (!out) return "جارٍ العمل";
  const ms = new Date(out).getTime() - new Date(inn).getTime();
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}س ${m}د`;
};

// converts local datetime-local input value to proper ISO string
const toISO = (localStr: string): string => new Date(localStr).toISOString();

// returns current local time formatted for datetime-local input
const nowLocal = (): string => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

const statusBadge = (rec: Attendance) => {
  if (!rec.clockOut)
    return <span className="badge badge-present"><i className="fas fa-circle fa-xs me-1" />حاضر</span>;
  const hrs = (new Date(rec.clockOut).getTime() - new Date(rec.clockIn).getTime()) / 3_600_000;
  if (hrs < 4)
    return <span className="badge badge-half"><i className="fas fa-adjust fa-xs me-1" />نصف يوم</span>;
  return <span className="badge badge-done"><i className="fas fa-check-circle fa-xs me-1" />انتهى</span>;
};

// ─── Types ────────────────────────────────────────────────────
interface EmployeeItem {
  employeeID: number;
  fullName: string;
  jobTitle: string;
}

// ─── Modal Component ──────────────────────────────────────────
interface ModalProps {
  show: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ show, title, onClose, children }) => {
  if (!show) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-custom">
          <h5 className="modal-title-custom">{title}</h5>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times" />
          </button>
        </div>
        <div className="modal-body-custom">{children}</div>
      </div>
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────
interface StatCardProps {
  icon: string;
  color: string;
  value: string | number;
  label: string;
}
const StatCard: React.FC<StatCardProps> = ({ icon, color, value, label }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-icon">
      <i className={`fas ${icon}`} />
    </div>
    <div className="stat-info">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);

// ─── Employee Searchable Dropdown ─────────────────────────────
interface EmpDropdownProps {
  employees: EmployeeItem[];
  value: number;
  onChange: (id: number) => void;
}

const EmpDropdown: React.FC<EmpDropdownProps> = ({ employees, value, onChange }) => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = employees.find((e) => e.employeeID === value);

  const filtered = useMemo(() => {
    if (!search.trim()) return employees;
    const t = search.toLowerCase();
    return employees.filter(
      (e) => e.fullName.toLowerCase().includes(t) || e.employeeID.toString().includes(t)
    );
  }, [employees, search]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <input
        type="text"
        className="form-control-custom"
        autoComplete="off"
        placeholder="ابحث باسم الموظف أو المعرف..."
        value={open ? search : selected ? `${selected.fullName} (#${selected.employeeID})` : search}
        onFocus={() => {
          setOpen(true);
          setSearch("");
        }}
        onChange={(e) => {
          setSearch(e.target.value);
          setOpen(true);
        }}
      />
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", right: 0, left: 0,
          zIndex: 1100, background: "#fff",
          border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)",
          boxShadow: "var(--shadow-md)", maxHeight: 220, overflowY: "auto",
        }}>
          {filtered.length === 0 ? (
            <div style={{ padding: ".8rem 1rem", color: "var(--text-muted)", fontSize: ".85rem" }}>
              لا توجد نتائج
            </div>
          ) : (
            filtered.map((e) => (
              <div
                key={e.employeeID}
                onMouseDown={() => {
                  onChange(e.employeeID);
                  setSearch("");
                  setOpen(false);
                }}
                style={{
                  padding: ".6rem 1rem", cursor: "pointer",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  borderBottom: "1px solid var(--border)", fontSize: ".88rem",
                  background: value === e.employeeID ? "var(--primary-pale)" : "",
                }}
                onMouseEnter={(ev) => { ev.currentTarget.style.background = "var(--primary-pale)"; }}
                onMouseLeave={(ev) => { ev.currentTarget.style.background = value === e.employeeID ? "var(--primary-pale)" : ""; }}
              >
                <span style={{ fontWeight: 600 }}>{e.fullName}</span>
                <span style={{ fontSize: ".78rem", color: "var(--text-muted)" }}>
                  {e.jobTitle} · #{e.employeeID}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────
const AttendancePage: React.FC = () => {
  const [filter, setFilter] = useState<AttendanceFilterInput>({ isActive: true });
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showClockOutModal, setShowClockOutModal] = useState(false);
  const [editRecord, setEditRecord] = useState<Attendance | null>(null);
  const [clockOutId, setClockOutId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "danger" } | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const [form, setForm] = useState<Partial<CreateAttendanceInput>>({
    employeeID: 0,
    clockIn: nowLocal(),
    notes: "",
  });
  const [clockOutForm, setClockOutForm] = useState({
    clockOut: nowLocal(),
    notes: "",
  });

  // ── Apollo hooks ─────────────────────────────────────────────
  const { data, loading, error, refetch } = useQuery<{ attendances: Attendance[] }>(
    GET_ATTENDANCES,
    { variables: { filter }, fetchPolicy: "cache-and-network" }
  );

  const { data: empData } = useQuery<{ employees: { items: EmployeeItem[] } }>(
    GET_EMPLOYEES_DROPDOWN
  );

  const employees = empData?.employees?.items ?? [];

  const [createAttendance, { loading: creating }] = useMutation(CREATE_ATTENDANCE, {
    onCompleted: (d) => {
      if (d.createAttendance.success) {
        showToast("تم تسجيل الحضور بنجاح ✓", "success");
        closeModal();
        refetch();
      } else showToast(d.createAttendance.error || "خطأ", "danger");
    },
  });

  const [updateAttendance, { loading: updating }] = useMutation(UPDATE_ATTENDANCE, {
    onCompleted: (d) => {
      if (d.updateAttendance.success) {
        showToast("تم التحديث بنجاح ✓", "success");
        closeModal();
        refetch();
      } else showToast(d.updateAttendance.error || "خطأ", "danger");
    },
  });

  const [clockOut, { loading: clockingOut }] = useMutation(CLOCK_OUT, {
    onCompleted: (d) => {
      if (d.clockOut.success) {
        showToast("تم تسجيل الانصراف بنجاح ✓", "success");
        setShowClockOutModal(false);
        refetch();
      } else showToast(d.clockOut.error || "خطأ", "danger");
    },
  });

  const [deleteAttendance, { loading: deleting }] = useMutation(DELETE_ATTENDANCE, {
    onCompleted: (d) => {
      if (d.deleteAttendance.success) {
        showToast("تم الحذف بنجاح", "success");
        setDeleteConfirmId(null);
        refetch();
      } else showToast("فشل الحذف", "danger");
    },
  });

  // ── Filtered records ──────────────────────────────────────
  const records = useMemo(() => {
    const list = data?.attendances ?? [];
    if (!searchTerm.trim()) return list;
    const t = searchTerm.toLowerCase();
    return list.filter((r) => {
      const emp = employees.find((e) => e.employeeID === r.employeeID);
      return (
        r.employeeID.toString().includes(t) ||
        emp?.fullName.toLowerCase().includes(t) ||
        r.notes?.toLowerCase().includes(t) ||
        fmt(r.clockIn).includes(t)
      );
    });
  }, [data, searchTerm, employees]);

  // ── Stats ─────────────────────────────────────────────────
  const stats = useMemo(() => {
    const list = data?.attendances ?? [];
    const present = list.filter((r) => !r.clockOut).length;
    const done = list.filter((r) => !!r.clockOut).length;
    const totalHrs = list
      .filter((r) => r.clockOut)
      .reduce(
        (acc, r) =>
          acc + (new Date(r.clockOut!).getTime() - new Date(r.clockIn).getTime()) / 3_600_000,
        0
      );
    return { total: list.length, present, done, totalHrs: totalHrs.toFixed(1) };
  }, [data]);

  // ── Handlers ──────────────────────────────────────────────
  const showToast = (msg: string, type: "success" | "danger") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const openCreate = () => {
    setEditRecord(null);
    setForm({ employeeID: 0, clockIn: nowLocal(), notes: "" });
    setShowModal(true);
  };

  const openEdit = (rec: Attendance) => {
    setEditRecord(rec);
    setForm({
      employeeID: rec.employeeID,
      clockIn: rec.clockIn.slice(0, 16),
      notes: rec.notes ?? "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditRecord(null);
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (editRecord) {
        const input: UpdateAttendanceInput = {
          attendanceID: editRecord.attendanceID,
          clockIn: toISO(form.clockIn!),
          notes: form.notes,
        };
        await updateAttendance({ variables: { input } });
      } else {
        if (!form.employeeID) return showToast("يرجى اختيار موظف", "danger");
        const input: CreateAttendanceInput = {
          employeeID: Number(form.employeeID),
          clockIn: toISO(form.clockIn!),
          notes: form.notes,
        };
        await createAttendance({ variables: { input } });
      }
    },
    [editRecord, form, createAttendance, updateAttendance]
  );

  const handleClockOut = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!clockOutId) return;
      const input: ClockOutInput = {
        attendanceID: clockOutId,
        clockOut: toISO(clockOutForm.clockOut),
        notes: clockOutForm.notes,
      };
      await clockOut({ variables: { input } });
    },
    [clockOutId, clockOutForm, clockOut]
  );

  const openClockOut = (rec: Attendance) => {
    setClockOutId(rec.attendanceID);
    setClockOutForm({ clockOut: nowLocal(), notes: "" });
    setShowClockOutModal(true);
  };

  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;800&display=swap');

        :root {
          --primary: #1a6b5a;
          --primary-light: #22896e;
          --primary-pale: #e8f5f1;
          --accent: #f0a500;
          --accent-pale: #fff8e6;
          --danger: #d63031;
          --danger-pale: #ffeaea;
          --info: #0984e3;
          --info-pale: #e8f4ff;
          --text-main: #1e2329;
          --text-muted: #636e72;
          --border: #e2e8f0;
          --bg-page: #f4f7f6;
          --card-bg: #ffffff;
          --shadow-sm: 0 1px 4px rgba(0,0,0,.07);
          --shadow-md: 0 4px 20px rgba(0,0,0,.10);
          --radius: 14px;
          --radius-sm: 8px;
        }

        * { box-sizing: border-box; }

        body {
          font-family: 'Cairo', sans-serif;
          direction: rtl;
          background: var(--bg-page);
          color: var(--text-main);
          margin: 0;
        }

        .page-header {
          background: linear-gradient(135deg, var(--primary) 0%, #0f4a3c 100%);
          color: #fff;
          padding: 2rem 2.5rem 1.5rem;
          border-radius: 0 0 var(--radius) var(--radius);
          margin-bottom: 2rem;
          box-shadow: var(--shadow-md);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }
        .page-header h1 { font-size: 1.6rem; font-weight: 800; margin: 0; letter-spacing: -.3px; }
        .page-header p  { margin: .2rem 0 0; font-size: .85rem; opacity: .8; }

        .stats-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .stat-card {
          background: var(--card-bg); border-radius: var(--radius);
          padding: 1.1rem 1.3rem; display: flex; align-items: center; gap: 1rem;
          box-shadow: var(--shadow-sm); border: 1px solid var(--border);
          transition: transform .2s, box-shadow .2s;
        }
        .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .stat-icon {
          width: 46px; height: 46px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem; flex-shrink: 0;
        }
        .stat-green .stat-icon { background: var(--primary-pale); color: var(--primary); }
        .stat-amber .stat-icon { background: var(--accent-pale);  color: var(--accent);  }
        .stat-blue  .stat-icon { background: var(--info-pale);    color: var(--info);    }
        .stat-red   .stat-icon { background: var(--danger-pale);  color: var(--danger);  }
        .stat-value { font-size: 1.6rem; font-weight: 800; line-height: 1; }
        .stat-label { font-size: .78rem; color: var(--text-muted); margin-top: 2px; }

        .toolbar {
          background: var(--card-bg); border-radius: var(--radius);
          padding: 1rem 1.3rem; margin-bottom: 1.2rem;
          box-shadow: var(--shadow-sm); border: 1px solid var(--border);
          display: flex; flex-wrap: wrap; gap: .75rem; align-items: center;
        }
        .search-wrap { position: relative; flex: 1; min-width: 200px; }
        .search-wrap i { position: absolute; top: 50%; right: 12px; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
        .search-wrap input {
          width: 100%; padding: .55rem 2.3rem .55rem .9rem;
          border: 1.5px solid var(--border); border-radius: var(--radius-sm);
          font-family: inherit; font-size: .9rem; outline: none;
          transition: border-color .2s; background: #fafdfc;
        }
        .search-wrap input:focus { border-color: var(--primary); }

        .btn-primary-custom {
          background: var(--primary); color: #fff;
          border: none; border-radius: var(--radius-sm);
          padding: .55rem 1.2rem; font-family: inherit; font-size: .88rem; font-weight: 600;
          cursor: pointer; display: flex; align-items: center; gap: .45rem;
          transition: background .2s, transform .15s; white-space: nowrap;
        }
        .btn-primary-custom:hover { background: var(--primary-light); transform: translateY(-1px); }

        .btn-ghost {
          background: none; border: 1.5px solid var(--border);
          border-radius: var(--radius-sm); padding: .45rem .9rem;
          font-family: inherit; font-size: .83rem; color: var(--text-muted);
          cursor: pointer; transition: border-color .2s, color .2s;
          display: flex; align-items: center; gap: .35rem;
        }
        .btn-ghost:hover { border-color: var(--primary); color: var(--primary); }

        .btn-icon {
          background: none; border: none; cursor: pointer;
          width: 32px; height: 32px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-size: .85rem; transition: background .15s, color .15s;
          color: var(--text-muted);
        }
        .btn-icon.edit:hover   { background: var(--info-pale);   color: var(--info);   }
        .btn-icon.clock:hover  { background: var(--accent-pale); color: var(--accent); }
        .btn-icon.delete:hover { background: var(--danger-pale); color: var(--danger); }

        .table-wrapper {
          background: var(--card-bg); border-radius: var(--radius);
          box-shadow: var(--shadow-sm); border: 1px solid var(--border);
          overflow-x: auto;
        }
        table.att-table { width: 100%; border-collapse: collapse; font-size: .88rem; }
        .att-table thead th {
          padding: .85rem 1rem; text-align: right; font-weight: 700;
          color: var(--text-muted); font-size: .78rem; text-transform: uppercase;
          letter-spacing: .04em; border-bottom: 2px solid var(--border);
          white-space: nowrap; background: #f9fafb;
        }
        .att-table thead th:first-child { border-radius: var(--radius) 0 0 0; }
        .att-table thead th:last-child  { border-radius: 0 var(--radius) 0 0; }
        .att-table tbody tr { border-bottom: 1px solid var(--border); transition: background .15s; }
        .att-table tbody tr:last-child { border-bottom: none; }
        .att-table tbody tr:hover { background: #f8fffe; }
        .att-table td { padding: .85rem 1rem; vertical-align: middle; }

        .emp-avatar {
          width: 36px; height: 36px;
          background: var(--primary-pale); color: var(--primary);
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: .85rem; flex-shrink: 0;
        }

        .badge { display: inline-flex; align-items: center; gap: 4px; padding: .28rem .7rem; border-radius: 20px; font-size: .76rem; font-weight: 700; }
        .badge-present { background: var(--primary-pale); color: var(--primary); }
        .badge-done    { background: var(--info-pale);    color: var(--info);    }
        .badge-half    { background: var(--accent-pale);  color: #8a6000;        }

        .modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,.45);
          display: flex; align-items: center; justify-content: center;
          z-index: 1000; padding: 1rem;
        }
        .modal-box {
          background: var(--card-bg); border-radius: var(--radius);
          width: 100%; max-width: 500px;
          box-shadow: 0 20px 60px rgba(0,0,0,.2);
          animation: modalIn .25s ease;
        }
        @keyframes modalIn {
          from { transform: scale(.96) translateY(8px); opacity: 0; }
          to   { transform: scale(1)   translateY(0);   opacity: 1; }
        }
        .modal-header-custom {
          padding: 1.2rem 1.5rem; border-bottom: 1px solid var(--border);
          display: flex; align-items: center; justify-content: space-between;
        }
        .modal-title-custom { font-size: 1.05rem; font-weight: 700; margin: 0; }
        .modal-close {
          background: none; border: none; cursor: pointer;
          color: var(--text-muted); font-size: 1rem; padding: .3rem; border-radius: 6px;
          transition: background .15s, color .15s;
        }
        .modal-close:hover { background: var(--danger-pale); color: var(--danger); }
        .modal-body-custom { padding: 1.5rem; }

        .form-group { margin-bottom: 1rem; }
        .form-label { display: block; font-size: .83rem; font-weight: 600; margin-bottom: .4rem; color: var(--text-main); }
        .form-control-custom {
          width: 100%; padding: .6rem .9rem;
          border: 1.5px solid var(--border); border-radius: var(--radius-sm);
          font-family: inherit; font-size: .9rem; outline: none;
          transition: border-color .2s, box-shadow .2s;
          background: #fafdfc; color: var(--text-main);
        }
        .form-control-custom:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(26,107,90,.12); }

        .form-actions { display: flex; gap: .75rem; justify-content: flex-end; margin-top: 1.5rem; }

        .btn-submit {
          background: var(--primary); color: #fff;
          border: none; border-radius: var(--radius-sm);
          padding: .6rem 1.4rem; font-family: inherit; font-size: .9rem; font-weight: 700;
          cursor: pointer; transition: background .2s; display: flex; align-items: center; gap: .4rem;
        }
        .btn-submit:hover { background: var(--primary-light); }
        .btn-submit:disabled { opacity: .6; cursor: not-allowed; }

        .btn-cancel {
          background: #f1f5f4; color: var(--text-muted);
          border: none; border-radius: var(--radius-sm);
          padding: .6rem 1.1rem; font-family: inherit; font-size: .9rem;
          cursor: pointer; transition: background .2s;
        }
        .btn-cancel:hover { background: #e2e8e6; }

        .toast-wrap {
          position: fixed; bottom: 1.5rem; left: 50%; transform: translateX(-50%);
          z-index: 2000; min-width: 280px; text-align: center;
        }
        .toast-msg {
          display: inline-flex; align-items: center; gap: .5rem;
          padding: .7rem 1.4rem; border-radius: 30px;
          font-size: .88rem; font-weight: 600;
          box-shadow: 0 6px 24px rgba(0,0,0,.18);
          animation: toastIn .3s ease, toastOut .3s ease 3.2s forwards;
        }
        .toast-msg.success { background: var(--primary); color: #fff; }
        .toast-msg.danger  { background: var(--danger);  color: #fff; }
        @keyframes toastIn  { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes toastOut { from { opacity: 1; } to { opacity: 0; } }

        .filter-bar { display: flex; flex-wrap: wrap; gap: .75rem; align-items: flex-end; }
        .filter-group { display: flex; flex-direction: column; gap: .3rem; }
        .filter-label { font-size: .76rem; font-weight: 600; color: var(--text-muted); }
        .filter-select, .filter-date {
          padding: .45rem .75rem; border: 1.5px solid var(--border);
          border-radius: var(--radius-sm); font-family: inherit; font-size: .85rem; outline: none;
          background: #fafdfc; color: var(--text-main); transition: border-color .2s;
        }
        .filter-select:focus, .filter-date:focus { border-color: var(--primary); }

        .empty-state { text-align: center; padding: 4rem 2rem; color: var(--text-muted); }
        .empty-state i { font-size: 3rem; margin-bottom: 1rem; opacity: .4; }
        .empty-state p { font-size: .95rem; }

        .delete-confirm {
          background: var(--danger-pale); border: 1px solid #ffc2c2;
          border-radius: var(--radius-sm); padding: 1rem; text-align: center;
        }
        .delete-confirm p { font-size: .9rem; margin: 0 0 .75rem; color: var(--danger); font-weight: 600; }
        .btn-danger-sm {
          background: var(--danger); color: #fff; border: none;
          border-radius: 6px; padding: .45rem 1rem;
          font-family: inherit; font-size: .85rem; font-weight: 700;
          cursor: pointer; margin-left: .5rem;
        }
        .btn-danger-sm:hover { background: #b52323; }

        .duration-chip {
          display: inline-block; background: #f1f5f4;
          padding: .2rem .65rem; border-radius: 20px;
          font-size: .78rem; color: var(--text-muted); font-weight: 600;
        }

        @media (max-width: 600px) {
          .page-header { padding: 1.3rem 1.2rem 1rem; }
          .page-header h1 { font-size: 1.25rem; }
          .att-table thead { display: none; }
          .att-table tbody tr { display: block; padding: .75rem 1rem; }
          .att-table td { display: flex; justify-content: space-between; padding: .3rem 0; font-size: .82rem; }
          .att-table td::before { content: attr(data-label); font-weight: 700; color: var(--text-muted); }
        }
      `}</style>

      {/* ── Page header ─────────────────────────────────── */}
      <div className="page-header">
        <div>
          <h1><i className="fas fa-user-clock me-2" />إدارة الحضور والانصراف</h1>
          <p>تتبع دوامات الموظفين في الوقت الفعلي</p>
        </div>
        {/* <button className="btn-primary-custom" onClick={openCreate}>
          <i className="fas fa-plus" />
          تسجيل حضور جديد
        </button> */}
        <PermissionGuard permission={Permissions.Attendance.Create}>
  <button className="btn-primary-custom" onClick={openCreate}>
    <i className="fas fa-plus" />
    تسجيل حضور جديد
  </button>
</PermissionGuard>

      </div>

      <div style={{ padding: "0 1.5rem 2rem" }}>

        {/* ── Stats ──────────────────────────────────────── */}
        <div className="stats-row">
          <StatCard icon="fa-users"        color="green" value={stats.total}              label="إجمالي السجلات" />
          <StatCard icon="fa-circle"       color="amber" value={stats.present}            label="حاضر الآن" />
          <StatCard icon="fa-check-circle" color="blue"  value={stats.done}               label="أنهوا الدوام" />
          <StatCard icon="fa-clock"        color="red"   value={`${stats.totalHrs}س`}     label="إجمالي ساعات اليوم" />
        </div>

        {/* ── Toolbar ────────────────────────────────────── */}
        <div className="toolbar">
          <div className="search-wrap">
            <i className="fas fa-search" />
            <input
              type="text"
              placeholder="بحث باسم الموظف أو الملاحظات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-bar">
            <div className="filter-group">
              <span className="filter-label">من تاريخ</span>
              <input
                type="date"
                className="filter-date"
                onChange={(e) => setFilter((f) => ({ ...f, fromDate: e.target.value || undefined }))}
              />
            </div>
            <div className="filter-group">
              <span className="filter-label">إلى تاريخ</span>
              <input
                type="date"
                className="filter-date"
                onChange={(e) => setFilter((f) => ({ ...f, toDate: e.target.value || undefined }))}
              />
            </div>
            <div className="filter-group">
              <span className="filter-label">الحالة</span>
              <select
                className="filter-select"
                onChange={(e) =>
                  setFilter((f) => ({
                    ...f,
                    isActive: e.target.value === "" ? undefined : e.target.value === "1",
                  }))
                }
              >
                <option value="1">نشط</option>
                <option value="0">محذوف</option>
                <option value="">الكل</option>
              </select>
            </div>
            <button className="btn-ghost" onClick={() => { setFilter({ isActive: true }); setSearchTerm(""); }}>
              <i className="fas fa-redo-alt" />
              إعادة تعيين
            </button>
          </div>
        </div>

        {/* ── Table ──────────────────────────────────────── */}
        <div className="table-wrapper">
          {loading && (
            <div className="empty-state">
              <i className="fas fa-spinner fa-spin" style={{ fontSize: "2rem", opacity: .5 }} />
              <p>جار التحميل...</p>
            </div>
          )}
          {error && (
            <div className="empty-state">
              <i className="fas fa-exclamation-circle" style={{ color: "var(--danger)" }} />
              <p>حدث خطأ في تحميل البيانات</p>
            </div>
          )}
          {!loading && !error && records.length === 0 && (
            <div className="empty-state">
              <i className="fas fa-calendar-times" />
              <p>لا توجد سجلات حضور</p>
            </div>
          )}
          {!loading && records.length > 0 && (
            <table className="att-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>الموظف</th>
                  <th>وقت الحضور</th>
                  <th>وقت الانصراف</th>
                  <th>المدة</th>
                  <th>الحالة</th>
                  <th>ملاحظات</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => {
                  const emp = employees.find((e) => e.employeeID === rec.employeeID);
                  const initials = emp?.fullName?.slice(0, 2) ?? rec.employeeID.toString();
                  return (
                    <tr key={rec.attendanceID}>
                      <td data-label="#">
                        <span style={{ color: "var(--text-muted)", fontSize: ".78rem" }}>
                          {rec.attendanceID}
                        </span>
                      </td>
                      <td data-label="الموظف">
                        <div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}>
                          <div className="emp-avatar">{initials}</div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: ".85rem" }}>
                              {emp?.fullName ?? `موظف #${rec.employeeID}`}
                            </div>
                            {emp?.jobTitle && (
                              <div style={{ fontSize: ".75rem", color: "var(--text-muted)" }}>
                                {emp.jobTitle}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td data-label="الحضور">
                        <span style={{ fontWeight: 600 }}>{fmt(rec.clockIn)}</span>
                      </td>
                      <td data-label="الانصراف">{fmt(rec.clockOut)}</td>
                      <td data-label="المدة">
                        <span className="duration-chip">
                          {calcDuration(rec.clockIn, rec.clockOut)}
                        </span>
                      </td>
                      <td data-label="الحالة">{statusBadge(rec)}</td>
                      <td data-label="ملاحظات" style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {rec.notes || <span style={{ color: "var(--border)" }}>—</span>}
                      </td>
                      <td data-label="إجراءات">
                        {deleteConfirmId === rec.attendanceID ? (
                          <div className="delete-confirm">
                            <p>هل أنت متأكد من الحذف؟</p>
                            {/* <button
                              className="btn-danger-sm"
                              disabled={deleting}
                              onClick={() => deleteAttendance({ variables: { id: rec.attendanceID } })}
                            >
                              {deleting ? <i className="fas fa-spinner fa-spin" /> : "نعم، احذف"}
                            </button> */}
                            <PermissionGuard permission={Permissions.Attendance.Delete}>
  <button
    className="btn-danger-sm"
    disabled={deleting}
    onClick={() => deleteAttendance({ variables: { id: rec.attendanceID } })}
  >
    {deleting ? <i className="fas fa-spinner fa-spin" /> : "نعم، احذف"}
  </button>
</PermissionGuard>

                            <button className="btn-cancel" onClick={() => setDeleteConfirmId(null)}>
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          // <div style={{ display: "flex", gap: ".25rem" }}>
                          //   <button className="btn-icon edit" title="تعديل" onClick={() => openEdit(rec)}>
                          //     <i className="fas fa-pen" />
                          //   </button>
                          //   {!rec.clockOut && (
                          //     <button className="btn-icon clock" title="تسجيل انصراف" onClick={() => openClockOut(rec)}>
                          //       <i className="fas fa-sign-out-alt" />
                          //     </button>
                          //   )}
                          //   <button className="btn-icon delete" title="حذف" onClick={() => setDeleteConfirmId(rec.attendanceID)}>
                          //     <i className="fas fa-trash-alt" />
                          //   </button>
                          // </div>
                          <div style={{ display: "flex", gap: ".25rem" }}>
  <PermissionGuard permission={Permissions.Attendance.Update}>
    <button className="btn-icon edit" title="تعديل" onClick={() => openEdit(rec)}>
      <i className="fas fa-pen" />
    </button>
  </PermissionGuard>
  {!rec.clockOut && (
    <PermissionGuard permission={Permissions.Attendance.Update}>
      <button className="btn-icon clock" title="تسجيل انصراف" onClick={() => openClockOut(rec)}>
        <i className="fas fa-sign-out-alt" />
      </button>
    </PermissionGuard>
  )}
  <PermissionGuard permission={Permissions.Attendance.Delete}>
    <button className="btn-icon delete" title="حذف" onClick={() => setDeleteConfirmId(rec.attendanceID)}>
      <i className="fas fa-trash-alt" />
    </button>
  </PermissionGuard>
</div>

                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {records.length > 0 && (
          <p style={{ textAlign: "left", fontSize: ".78rem", color: "var(--text-muted)", marginTop: ".5rem" }}>
            {records.length} سجل
          </p>
        )}
      </div>

      {/* ── Create / Edit Modal ───────────────────────────── */}
      <Modal
        show={showModal}
        title={editRecord ? "تعديل سجل الحضور" : "تسجيل حضور جديد"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit}>
          {!editRecord && (
            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-id-badge me-1" />الموظف
              </label>
              <EmpDropdown
                employees={employees}
                value={form.employeeID ?? 0}
                onChange={(id) => setForm((f) => ({ ...f, employeeID: id }))}
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-sign-in-alt me-1" />وقت الحضور
            </label>
            <input
              type="datetime-local"
              className="form-control-custom"
              required
              value={form.clockIn || ""}
              onChange={(e) => setForm((f) => ({ ...f, clockIn: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-sticky-note me-1" />ملاحظات
            </label>
            <textarea
              className="form-control-custom"
              rows={3}
              value={form.notes || ""}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="ملاحظات اختيارية..."
              style={{ resize: "vertical" }}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={closeModal}>إلغاء</button>
            <button type="submit" className="btn-submit" disabled={creating || updating}>
              {(creating || updating) ? <i className="fas fa-spinner fa-spin" /> : <i className="fas fa-save" />}
              {editRecord ? "حفظ التعديلات" : "تسجيل الحضور"}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Clock Out Modal ───────────────────────────────── */}
      <Modal
        show={showClockOutModal}
        title="تسجيل انصراف"
        onClose={() => setShowClockOutModal(false)}
      >
        <form onSubmit={handleClockOut}>
          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-sign-out-alt me-1" />وقت الانصراف
            </label>
            <input
              type="datetime-local"
              className="form-control-custom"
              required
              value={clockOutForm.clockOut}
              onChange={(e) => setClockOutForm((f) => ({ ...f, clockOut: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              <i className="fas fa-sticky-note me-1" />ملاحظات
            </label>
            <textarea
              className="form-control-custom"
              rows={2}
              value={clockOutForm.notes}
              onChange={(e) => setClockOutForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="ملاحظات اختيارية..."
              style={{ resize: "vertical" }}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={() => setShowClockOutModal(false)}>إلغاء</button>
            <button type="submit" className="btn-submit" disabled={clockingOut} style={{ background: "var(--accent)", color: "#1a1a00" }}>
              {clockingOut ? <i className="fas fa-spinner fa-spin" /> : <i className="fas fa-sign-out-alt" />}
              تسجيل الانصراف
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Toast ────────────────────────────────────────── */}
      {toast && (
        <div className="toast-wrap">
          <div className={`toast-msg ${toast.type}`}>
            <i className={`fas ${toast.type === "success" ? "fa-check-circle" : "fa-exclamation-circle"}`} />
            {toast.msg}
          </div>
        </div>
      )}
    </>
  );
};

export default AttendancePage;