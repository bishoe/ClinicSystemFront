// src/components/billing/shared/index.tsx
import React from "react";
import { InvoiceStatus, PaymentMethod } from "./Billing";
 
export const fmt = (n: number) =>
  new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP", maximumFractionDigits: 0 }).format(n);

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });

const STATUS_MAP: Record<InvoiceStatus, { label: string; icon: string }> = {
  Paid:          { label: "مدفوعة", icon: "fa-check-circle" },
  Pending:       { label: "معلقة",  icon: "fa-clock" },
  PartiallyPaid: { label: "جزئية",  icon: "fa-adjust" },
  Cancelled:     { label: "ملغاة",  icon: "fa-times-circle" },
};

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  const s = STATUS_MAP[status] ?? { label: status, icon: "fa-circle" };
  return (
    <span className={`badge-status ${status.toLowerCase()}`}>
      <i className={`fas ${s.icon}`} />
      {s.label}
    </span>
  );
}

const PM_MAP: Record<PaymentMethod, { label: string; icon: string }> = {
  Cash:     { label: "كاش",   icon: "fa-money-bill-wave" },
  Card:     { label: "كارت",  icon: "fa-credit-card" },
  Transfer: { label: "تحويل", icon: "fa-exchange-alt" },
  Mixed:    { label: "مختلط", icon: "fa-layer-group" },
};

export function PaymentMethodBadge({ method }: { method: PaymentMethod | null }) {
  if (!method) return <span className="text-muted">—</span>;
  const m = PM_MAP[method];
  return (
    <span className="badge bg-light text-dark border">
      <i className={`fas ${m.icon} me-1`} />{m.label}
    </span>
  );
}

interface KpiCardProps {
  label: string; value: string | number; icon: string;
  variant: "primary" | "success" | "warning" | "danger" | "accent";
  className?: string;
}
export function KpiCard({ label, value, icon, variant, className = "" }: KpiCardProps) {
  return (
    <div className={`kpi-card fade-in-up ${className}`}>
      <div className={`kpi-icon ${variant}`}><i className={`fas ${icon}`} /></div>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
      </div>
    </div>
  );
}

export function LoadingRows({ cols, rows = 5 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j}>
              <div className="skeleton" style={{ height: 18, width: `${60 + Math.random() * 30}%` }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

interface PaginationProps { page: number; totalPages: number; onPage: (p: number) => void; }
export function Pagination({ page, totalPages, onPage }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    let start = Math.max(1, page - 2);
    const end = Math.min(totalPages, start + 4);
    start = Math.max(1, end - 4);
    return start + i;
  }).filter(p => p >= 1 && p <= totalPages);

  return (
    <nav className="d-flex justify-content-center mt-3">
      <ul className="pagination pagination-sm mb-0">
        <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
          <button className="page-link" onClick={() => onPage(page - 1)}><i className="fas fa-chevron-right" /></button>
        </li>
        {pages.map(p => (
          <li key={p} className={`page-item ${p === page ? "active" : ""}`}>
            <button className="page-link" onClick={() => onPage(p)}>{p}</button>
          </li>
        ))}
        <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
          <button className="page-link" onClick={() => onPage(page + 1)}><i className="fas fa-chevron-left" /></button>
        </li>
      </ul>
    </nav>
  );
}

interface ConfirmModalProps { id: string; title: string; message: string; onConfirm: () => void; variant?: "danger" | "warning"; }
export function ConfirmModal({ id, title, message, onConfirm, variant = "danger" }: ConfirmModalProps) {
  return (
    <div className="modal fade" id={id} tabIndex={-1} aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className={`modal-header bg-${variant}-subtle`}>
            <h5 className="modal-title">
              <i className={`fas fa-${variant === "danger" ? "trash" : "exclamation-triangle"} me-2`} />{title}
            </h5>
            <button type="button" className="btn-close" data-bs-dismiss="modal" />
          </div>
          <div className="modal-body">{message}</div>
          <div className="modal-footer">
            <button className="btn btn-secondary" data-bs-dismiss="modal">إلغاء</button>
            <button className={`btn btn-${variant}`} data-bs-dismiss="modal" onClick={onConfirm}>تأكيد</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ message, icon = "fa-inbox" }: { message: string; icon?: string }) {
  return (
    <div className="text-center py-5 text-muted">
      <i className={`fas ${icon} fa-3x mb-3 d-block`} style={{ color: "var(--cl-border)" }} />
      <p className="mb-0">{message}</p>
    </div>
  );
}

export function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="alert alert-danger d-flex align-items-center gap-2">
      <i className="fas fa-exclamation-circle" /><span>{message}</span>
    </div>
  );
}