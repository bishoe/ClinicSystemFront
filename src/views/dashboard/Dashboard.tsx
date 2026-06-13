// src/pages/billing/DashboardPage.tsx
import React, { useState } from "react";
import { useQuery } from "@apollo/client";
import { DailyRevenueDto, FinancialSummaryDto } from "../base/Bill//Billing";
import { fmtDate, fmt, ErrorAlert, KpiCard } from "../base/Bill/Index";
import { GET_TODAY_SUMMARY, GET_FINANCIAL_SUMMARY, GET_DAILY_REVENUE } from "../base/Bill/Operations";
 
function MiniBarChart({ data }: { data: DailyRevenueDto[] }) {
  if (!data.length) return null;
  const maxVal = Math.max(...data.map(d => Math.max(d.revenue, d.expenses)), 1);
  const W = 600; const H = 140; const barW = Math.min(20, (W / data.length) - 4);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-100" style={{ maxHeight: 160 }}>
      {data.map((d, i) => {
        const x = (i / data.length) * W + 2;
        const rh = (d.revenue  / maxVal) * (H - 20);
        const eh = (d.expenses / maxVal) * (H - 20);
        return (
          <g key={i}>
            <rect x={x} y={H - 10 - rh} width={barW * .6} height={rh} fill="var(--cl-primary)" rx={2} opacity={.85}>
              <title>{fmtDate(d.date)}: {fmt(d.revenue)}</title>
            </rect>
            <rect x={x + barW * .65} y={H - 10 - eh} width={barW * .6} height={eh} fill="var(--cl-danger)" rx={2} opacity={.7}>
              <title>مصروفات: {fmt(d.expenses)}</title>
            </rect>
          </g>
        );
      })}
      <rect x={4} y={4} width={10} height={10} fill="var(--cl-primary)" rx={2} />
      <text x={18} y={13} fontSize={10} fill="var(--cl-text-light)">إيرادات</text>
      <rect x={60} y={4} width={10} height={10} fill="var(--cl-danger)" rx={2} />
      <text x={74} y={13} fontSize={10} fill="var(--cl-text-light)">مصروفات</text>
    </svg>
  );
}

