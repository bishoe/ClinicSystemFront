// ════════════════════════════════════════════════════════════════
//  Types — Expense Domain
// ════════════════════════════════════════════════════════════════

export interface ExpenseType {
  expenseTypeID: number;
  title: string;
  category?: string;
  description?: string;
  isActive: boolean;
  expenseCount: number;
}

export interface ExpenseDto {
  expenseID: number;
  expenseTypeID: number;
  expenseTypeTitle: string;
  expenseTypeCategory?: string;
  amount: number;
  expenseDate: string;
  employeeID?: number;
  employeeName?: string;
  branchID?: number;
  branchName?: string;
  notes?: string;
  receiptPath?: string;
  createdAt: string;
}

export interface ExpenseSummaryDto {
  totalAmount: number;
  totalCount: number;
  byType: ExpenseByTypeDto[];
  byCategory: ExpenseByCategoryDto[];
}

export interface ExpenseByTypeDto {
  expenseTypeID: number;
  title: string;
  category?: string;
  count: number;
  totalAmount: number;
}

export interface ExpenseByCategoryDto {
  category: string;
  count: number;
  totalAmount: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ExpenseFilterInput {
  fromDate?: string;
  toDate?: string;
  expenseTypeID?: number;
  category?: string;
  branchID?: number;
  employeeID?: number;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface CreateExpenseTypeInput {
  title: string;
  category?: string;
  description?: string;
}

export interface UpdateExpenseTypeInput {
  expenseTypeID: number;
  title: string;
  category?: string;
  description?: string;
  isActive: boolean;
}

export interface CreateExpenseInput {
  expenseTypeID: number;
  amount: number;
  expenseDate: string;
  employeeID?: number;
  branchID?: number;
  notes?: string;
  receiptPath?: string;
}

export interface UpdateExpenseInput {
  expenseID: number;
  expenseTypeID: number;
  amount: number;
  expenseDate: string;
  employeeID?: number;
  branchID?: number;
  notes?: string;
  receiptPath?: string;
  isActive: boolean;
}

export interface MutationPayload {
  success: boolean;
  message: string;
}

export interface ExpenseTypeMutationPayload extends MutationPayload {
  expenseTypeID: number;
}

export interface ExpenseMutationPayload extends MutationPayload {
  expenseID: number;
}

// ── Constants ─────────────────────────────────────────────────────
export const EXPENSE_CATEGORIES = [
  "إيجار", "كهرباء", "مياه", "مستلزمات", "رواتب", "صيانة", "أخرى"
] as const;

export const CATEGORY_META: Record<string, { icon: string; color: string; bg: string }> = {
  "إيجار":     { icon: "fa-building",      color: "#6366f1", bg: "#eef2ff" },
  "كهرباء":    { icon: "fa-bolt",           color: "#f59e0b", bg: "#fffbeb" },
  "مياه":      { icon: "fa-tint",           color: "#06b6d4", bg: "#ecfeff" },
  "مستلزمات":  { icon: "fa-boxes-stacked",  color: "#10b981", bg: "#ecfdf5" },
  "رواتب":     { icon: "fa-users",          color: "#8b5cf6", bg: "#f5f3ff" },
  "صيانة":     { icon: "fa-wrench",         color: "#f97316", bg: "#fff7ed" },
  "أخرى":      { icon: "fa-tag",            color: "#64748b", bg: "#f8fafc" },
};