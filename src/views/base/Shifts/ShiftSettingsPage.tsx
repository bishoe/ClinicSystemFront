import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_SHIFT_SETTINGS, UPDATE_SHIFT_SETTINGS } from "./shiftSettingsQueries";
import PermissionGuard from "../Login/auth/PermissionGuard";
import { Permissions } from "../Login/auth/permissions";

interface ShiftSettings {
  shiftDurationHours: number;
  shiftWarnBeforeMinutes: number;
  autoStartShift: boolean;
  autoEndShift: boolean;
  autoLogoutOnShiftEnd: boolean;
}

export default function ShiftSettingsPage() {
  const [form, setForm] = useState<ShiftSettings>({
    shiftDurationHours: 8,
    shiftWarnBeforeMinutes: 15,
    autoStartShift: true,
    autoEndShift: true,
    autoLogoutOnShiftEnd: true,
  });
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const { data, loading } = useQuery(GET_SHIFT_SETTINGS, {
    fetchPolicy: "network-only",
  });

  const [updateSettings, { loading: saving }] = useMutation(UPDATE_SHIFT_SETTINGS, {
    onCompleted: (d) => {
      if (d.updateShiftSettings.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        setErrors([]);
      } else {
        setErrors(d.updateShiftSettings.errors);
      }
    },
  });

  useEffect(() => {
    if (data?.shiftSettings) {
      setForm(data.shiftSettings);
    }
  }, [data]);

  const handleSave = () => {
    setErrors([]);
const { __typename, ...cleanForm } = form as any;
updateSettings({ variables: { input: cleanForm } });  };

  const Toggle = ({ value, onChange, label, desc }: {
    value: boolean;
    onChange: (v: boolean) => void;
    label: string;
    desc: string;
  }) => (
    <div className="setting-row">
      <div className="setting-row__info">
        <div className="setting-row__label">{label}</div>
        <div className="setting-row__desc">{desc}</div>
      </div>
      <div
        className={`toggle ${value ? "toggle--on" : "toggle--off"}`}
        onClick={() => onChange(!value)}
      >
        <div className="toggle__thumb"></div>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        .settings-page {
          padding: 28px;
          font-family: 'Cairo', sans-serif;
          direction: rtl;
          max-width: 700px;
        }

        /* ── Header ─────────────────────────────────────────────── */
        .settings-header {
          margin-bottom: 32px;
        }
        .settings-header h2 {
          font-size: 1.6rem;
          font-weight: 800;
          margin-bottom: 4px;
          color: #1e293b;
        }
        .settings-header p {
          color: #64748b;
          font-size: 0.9rem;
          margin: 0;
        }

        /* ── Card ───────────────────────────────────────────────── */
        .settings-card {
          background: #fff;
          border-radius: 20px;
          box-shadow: 0 2px 20px rgba(0,0,0,0.07);
          border: 1px solid rgba(0,0,0,0.05);
          overflow: hidden;
          margin-bottom: 20px;
        }
        .settings-card__header {
          padding: 20px 24px 16px;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .settings-card__icon {
          width: 40px; height: 40px;
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.1rem;
        }
        .settings-card__title {
          font-weight: 700;
          font-size: 1rem;
          color: #1e293b;
          margin: 0;
        }
        .settings-card__body {
          padding: 8px 0;
        }

        /* ── Setting Row ─────────────────────────────────────────── */
        .setting-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          border-bottom: 1px solid #f8fafc;
          transition: background 0.15s;
        }
        .setting-row:last-child { border-bottom: none; }
        .setting-row:hover { background: #f8fafc; }
        .setting-row__info { flex: 1; }
        .setting-row__label {
          font-weight: 600;
          font-size: 0.95rem;
          color: #1e293b;
          margin-bottom: 2px;
        }
        .setting-row__desc {
          font-size: 0.82rem;
          color: #94a3b8;
        }

        /* ── Toggle ─────────────────────────────────────────────── */
        .toggle {
          width: 52px; height: 28px;
          border-radius: 14px;
          cursor: pointer;
          position: relative;
          transition: background 0.3s;
          flex-shrink: 0;
        }
        .toggle--on  { background: linear-gradient(135deg, #51cf66, #20c997); }
        .toggle--off { background: #cbd5e1; }
        .toggle__thumb {
          position: absolute;
          top: 3px;
          width: 22px; height: 22px;
          background: #fff;
          border-radius: 50%;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
          transition: left 0.3s;
        }
        .toggle--on  .toggle__thumb { left: 27px; }
        .toggle--off .toggle__thumb { left: 3px; }

        /* ── Number Input ────────────────────────────────────────── */
        .setting-number {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 16px 24px;
          border-bottom: 1px solid #f8fafc;
        }
        .setting-number:last-child { border-bottom: none; }
        .setting-number__info { flex: 1; }
        .setting-number__controls {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .setting-number__btn {
          width: 32px; height: 32px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem;
          color: #475569;
          transition: all 0.15s;
        }
        .setting-number__btn:hover {
          background: #667eea;
          color: #fff;
          border-color: #667eea;
        }
        .setting-number__val {
          min-width: 50px;
          text-align: center;
          font-weight: 700;
          font-size: 1rem;
          color: #1e293b;
        }
        .setting-number__unit {
          font-size: 0.8rem;
          color: #94a3b8;
        }

        /* ── Save Button ─────────────────────────────────────────── */
        .save-bar {
          position: sticky;
          bottom: 0;
          background: #fff;
          padding: 16px 0;
          border-top: 1px solid #f1f5f9;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .btn-save {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: #fff;
          border: none;
          border-radius: 12px;
          padding: 12px 32px;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.1s;
          font-family: 'Cairo', sans-serif;
        }
        .btn-save:hover { opacity: 0.9; transform: translateY(-1px); }
        .btn-save:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        .saved-badge {
          display: flex; align-items: center; gap: 6px;
          color: #2f9e44; font-weight: 600; font-size: 0.9rem;
          animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
      `}</style>

      <div className="settings-page">

        {/* ─── Header ──────────────────────────────────────────────────── */}
        <div className="settings-header">
          <h2>
            <i className="fas fa-cog me-2 text-primary"></i>
            إعدادات الشيفت
          </h2>
          <p>تحكم في مدة الشيفت وسلوكه التلقائي — يتم التحقق من الصلاحيات في الـ Backend</p>
        </div>

        {/* ─── Errors ──────────────────────────────────────────────────── */}
        {errors.length > 0 && (
          <div className="alert alert-danger mb-4">
            {errors.map((e, i) => (
              <div key={i}><i className="fas fa-exclamation-triangle me-1"></i>{e}</div>
            ))}
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
            <p className="mt-2 text-muted">جارٍ التحميل...</p>
          </div>
        ) : (
          <>
            {/* ─── مدة الشيفت ──────────────────────────────────────────── */}
            <div className="settings-card">
              <div className="settings-card__header">
                <div className="settings-card__icon"
                  style={{ background: "rgba(102,126,234,0.1)", color: "#667eea" }}>
                  <i className="fas fa-hourglass-half"></i>
                </div>
                <p className="settings-card__title">مدة الشيفت</p>
              </div>
              <div className="settings-card__body">

                {/* مدة الشيفت */}
                {/* <div className="setting-number">
                  <div className="setting-number__info">
                    <div className="setting-row__label">مدة الشيفت</div>
                    <div className="setting-row__desc">عدد الساعات قبل إنهاء الشيفت تلقائياً</div>
                  </div>
                  <div className="setting-number__controls">
                   <button className="setting-number__btn"
  onClick={() => setForm(f => ({ ...f, shiftDurationHours: Math.max(1, f.shiftDurationHours - 1) }))}>
  −
</button>
                    <span className="setting-number__val">{form.shiftDurationHours}</span>
                    <span className="setting-number__unit">ساعة</span>
                 <button className="setting-number__btn"
  onClick={() => setForm(f => ({ ...f, shiftWarnBeforeMinutes: Math.min(120, f.shiftWarnBeforeMinutes + 5) }))}>
  +
</button>
                  </div>
                </div> */}
<div className="setting-number">
  <div className="setting-number__info">
    <div className="setting-row__label">مدة الشيفت</div>
    <div className="setting-row__desc">عدد الساعات قبل إنهاء الشيفت تلقائياً</div>
  </div>
  <div className="setting-number__controls">
    <button className="setting-number__btn"
      onClick={() => setForm(f => ({ ...f, shiftDurationHours: Math.max(1, f.shiftDurationHours - 1) }))}>
      −
    </button>
    <span className="setting-number__val">{form.shiftDurationHours}</span>
    <span className="setting-number__unit">ساعة</span>
    <button className="setting-number__btn"
      onClick={() => setForm(f => ({ ...f, shiftDurationHours: Math.min(24, f.shiftDurationHours + 1) }))}>
      +
    </button>
  </div>
</div>
                {/* وقت التحذير */}
                <div className="setting-number">
                  <div className="setting-number__info">
                    <div className="setting-row__label">تحذير قبل الانتهاء</div>
                    <div className="setting-row__desc">إرسال تنبيه قبل انتهاء الشيفت بـ</div>
                  </div>
            <div className="setting-number__controls">
  <button className="setting-number__btn"
    onClick={() => setForm(f => ({ ...f, shiftWarnBeforeMinutes: Math.max(1, f.shiftWarnBeforeMinutes - 5) }))}>
    −
  </button>
  <span className="setting-number__val">{form.shiftWarnBeforeMinutes}</span>
  <span className="setting-number__unit">دقيقة</span>
  <button className="setting-number__btn"
    onClick={() => setForm(f => ({ ...f, shiftWarnBeforeMinutes: Math.min(120, f.shiftWarnBeforeMinutes + 5) }))}>
    +
  </button>
</div>
                </div>

              </div>
            </div>

            {/* ─── التشغيل التلقائي ─────────────────────────────────────── */}
            <div className="settings-card">
              <div className="settings-card__header">
                <div className="settings-card__icon"
                  style={{ background: "rgba(81,207,102,0.1)", color: "#2f9e44" }}>
                  <i className="fas fa-robot"></i>
                </div>
                <p className="settings-card__title">الأتمتة والتشغيل التلقائي</p>
              </div>
              <div className="settings-card__body">

                <Toggle
                  value={form.autoStartShift}
                  onChange={v => setForm(f => ({ ...f, autoStartShift: v }))}
                  label="تشغيل الشيفت تلقائياً"
                  desc="يبدأ الشيفت فور تسجيل دخول الموظف"
                />

                <Toggle
                  value={form.autoEndShift}
                  onChange={v => setForm(f => ({ ...f, autoEndShift: v }))}
                  label="إنهاء الشيفت تلقائياً"
                  desc="يُنهي الشيفت تلقائياً بعد انتهاء المدة المحددة"
                />

                <Toggle
                  value={form.autoLogoutOnShiftEnd}
                  onChange={v => setForm(f => ({ ...f, autoLogoutOnShiftEnd: v }))}
                  label="تسجيل الخروج عند انتهاء الشيفت"
                  desc="يُخرج الموظف تلقائياً عند انتهاء الشيفت"
                />

              </div>
            </div>

            {/* ─── ملخص الإعدادات ───────────────────────────────────────── */}
            <div className="settings-card">
              <div className="settings-card__header">
                <div className="settings-card__icon"
                  style={{ background: "rgba(255,169,77,0.1)", color: "#e67700" }}>
                  <i className="fas fa-info-circle"></i>
                </div>
                <p className="settings-card__title">ملخص الإعدادات الحالية</p>
              </div>
              <div className="settings-card__body p-3">
                <div className="px-3 py-2" style={{ fontSize: "0.88rem", color: "#475569", lineHeight: 2 }}>
                  <div>
                    <i className="fas fa-clock me-2 text-primary"></i>
                    مدة الشيفت: <strong>{form.shiftDurationHours} ساعة</strong>
                  </div>
                  <div>
                    <i className="fas fa-bell me-2 text-warning"></i>
                    تحذير قبل: <strong>{form.shiftWarnBeforeMinutes} دقيقة</strong>
                  </div>
                  <div>
                    <i className={`fas fa-${form.autoStartShift ? "check-circle text-success" : "times-circle text-danger"} me-2`}></i>
                    تشغيل تلقائي عند الدخول: <strong>{form.autoStartShift ? "مفعّل" : "معطّل"}</strong>
                  </div>
                  <div>
                    <i className={`fas fa-${form.autoEndShift ? "check-circle text-success" : "times-circle text-danger"} me-2`}></i>
                    إنهاء تلقائي: <strong>{form.autoEndShift ? "مفعّل" : "معطّل"}</strong>
                  </div>
                  <div>
                    <i className={`fas fa-${form.autoLogoutOnShiftEnd ? "check-circle text-success" : "times-circle text-danger"} me-2`}></i>
                    خروج تلقائي عند انتهاء الشيفت: <strong>{form.autoLogoutOnShiftEnd ? "مفعّل" : "معطّل"}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* ─── Save Bar ─────────────────────────────────────────────── */}
            <div className="save-bar">
              {/* <button className="btn-save" onClick={handleSave} disabled={saving}>
                {saving
                  ? <><span className="spinner-border spinner-border-sm me-2"></span>جارٍ الحفظ...</>
                  : <><i className="fas fa-save me-2"></i>حفظ الإعدادات</>
                }
              </button> */}
              <PermissionGuard permission={Permissions.ShiftSettings.Update}>
  <button className="btn-save" onClick={handleSave} disabled={saving}>
    {saving
      ? <><span className="spinner-border spinner-border-sm me-2"></span>جارٍ الحفظ...</>
      : <><i className="fas fa-save me-2"></i>حفظ الإعدادات</>
    }
  </button>
</PermissionGuard>
              {saved && (
                <div className="saved-badge">
                  <i className="fas fa-check-circle"></i>
                  تم الحفظ بنجاح
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