function RevenueByServiceChart({ data }: { data: FinancialSummaryDto["revenueByService"] }) {
  const max = Math.max(...data.map(d => d.totalAmount), 1);
  return (
    <div className="d-flex flex-column gap-2">
      {data.slice(0, 6).map((s, i) => (
        <div key={i}>
          <div className="d-flex justify-content-between mb-1" style={{ fontSize: ".82rem" }}>
            <span className="fw-semibold">{s.serviceName}</span>
            <span className="text-muted">{s.count} × {fmt(s.totalAmount)}</span>
          </div>
          <div className="progress" style={{ height: 8, borderRadius: 4 }}>
            <div className="progress-bar" style={{ width: `${(s.totalAmount / max) * 100}%`, background: `var(--cl-primary)`, borderRadius: 4 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const [range] = useState(() => {
    const to   = new Date();
    const from = new Date(); from.setDate(from.getDate() - 29);
    return {
from: from.toISOString(), // "2025-05-02T00:00:00.000Z"
to:   to.toISOString(),   // "2025-06-01T23:59:59.999Z"
};  });

  // const { data: todayData, loading: todayLoading, error: todayError } =
  //   useQuery<{ todaySummary: FinancialSummaryDto }>(GET_TODAY_SUMMARY);

  // const { data: summaryData, loading: summaryLoading } =
  //   useQuery<{ financialSummary: FinancialSummaryDto }>(GET_FINANCIAL_SUMMARY, {
  //     variables: { fromDate: range.from, toDate: range.to },
  //   });

  // const { data: dailyData } =
  //   useQuery<{ dailyRevenue: DailyRevenueDto[] }>(GET_DAILY_REVENUE, {
  //     variables: { fromDate: range.from, toDate: range.to },
  //   });

  // const today   = todayData?.todaySummary;
  // const summary = summaryData?.financialSummary;
  // const daily   = dailyData?.dailyRevenue ?? [];

  return (
    <div className="container-fluid py-3 px-4">
      <div className="page-header">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="page-title">
              <i className="fas fa-chart-line me-2" style={{ color: "var(--cl-primary)" }} />
              لوحة التحكم المالية
            </h1>
            <p className="page-subtitle">ملخص اليوم والـ 30 يوم الماضية</p>
          </div>
          <div className="text-muted" style={{ fontSize: ".85rem" }}>
            <i className="fas fa-calendar-day me-1" />
            {new Date().toLocaleDateString("ar-EG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </div>
        </div>
      </div>

      {/* {todayError && <ErrorAlert message="خطأ في تحميل بيانات اليوم" />}

      <h6 className="text-muted fw-bold mb-3">
        <i className="fas fa-sun me-1" style={{ color: "var(--cl-accent)" }} />
        ملخص اليوم
      </h6>
      <div className="row g-3 mb-4">
        {[
          { label: "إجمالي الإيرادات",  value: todayLoading ? "..." : fmt(today?.totalRevenue  ?? 0), icon: "fa-dollar-sign",      variant: "primary" as const },
          { label: "المحصّل فعلاً",      value: todayLoading ? "..." : fmt(today?.totalCollected ?? 0), icon: "fa-hand-holding-usd", variant: "success" as const },
          { label: "المتبقي للتحصيل",   value: todayLoading ? "..." : fmt(today?.totalPending   ?? 0), icon: "fa-hourglass-half",   variant: "warning" as const },
          { label: "مصروفات اليوم",      value: todayLoading ? "..." : fmt(today?.totalExpenses  ?? 0), icon: "fa-receipt",          variant: "danger"  as const },
          { label: "عدد الفواتير",        value: todayLoading ? "..." : String(today?.invoicesCount ?? 0), icon: "fa-file-invoice",  variant: "accent"  as const },
        ].map((kpi, i) => (
          <div key={i} className={`col-6 col-lg stagger-${Math.min(i + 1, 4)}`}>
            <KpiCard {...kpi} />
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-7">
          <div className="cl-card p-4 h-100 fade-in-up stagger-1">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 fw-bold">
                <i className="fas fa-chart-bar me-2" style={{ color: "var(--cl-primary)" }} />
                الإيرادات والمصروفات اليومية
              </h6>
              <span className="badge bg-light text-muted border" style={{ fontSize: ".75rem" }}>آخر 30 يوم</span>
            </div>
            {daily.length ? <MiniBarChart data={daily} /> : (
              <div className="text-center text-muted py-5">لا توجد بيانات</div>
            )}
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="cl-card p-4 h-100 fade-in-up stagger-2">
            <h6 className="mb-3 fw-bold">
              <i className="fas fa-calendar-alt me-2" style={{ color: "var(--cl-primary)" }} />
              ملخص 30 يوم
            </h6>
            {summaryLoading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary" /></div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {[
                  { label: "صافي الإيرادات",   value: summary?.totalRevenue   ?? 0, icon: "fa-chart-line",   color: "var(--cl-primary)" },
                  { label: "إجمالي التحصيل",   value: summary?.totalCollected  ?? 0, icon: "fa-coins",        color: "var(--cl-success)" },
                  { label: "إجمالي المصروفات", value: summary?.totalExpenses   ?? 0, icon: "fa-minus-circle", color: "var(--cl-danger)"  },
                  { label: "صافي الربح",        value: summary?.netProfit       ?? 0, icon: "fa-star",         color: "var(--cl-accent)"  },
                ].map((row, i) => (
                  <div key={i} className="d-flex justify-content-between align-items-center py-2"
                    style={{ borderBottom: "1px dashed var(--cl-border)" }}>
                    <span style={{ fontSize: ".88rem", color: "var(--cl-text-light)" }}>
                      <i className={`fas ${row.icon} me-2`} style={{ color: row.color }} />
                      {row.label}
                    </span>
                    <span className="fw-bold" style={{ color: row.value < 0 ? "var(--cl-danger)" : "var(--cl-text)" }}>
                      {fmt(row.value)}
                    </span>
                  </div>
                ))}
                <div className="d-flex gap-2 mt-2">
                  <div className="text-center flex-fill p-2 rounded" style={{ background: "var(--cl-success-light)" }}>
                    <div className="fw-bold" style={{ color: "var(--cl-success)", fontSize: "1.2rem" }}>{summary?.paidInvoicesCount ?? 0}</div>
                    <div style={{ fontSize: ".75rem", color: "var(--cl-success)" }}>مدفوعة</div>
                  </div>
                  <div className="text-center flex-fill p-2 rounded" style={{ background: "var(--cl-warning-light)" }}>
                    <div className="fw-bold" style={{ color: "var(--cl-warning)", fontSize: "1.2rem" }}>{summary?.pendingInvoicesCount ?? 0}</div>
                    <div style={{ fontSize: ".75rem", color: "var(--cl-warning)" }}>معلقة</div>
                  </div>
                  <div className="text-center flex-fill p-2 rounded" style={{ background: "var(--cl-primary-light)" }}>
                    <div className="fw-bold" style={{ color: "var(--cl-primary)", fontSize: "1.2rem" }}>{summary?.invoicesCount ?? 0}</div>
                    <div style={{ fontSize: ".75rem", color: "var(--cl-primary)" }}>الإجمالي</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {summary?.revenueByService?.length ? (
        <div className="cl-card p-4 fade-in-up stagger-3">
          <h6 className="mb-4 fw-bold">
            <i className="fas fa-stethoscope me-2" style={{ color: "var(--cl-primary)" }} />
            الإيرادات حسب الخدمة
          </h6>
          <RevenueByServiceChart data={summary.revenueByService} />
        </div>
      ) : null} */}
    </div>
  );
}