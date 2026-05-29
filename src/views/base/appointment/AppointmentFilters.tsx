// src/components/AppointmentFilters.tsx
import React from "react";

interface Props {
  filter: any;
  onChange: (f: any) => void;
}

export default function AppointmentFilters({ filter, onChange }: Props) {
  return (
    <div className="card border-0 shadow-sm mb-4">
      <div className="card-body">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small text-muted fw-medium">
              <i className="fas fa-filter me-1"></i> الحالة
            </label>
            <select className="form-select form-select-sm"
              value={filter.status} onChange={(e) => onChange({ ...filter, status: e.target.value })}>
              <option value="">كل الحالات</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label small text-muted fw-medium">
              <i className="fas fa-calendar-day me-1"></i> من تاريخ
            </label>
            <input type="date" className="form-control form-control-sm"
              value={filter.dateFrom ?? ""}
              onChange={(e) => onChange({ ...filter, dateFrom: e.target.value || null })} />
          </div>

          <div className="col-md-3">
            <label className="form-label small text-muted fw-medium">
              <i className="fas fa-calendar-day me-1"></i> إلى تاريخ
            </label>
            <input type="date" className="form-control form-control-sm"
              value={filter.dateTo ?? ""}
              onChange={(e) => onChange({ ...filter, dateTo: e.target.value || null })} />
          </div>

          <div className="col-md-3">
            <label className="form-label small text-muted fw-medium">
              <i className="fas fa-list-ol me-1"></i> في الصفحة
            </label>
            <select className="form-select form-select-sm"
              value={filter.pageSize} onChange={(e) => onChange({ ...filter, pageSize: +e.target.value })}>
              {[10, 20, 50].map((n) => <option key={n} value={n}>{n} مواعيد</option>)}
            </select>
          </div>

          <div className="col-12 d-flex gap-2 justify-content-end">
            <button className="btn btn-sm btn-outline-secondary"
              onClick={() => onChange({ page: 1, pageSize: 10, status: "", patientID: null, doctorID: null, dateFrom: null, dateTo: null, includeDeleted: false })}>
              <i className="fas fa-redo me-1"></i> إعادة ضبط
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}