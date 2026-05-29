import React, { useEffect, useState } from "react";
import { useShift } from "./ShiftContext";
 
// ─── Mini Shift Widget (for Navbar) ──────────────────────────────────────────

export function ShiftStatusWidget({ onEndShift }: { onEndShift?: () => void }) {
  const { activeShift, minutesRemaining, hoursElapsed, isWarning, loading } = useShift();
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (!isWarning) return;
    const t = setInterval(() => setBlink(b => !b), 800);
    return () => clearInterval(t);
  }, [isWarning]);

  if (loading) return (
    <div className="shift-widget shift-widget--loading">
      <span className="spinner-border spinner-border-sm me-1"></span>
    </div>
  );

  if (!activeShift) return (
    <div className="shift-widget shift-widget--inactive">
      <i className="fas fa-moon me-1"></i>
      <span>لا يوجد شيفت</span>
    </div>
  );

  const totalMinutes = 8 * 60;
  const elapsedMinutes = hoursElapsed * 60;
  const progressPct = Math.min(100, (elapsedMinutes / totalMinutes) * 100);

  const hrs = Math.floor(hoursElapsed);
  const mins = Math.floor((hoursElapsed - hrs) * 60);

  return (
    <div className={`shift-widget shift-widget--active ${isWarning ? "shift-widget--warning" : ""}`}>
      <div className="shift-widget__icon">
        <i className={`fas fa-circle ${blink && isWarning ? "opacity-25" : ""}`}
           style={{ color: isWarning ? "#ff6b6b" : "#51cf66", fontSize: 10 }}></i>
      </div>

      <div className="shift-widget__info">
        <div className="shift-widget__label">
          {isWarning
            ? <><i className="fas fa-exclamation-triangle me-1 text-warning"></i>ينتهي بعد {minutesRemaining} د</>
            : <><i className="fas fa-clock me-1"></i>{hrs}س {mins}د</>
          }
        </div>
        <div className="shift-widget__bar">
          <div
            className="shift-widget__bar-fill"
            style={{
              width: `${progressPct}%`,
              background: progressPct > 90
                ? "linear-gradient(90deg,#ff6b6b,#ee3333)"
                : progressPct > 75
                  ? "linear-gradient(90deg,#ffa94d,#ff6b6b)"
                  : "linear-gradient(90deg,#51cf66,#20c997)"
            }}
          ></div>
        </div>
      </div>

      {onEndShift && (
        <button className="shift-widget__end" onClick={onEndShift} title="إنهاء الشيفت">
          <i className="fas fa-stop-circle"></i>
        </button>
      )}
    </div>
  );
}
