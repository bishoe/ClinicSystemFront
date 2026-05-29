import React, { useState, useEffect, useCallback } from "react";
import { useQuery } from "@apollo/client";
import { ShiftProvider, useShift } from "./ShiftContext";
import { GET_SHIFTS } from "./shiftQueries";
import { useAuth } from "../Login/auth/AuthContext";
 

// ─── Types ────────────────────────────────────────────────────────────────────
interface ShiftDto {
  shiftID: number;
  employeeName: string;
  clinicName: string;
  startTime: string;
  endTime: string | null;
  isActive: boolean;
  durationHours: number;
  status: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `${h}س ${m}د`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ar-EG", {
    weekday: "short", day: "numeric", month: "short"
  });
}

// ─── Shift Timer (live for active shifts) ─────────────────────────────────────
function LiveTimer({ startTime }: { startTime: string }) {
  const [elapsed, setElapsed] = useState("");
  useEffect(() => {
    const update = () => {
      const diff = Date.now() - new Date(startTime).getTime();
      const h = Math.floor(diff / 3_600_000);
      const m = Math.floor((diff % 3_600_000) / 60_000);
      const s = Math.floor((diff % 60_000) / 1_000);
      setElapsed(`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [startTime]);
  return <span className="shift-live-timer">{elapsed}</span>;
}

// ─── Warning Toast ────────────────────────────────────────────────────────────
function ShiftWarningToast({ minutesRemaining, onEnd, onDismiss }: {
  minutesRemaining: number;
  onEnd: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="shift-warning-toast">
      <div className="shift-warning-toast__icon">
        <i className="fas fa-exclamation-triangle"></i>
      </div>
      <div className="shift-warning-toast__body">
        <div className="shift-warning-toast__title">سينتهي الشيفت قريباً</div>
        <div className="shift-warning-toast__sub">باقي {minutesRemaining} دقيقة على نهاية الشيفت</div>
      </div>
      <div className="shift-warning-toast__actions">
        <button className="btn btn-sm btn-danger" onClick={onEnd}>
          <i className="fas fa-stop me-1"></i>إنهاء الآن
        </button>
        <button className="btn btn-sm btn-outline-light" onClick={onDismiss}>تجاهل</button>
      </div>
    </div>
  );
}

// ─── End Shift Confirm Modal ──────────────────────────────────────────────────
function EndShiftModal({ shift, onConfirm, onCancel, loading }: {
  shift: ShiftDto;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shift-end-modal">
          <div className="modal-body text-center p-5">
            <div className="shift-end-modal__icon mb-3">
              <i className="fas fa-stop-circle"></i>
            </div>
            <h5 className="fw-bold mb-1">إنهاء الشيفت؟</h5>
            <p className="text-muted mb-3">
              مدة الشيفت حتى الآن: <strong>{formatDuration(shift.durationHours)}</strong>
            </p>
            <p className="text-muted small">سيتم تسجيل الخروج تلقائياً بعد إنهاء الشيفت</p>
          </div>
          <div className="modal-footer border-0 justify-content-center gap-2 pb-4">
            <button className="btn btn-outline-secondary px-4" onClick={onCancel} disabled={loading}>
              تراجع
            </button>
            <button className="btn btn-danger px-4" onClick={onConfirm} disabled={loading}>
              {loading
                ? <><span className="spinner-border spinner-border-sm me-1"></span>جارٍ الإنهاء...</>
                : <><i className="fas fa-stop-circle me-1"></i>تأكيد الإنهاء</>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
  function ShiftsPageInner()  {
  const { activeShift, minutesRemaining, isWarning, endShift, loading: shiftLoading } = useShift();
  const [filter, setFilter] = useState({ page: 1, pageSize: 10, isActive: undefined as boolean | undefined });
  const [showEndModal, setShowEndModal] = useState(false);
  const [showWarning, setShowWarning] = useState(true);
  const [endLoading, setEndLoading] = useState(false);

  const { data, loading } = useQuery(GET_SHIFTS, {
    variables: { filter },
    fetchPolicy: "cache-and-network",
  });

  const shifts: ShiftDto[] = data?.shifts?.items ?? [];
  const total = data?.shifts?.totalCount ?? 0;
  const totalPages = data?.shifts?.totalPages ?? 1;

  const handleEndShift = useCallback(async () => {
    setEndLoading(true);
    await endShift();
    setEndLoading(false);
    setShowEndModal(false);
    window.dispatchEvent(new CustomEvent("shift:ended", { detail: { auto: false } }));
  }, [endShift]);

  // ─── Status Badge ──────────────────────────────────────────────────────────
  const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, { cls: string; icon: string; label: string }> = {
      Active:    { cls: "badge-active",    icon: "fa-circle",      label: "نشط" },
      Completed: { cls: "badge-completed", icon: "fa-check-circle", label: "مكتمل" },
      Upcoming:  { cls: "badge-upcoming",  icon: "fa-clock",        label: "قادم" },
    };
    const s = map[status] ?? { cls: "badge-secondary", icon: "fa-question", label: status };
    return (
      <span className={`shift-badge ${s.cls}`}>
        <i className={`fas ${s.icon} me-1`}></i>{s.label}
      </span>
    );
  };

  return (
    <>
      {/* ─── Styles ─────────────────────────────────────────────────────────── */}
      <style>{`
        :root {
          --shift-active: #51cf66;
          --shift-warn: #ffa94d;
          --shift-danger: #ff6b6b;
          --shift-completed: #74c0fc;
          --card-bg: #ffffff;
          --border-radius: 16px;
        }

        .shifts-page { padding: 24px; font-family: 'Cairo', sans-serif; direction: rtl; }

        /* ── Hero Active Shift Card ─────────────────────────────── */
        .active-shift-card {
          background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);
          border-radius: 24px;
          color: #fff;
          padding: 32px;
          position: relative;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.25);
          margin-bottom: 28px;
        }
        .active-shift-card::before {
          content: "";
          position: absolute;
          top: -60px; right: -60px;
          width: 250px; height: 250px;
          background: radial-gradient(circle, rgba(81,207,102,0.15), transparent 70%);
          border-radius: 50%;
        }
        .active-shift-card__pulse {
          width: 14px; height: 14px;
          background: var(--shift-active);
          border-radius: 50%;
          animation: pulse 1.5s ease-in-out infinite;
          display: inline-block;
          box-shadow: 0 0 0 0 rgba(81,207,102,0.4);
        }
        @keyframes pulse {
          0%   { box-shadow: 0 0 0 0 rgba(81,207,102,0.4); }
          70%  { box-shadow: 0 0 0 12px rgba(81,207,102,0); }
          100% { box-shadow: 0 0 0 0 rgba(81,207,102,0); }
        }
        .active-shift-card__timer {
          font-size: 3.5rem;
          font-weight: 800;
          letter-spacing: 4px;
          font-variant-numeric: tabular-nums;
          line-height: 1;
        }
        .active-shift-card__progress {
          height: 6px;
          background: rgba(255,255,255,0.15);
          border-radius: 10px;
          overflow: hidden;
          margin-top: 12px;
        }
        .active-shift-card__progress-fill {
          height: 100%;
          border-radius: 10px;
          transition: width 1s linear;
        }

        /* ── Stats ──────────────────────────────────────────────── */
        .shift-stat-card {
          background: var(--card-bg);
          border-radius: var(--border-radius);
          padding: 20px;
          box-shadow: 0 2px 16px rgba(0,0,0,0.06);
          border: 1px solid rgba(0,0,0,0.05);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .shift-stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); }
        .shift-stat-icon {
          width: 48px; height: 48px;
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem;
        }

        /* ── Table ──────────────────────────────────────────────── */
        .shifts-table-card {
          background: var(--card-bg);
          border-radius: var(--border-radius);
          box-shadow: 0 2px 16px rgba(0,0,0,0.06);
          border: 1px solid rgba(0,0,0,0.05);
          overflow: hidden;
        }
        .shifts-table th {
          background: #f8fafc;
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #64748b;
          border-bottom: 2px solid #e2e8f0;
          padding: 14px 16px;
        }
        .shifts-table td { padding: 14px 16px; vertical-align: middle; border-color: #f1f5f9; }
        .shifts-table tr:hover td { background: #f8fafc; }

        /* ── Badges ─────────────────────────────────────────────── */
        .shift-badge {
          display: inline-flex; align-items: center;
          padding: 5px 12px; border-radius: 20px;
          font-size: 0.78rem; font-weight: 600;
        }
        .badge-active    { background: rgba(81,207,102,0.15); color: #2f9e44; }
        .badge-completed { background: rgba(116,192,252,0.15); color: #1971c2; }
        .badge-upcoming  { background: rgba(255,212,59,0.15);  color: #e67700; }

        /* ── Live Timer ─────────────────────────────────────────── */
        .shift-live-timer {
          font-family: monospace;
          font-size: 0.95rem;
          font-weight: 700;
          color: #2f9e44;
          background: rgba(81,207,102,0.1);
          padding: 4px 10px;
          border-radius: 8px;
          letter-spacing: 1px;
        }

        /* ── Warning Toast ──────────────────────────────────────── */
        .shift-warning-toast {
          position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
          background: linear-gradient(135deg, #ff6b6b, #ee3333);
          color: white; border-radius: 16px; padding: 16px 24px;
          display: flex; align-items: center; gap: 16px;
          box-shadow: 0 8px 32px rgba(255,107,107,0.4);
          z-index: 9999; min-width: 420px;
          animation: slideUp 0.4s ease;
        }
        @keyframes slideUp { from { transform: translate(-50%, 100px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
        .shift-warning-toast__icon { font-size: 1.8rem; animation: shake 0.5s ease infinite alternate; }
        @keyframes shake { from { transform: rotate(-10deg); } to { transform: rotate(10deg); } }
        .shift-warning-toast__title { font-weight: 700; font-size: 1rem; }
        .shift-warning-toast__sub   { font-size: 0.85rem; opacity: 0.85; }

        /* ── End Modal ──────────────────────────────────────────── */
        .shift-end-modal { border-radius: 20px; border: none; }
        .shift-end-modal__icon {
          width: 80px; height: 80px; border-radius: 50%;
          background: rgba(255,107,107,0.1); color: #ff6b6b;
          font-size: 2.5rem; display: flex; align-items: center; justify-content: center;
          margin: 0 auto;
        }

        /* ── Widget ─────────────────────────────────────────────── */
        .shift-widget {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 14px; border-radius: 20px;
          font-size: 0.82rem; font-weight: 600;
        }
        .shift-widget--active   { background: rgba(81,207,102,0.12); color: #2f9e44; border: 1px solid rgba(81,207,102,0.3); }
        .shift-widget--warning  { background: rgba(255,107,107,0.12); color: #c92a2a; border: 1px solid rgba(255,107,107,0.3); }
        .shift-widget--inactive { background: #f1f3f5; color: #868e96; border: 1px solid #dee2e6; }
        .shift-widget--loading  { background: #f1f3f5; color: #868e96; }
        .shift-widget__bar { width: 80px; height: 4px; background: #e9ecef; border-radius: 4px; overflow: hidden; margin-top: 2px; }
        .shift-widget__bar-fill { height: 100%; border-radius: 4px; transition: width 1s linear; }
        .shift-widget__end { background: none; border: none; color: inherit; cursor: pointer; opacity: 0.7; padding: 0 4px; }
        .shift-widget__end:hover { opacity: 1; }
        .shift-widget__info { display: flex; flex-direction: column; }
        .shift-widget__label { white-space: nowrap; }
      `}</style>

      <div className="shifts-page">

        {/* ─── Warning Toast ─────────────────────────────────────────────── */}
        {isWarning && showWarning && minutesRemaining !== null && (
          <ShiftWarningToast
            minutesRemaining={minutesRemaining}
            onEnd={() => setShowEndModal(true)}
            onDismiss={() => setShowWarning(false)}
          />
        )}

        {/* ─── End Modal ─────────────────────────────────────────────────── */}
        {showEndModal && activeShift && (
          <EndShiftModal
            shift={activeShift as any}
            onConfirm={handleEndShift}
            onCancel={() => setShowEndModal(false)}
            loading={endLoading}
          />
        )}

        {/* ─── Page Header ───────────────────────────────────────────────── */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h2 className="fw-bold mb-1" style={{ fontSize: "1.6rem" }}>
              <i className="fas fa-business-time me-2 text-primary"></i>
              إدارة الشيفتات
            </h2>
            <p className="text-muted small mb-0">إجمالي السجلات: <strong>{total}</strong></p>
          </div>
          {activeShift && (
            <button className="btn btn-danger px-4" onClick={() => setShowEndModal(true)}>
              <i className="fas fa-stop-circle me-2"></i>إنهاء شيفتي
            </button>
          )}
        </div>

        {/* ─── Active Shift Hero Card ─────────────────────────────────────── */}
        {activeShift ? (
          <div className="active-shift-card">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="active-shift-card__pulse"></div>
              <span style={{ fontSize: "0.85rem", opacity: 0.8 }}>شيفت نشط</span>
            </div>

            <div className="row align-items-center">
              <div className="col-md-6">
                <div className="active-shift-card__timer">
                  <LiveTimer startTime={activeShift.startTime} />
                </div>
                <div className="mt-2" style={{ opacity: 0.7, fontSize: "0.85rem" }}>
                  <i className="fas fa-play-circle me-1"></i>
                  بدأ في {formatTime(activeShift.startTime)} — {formatDate(activeShift.startTime)}
                </div>
                <div className="active-shift-card__progress mt-3">
                  <div
                    className="active-shift-card__progress-fill"
                    style={{
                      width: `${Math.min(100, (activeShift.durationHours / 8) * 100)}%`,
                      background: isWarning
                        ? "linear-gradient(90deg,#ffa94d,#ff6b6b)"
                        : "linear-gradient(90deg,#51cf66,#20c997)"
                    }}
                  />
                </div>
              </div>

              <div className="col-md-6 mt-3 mt-md-0">
                <div className="d-flex flex-column gap-2" style={{ opacity: 0.85 }}>
                  <div>
                    <i className="fas fa-user-tie me-2"></i>
                    <span>{activeShift.employeeName}</span>
                  </div>
                  <div>
                    <i className="fas fa-hospital me-2"></i>
                    <span>{activeShift.clinicName}</span>
                  </div>
                  {minutesRemaining !== null && (
                    <div style={{ color: isWarning ? "#ffa94d" : "#a9e34b" }}>
                      <i className="fas fa-hourglass-half me-2"></i>
                      {isWarning
                        ? `تحذير: باقي ${minutesRemaining} دقيقة`
                        : `باقي ${Math.floor(minutesRemaining / 60)}س ${minutesRemaining % 60}د`
                      }
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: 16 }}>
            <div className="card-body text-center py-4">
              <i className="fas fa-moon fa-2x text-muted mb-2 d-block"></i>
              <p className="text-muted mb-0">لا يوجد شيفت نشط حالياً</p>
            </div>
          </div>
        )}

        {/* ─── Stats Row ──────────────────────────────────────────────────── */}
        <div className="row g-3 mb-4">
          {[
            { label: "نشط", count: shifts.filter(s => s.isActive).length,     color: "#51cf66", icon: "fa-circle",       bg: "rgba(81,207,102,0.1)" },
            { label: "مكتمل", count: shifts.filter(s => s.status === "Completed").length, color: "#74c0fc", icon: "fa-check-circle", bg: "rgba(116,192,252,0.1)" },
            { label: "إجمالي اليوم", count: total,                            color: "#9775fa", icon: "fa-calendar-day",  bg: "rgba(151,117,250,0.1)" },
            { label: "متوسط المدة", count: shifts.length
                ? `${(shifts.reduce((s, sh) => s + sh.durationHours, 0) / shifts.length).toFixed(1)}س`
                : "—",
              color: "#ffa94d", icon: "fa-clock", bg: "rgba(255,169,77,0.1)" },
          ].map((s, i) => (
            <div key={i} className="col-6 col-md-3">
              <div className="shift-stat-card">
                <div className="d-flex align-items-center gap-3">
                  <div className="shift-stat-icon" style={{ background: s.bg, color: s.color }}>
                    <i className={`fas ${s.icon}`}></i>
                  </div>
                  <div>
                    <div className="text-muted small">{s.label}</div>
                    <div className="fw-bold fs-5">{s.count}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ─── Filter Row ─────────────────────────────────────────────────── */}
        <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: 16 }}>
          <div className="card-body">
            <div className="row g-2 align-items-end">
              <div className="col-md-3">
                <label className="form-label small text-muted fw-medium">الحالة</label>
                <select className="form-select form-select-sm"
                  value={filter.isActive === undefined ? "" : String(filter.isActive)}
                  onChange={e => setFilter(f => ({
                    ...f, page: 1,
                    isActive: e.target.value === "" ? undefined : e.target.value === "true"
                  }))}>
                  <option value="">الكل</option>
                  <option value="true">نشط</option>
                  <option value="false">منتهي</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small text-muted fw-medium">في الصفحة</label>
                <select className="form-select form-select-sm"
                  value={filter.pageSize}
                  onChange={e => setFilter(f => ({ ...f, page: 1, pageSize: +e.target.value }))}>
                  {[10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <button className="btn btn-sm btn-outline-secondary w-100"
                  onClick={() => setFilter({ page: 1, pageSize: 10, isActive: undefined })}>
                  <i className="fas fa-redo me-1"></i>إعادة ضبط
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Table ──────────────────────────────────────────────────────── */}
        <div className="shifts-table-card">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary"></div>
              <p className="mt-2 text-muted">جارٍ التحميل...</p>
            </div>
          ) : shifts.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-calendar-times fa-3x text-muted mb-3 d-block"></i>
              <p className="text-muted">لا توجد شيفتات</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table shifts-table mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th><i className="fas fa-user-tie me-1"></i>الموظف</th>
                    <th><i className="fas fa-hospital me-1"></i>العيادة</th>
                    <th><i className="fas fa-play me-1"></i>البداية</th>
                    <th><i className="fas fa-stop me-1"></i>النهاية</th>
                    <th><i className="fas fa-hourglass me-1"></i>المدة</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {shifts.map(s => (
                    <tr key={s.shiftID}>
                      <td className="text-muted small">{s.shiftID}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div style={{
                            width: 36, height: 36, borderRadius: "50%",
                            background: "linear-gradient(135deg,#667eea,#764ba2)",
                            color: "#fff", display: "flex", alignItems: "center",
                            justifyContent: "center", fontWeight: 700, fontSize: "0.85rem", flexShrink: 0
                          }}>
                            {s.employeeName.charAt(0)}
                          </div>
                          <span className="fw-medium">{s.employeeName}</span>
                        </div>
                      </td>
                      <td>{s.clinicName}</td>
                      <td>
                        <div className="fw-medium">{formatTime(s.startTime)}</div>
                        <div className="text-muted small">{formatDate(s.startTime)}</div>
                      </td>
                      <td>
                        {s.isActive
                          ? <LiveTimer startTime={s.startTime} />
                          : s.endTime
                            ? <><div className="fw-medium">{formatTime(s.endTime)}</div><div className="text-muted small">{formatDate(s.endTime)}</div></>
                            : <span className="text-muted">—</span>
                        }
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">
                          {formatDuration(s.durationHours)}
                        </span>
                      </td>
                      <td><StatusBadge status={s.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ─── Pagination ─────────────────────────────────────────────── */}
          {totalPages > 1 && (
            <div className="p-3 d-flex justify-content-between align-items-center border-top">
              <span className="text-muted small">صفحة {filter.page} من {totalPages}</span>
              <nav>
                <ul className="pagination pagination-sm mb-0">
                  <li className={`page-item ${filter.page === 1 ? "disabled" : ""}`}>
                    <button className="page-link"
                      onClick={() => setFilter(f => ({ ...f, page: f.page - 1 }))}>
                      <i className="fas fa-chevron-right"></i>
                    </button>
                  </li>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                    <li key={p} className={`page-item ${filter.page === p ? "active" : ""}`}>
                      <button className="page-link"
                        onClick={() => setFilter(f => ({ ...f, page: p }))}>{p}</button>
                    </li>
                  ))}
                  <li className={`page-item ${filter.page === totalPages ? "disabled" : ""}`}>
                    <button className="page-link"
                      onClick={() => setFilter(f => ({ ...f, page: f.page + 1 }))}>
                      <i className="fas fa-chevron-left"></i>
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
export default function ShiftsPage() {
  const { user } = useAuth();
  return (
    <ShiftProvider
      userId={user?.userID ?? 0}
      employeeId={user?.employeeId ?? 0}
      clinicId={1}
    >
      <ShiftsPageInner />
    </ShiftProvider>
  );
}