// // ─── Salary Types ─────────────────────────────────────────────────────────────

// export interface SalaryStructure {
//   salaryStructureID: number;
//   employeeID:        number;
//   employeeName:      string;
//   branchName?:       string;
//   basicSalary:       number;
//   housingAllowance:  number;
//   transportAllowance:number;
//   mealAllowance:     number;
//   otherAllowances:   number;
//   totalSalary:       number;
//   effectiveDate:     string;
// }

// export interface MonthlySalary {
//   salaryID:          number;
//   employeeID:        number;
//   employeeName:      string;
//   branchName?:       string;
//   salaryMonth:       number;
//   salaryYear:        number;
//   basicSalary:       number;
//   totalAllowances:   number;
//   overtimePay:       number;
//   bonusAmount:       number;
//   deductionAbsence:  number;
//   deductionLate:     number;
//   deductionAdvance:  number;
//   deductionOther:    number;
//   grossSalary:       number;
//   totalDeductions:   number;
//   netSalary:         number;
//   status:            "Draft" | "Approved" | "Paid";
//   notes?:            string;
//   approvedAt?:       string;
//   paidAt?:           string;
//   createdAt:         string;
// }

// export interface OvertimeRecord {
//   overtimeID:   number;
//   employeeID:   number;
//   employeeName: string;
//   overtimeDate: string;
//   hours:        number;
//   hourlyRate:   number;
//   totalAmount:  number;
//   approvedBy?:  number;
//   notes?:       string;
//   createdAt:    string;
// }

// export interface SalaryAdvance {
//   advanceID:        number;
//   employeeID:       number;
//   employeeName:     string;
//   amount:           number;
//   requestDate:      string;
//   deductMonths:     number;
//   monthlyDeduction: number;
//   remainingAmount?: number;
//   status:           "Pending" | "Approved" | "Rejected" | "FullyDeducted";
//   notes?:           string;
//   approvedAt?:      string;
//   createdAt:        string;
// }

// export interface Employee {
//   employeeID: number;
//   fullName:   string;
//   branchID?:  number;
// }

// export type ActiveTab = "structure" | "payroll" | "overtime" | "advances";
// export type SalaryStatus = "Draft" | "Approved" | "Paid";

// export const MONTHS = [
//   "يناير","فبراير","مارس","أبريل","مايو","يونيو",
//   "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"
// ];

// export const STATUS_CONFIG: Record<SalaryStatus, { label: string; icon: string; cls: string }> = {
//   Draft:    { label: "مسودة",    icon: "fa-file-pen",      cls: "status-draft"    },
//   Approved: { label: "معتمد",    icon: "fa-circle-check",  cls: "status-approved" },
//   Paid:     { label: "مصروف",    icon: "fa-money-bill-wave",cls: "status-paid"     },
// };

// export const fmtCurrency = (n: number) =>
//   new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP", maximumFractionDigits: 0 }).format(n);

// export const fmtDate = (d?: string) =>
//   d ? new Date(d).toLocaleDateString("ar-EG") : "—";
export interface SalaryStructure {
  salaryStructureID: number; employeeID: number; employeeName: string;
  branchName?: string; basicSalary: number; housingAllowance: number;
  transportAllowance: number; mealAllowance: number; otherAllowances: number;
  totalSalary: number; effectiveDate: string;
}

export interface MonthlySalary {
  salaryID: number; employeeID: number; employeeName: string; branchName?: string;
  salaryMonth: number; salaryYear: number; basicSalary: number; totalAllowances: number;
  overtimePay: number; bonusAmount: number; deductionAbsence: number; deductionLate: number;
  deductionAdvance: number; deductionOther: number; grossSalary: number;
  totalDeductions: number; netSalary: number;
  status: "Draft" | "Approved" | "Paid"; notes?: string;
  approvedAt?: string; paidAt?: string; createdAt: string;
}

export interface OvertimeRecord {
  overtimeID: number; employeeID: number; employeeName: string; branchName?: string;
  overtimeDate: string; hours: number; hourlyRate: number; totalAmount: number;
  approvedBy?: number; notes?: string; createdAt: string;
}

export interface SalaryDeduction {
  deductionID: number; salaryID: number; deductionType: string;
  amount: number; description?: string; createdAt: string;
  employeeID: number; employeeName: string; branchName?: string;
  salaryMonth: number; salaryYear: number;
}

export interface SalaryAdvance {
  advanceID: number; employeeID: number; employeeName: string; branchName?: string;
  amount: number; requestDate: string; deductMonths: number;
  monthlyDeduction: number; remainingAmount?: number;
  status: "Pending" | "Approved" | "Rejected" | "FullyDeducted";
  notes?: string; approvedAt?: string; createdAt: string;
}

export interface Employee { employeeID: number; fullName: string; branchID?: number; }

export type ActiveTab = "structure" | "payroll" | "overtime" | "deductions" | "advances";

export const MONTHS = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"
];

export const STATUS_CONFIG = {
  Draft:    { label:"مسودة",   icon:"fa-file-pen",       cls:"status-draft"    },
  Approved: { label:"معتمد",   icon:"fa-circle-check",   cls:"status-approved" },
  Paid:     { label:"مصروف",   icon:"fa-money-bill-wave", cls:"status-paid"     },
};

export const ADVANCE_STATUS_CONFIG = {
  Pending:       { label:"بانتظار الاعتماد", cls:"status-pending"  },
  Approved:      { label:"معتمد",            cls:"status-approved" },
  Rejected:      { label:"مرفوض",            cls:"status-rejected" },
  FullyDeducted: { label:"مكتمل الخصم",      cls:"status-fully"    },
};

export const DEDUCTION_TYPES = [
  { value:"Absence", label:"غياب",      color:"#dc2626" },
  { value:"Late",    label:"تأخير",     color:"#d97706" },
  { value:"Advance", label:"سلفة",      color:"#7c3aed" },
  { value:"Penalty", label:"جزاء",      color:"#db2777" },
  { value:"Other",   label:"أخرى",      color:"#64748b" },
];

export const fmtCurrency = (n: number) =>
  new Intl.NumberFormat("ar-EG", { style:"currency", currency:"EGP", maximumFractionDigits:0 }).format(n);

export const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString("ar-EG") : "—";

export const fmtDateTime = (d?: string) =>
  d ? new Date(d).toLocaleString("ar-EG") : "—";
